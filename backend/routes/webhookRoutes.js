import { Router } from "express";
import db from "../db.js";
import crypto from "crypto";
import authMiddleware from "../middleware/authMiddleware.js";
import axios from "axios";

const router = Router();

// --------create user webhookhub-----------
router.post("/create", authMiddleware, async (req, res, next) => {
  try {
    const user_id = req.user.id;

    const endpoint_key = crypto.randomBytes(8).toString("hex");

    const sql = `
            INSERT INTO webhook_endpoints (user_id, endpoint_key)
            VALUES (?, ?)
        `;

    const [result] = await db.query(sql, [user_id, endpoint_key]);

    res.status(201).json({
      message: "Webhook created successfully",
      webhook_url: `http://localhost:3000/webhook/${endpoint_key}`,
      endpoint_id: result.insertId,
    });
  } catch (err) {
    next(err);
  }
});

// --------- show user only their particular webhooks
router.get("/user", authMiddleware, async (req, res, next) => {
  try {
    console.log("USER ROUTE CALLED");
    const user_id = req.user.id; //instaed of params now it will come from jwt verification

    const sql = `
            SELECT id, endpoint_key, created_at
            FROM webhook_endpoints
            WHERE user_id = ?
        `;

    const [webhooks] = await db.query(sql, [user_id]);

    res.status(200).json({
      message: "Webhooks fetched successfully",
      webhooks: webhooks,
    });
  } catch (err) {
    next(err);
  }
});

// ----------show user all its request ------------
router.get("/requests/:endpoint_id", authMiddleware, async (req, res, next) => {
  try {
    const endpoint_id = req.params.endpoint_id;
    const user_id = req.user.id;

    // const sql = `
    //     SELECT * FROM webhook_requests
    //     WHERE endpoint_id = ?
    //     ORDER BY received_at DESC
    // `;

    const sql = `SELECT webhook_requests.* 
    FROM webhook_requests 
    JOIN webhook_endpoints ON webhook_requests.endpoint_id = webhook_endpoints.id 
    WHERE webhook_requests.endpoint_id = ? 
    AND webhook_endpoints.user_id = ? 
    ORDER BY webhook_requests.received_at DESC`;

    const [endpoint] = await db.query(
      "SELECT id FROM webhook_endpoints WHERE id = ? AND user_id = ?",
      [endpoint_id, user_id],
    );

    if (endpoint.length === 0) {
      return res.status(404).json({
        message: "Webhook endpoint not found",
      });
    }
    // const sql = `SELECT wr.* FROM webhook_requests wr
    // JOIN webhook_endpoints we
    // ON wr.endpoint_id = we.id
    // WHERE wr.endpoint_id = ? AND we.user_id = ?
    // ORDER BY wr.received_at DESC`; same as above

    const [requests] = await db.query(sql, [endpoint_id, user_id]);

    res.status(200).json({
      message: "Webhook requests fetched successfully",
      requests: requests,
    });
  } catch (err) {
    next(err);
  }
});

// ------- user's particular request ------------
router.get("/request/:request_id", authMiddleware, async (req, res, next) => {
  try {
    const request_id = req.params.request_id;
    const user_id = req.user.id;

    // const sql = `
    //         SELECT *
    //         FROM webhook_requests
    //         WHERE id = ?
    //     `;
    const sql = `
    SELECT wr.*
    FROM webhook_requests wr
    JOIN webhook_endpoints we
    ON wr.endpoint_id = we.id
    WHERE wr.id = ? AND we.user_id = ?`;

    const [requests] = await db.query(sql, [request_id, user_id]);

    if (requests.length === 0) {
      return res.status(404).json({
        message: "Request not found",
      });
    }

    const request = requests[0];

    const headers =
      typeof request.headers === "string"
        ? JSON.parse(request.headers)
        : request.headers || {};

    const safeHeaders = Object.fromEntries(
      Object.entries(headers).filter(
        ([key]) =>
          !["authorization", "cookie", "x-api-key"].includes(key.toLowerCase()),
      ),
    );

    request.body = JSON.parse(request.body);

    res.status(200).json({
      message: "Request details fetched successfully",
      request:{ ...request,
        headers: safeHeaders,
      },
    });
    // res.status(200).json({
    //   message: "Request details fetched successfully",
    //   request: requests[0],
    // });
  } catch (err) {
    next(err);
  }
});

//--------this will now fetch the user's steps from its id
router.get(
  "/request/:request_id/steps",
  authMiddleware,
  async (req, res, next) => {
    try {
      const request_id = req.params.request_id;
      const user_id = req.user.id;

      const sql = `
            SELECT webhook_request_steps.*
            FROM webhook_request_steps
            JOIN webhook_requests
            ON webhook_request_steps.request_id = webhook_requests.id
            JOIN webhook_endpoints
            ON webhook_requests.endpoint_id = webhook_endpoints.id
            WHERE webhook_requests.id = ?
            AND webhook_endpoints.user_id = ?
            ORDER BY webhook_request_steps.created_at ASC
        `;

      const [steps] = await db.query(sql, [request_id, user_id]);

      res.status(200).json({
        message: "Processing steps fetched successfully",
        steps: steps,
      });
    } catch (err) {
      next(err);
    }
  },
);

//--------Hepls to replay the user's request-----------
router.post(
  "/request/:request_id/replay",
  authMiddleware,
  async (req, res, next) => {
    try {
      const request_id = req.params.request_id;
      const user_id = req.user.id;

      const sql = `
            SELECT 
                webhook_requests.*,
                webhook_endpoints.endpoint_key
            FROM webhook_requests
            JOIN webhook_endpoints
            ON webhook_requests.endpoint_id = webhook_endpoints.id
            WHERE webhook_requests.id = ?
            AND webhook_endpoints.user_id = ?
        `;

      const [request] = await db.query(sql, [request_id, user_id]);

      if (request.length === 0) {
        return res.status(404).json({
          message: "Request not found",
        });
      }

      const originalRequest = request[0];

      const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

      const replayUrl = `${BASE_URL}/webhook/${originalRequest.endpoint_key}`;

      //const replayUrl = `http://localhost:3000/webhook/${originalRequest.endpoint_key}`;

      const replayBody =
        typeof originalRequest.body === "string"
          ? JSON.parse(originalRequest.body)
          : originalRequest.body;

      const replayHeaders =
        typeof originalRequest.headers === "string"
          ? JSON.parse(originalRequest.headers)
          : originalRequest.headers || {};

      delete replayHeaders.host;
      delete replayHeaders.connection;
      delete replayHeaders["content-length"];
      delete replayHeaders["accept-encoding"];
      delete replayHeaders.authorization;
      delete replayHeaders.cookie;
      console.log("HEADERS BEFORE REPLAY:", replayHeaders);

      const replayResponse = await axios({
        method: originalRequest.method,
        url: replayUrl,
        data: replayBody,
        headers: {
          ...replayHeaders,
          "X-Replayed-From": request_id,
          // "Content-Type": "application/json",
          // "X-Replayed-From": request_id,
        },
      });

      res.status(200).json({
        message: "Request replayed successfully",
        original_request_id: request_id,
        replay_status: replayResponse.status,
      });
    } catch (err) {
      next(err);
    }
  },
);

// ----------delete user's endpoint-------------------
router.delete(
  "/delete/:endpoint_id",
  authMiddleware,
  async (req, res, next) => {
    try {
      const endpoint_id = req.params.endpoint_id;
      const user_id = req.user.id; //to check ownership before deletion

      const sql = `
            DELETE FROM webhook_endpoints
            WHERE id = ? AND user_id=?
        `;

      const [result] = await db.query(sql, [endpoint_id, user_id]);

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Webhook not found",
        });
      }

      res.status(200).json({
        message: "Webhook deleted successfully",
      });
    } catch (err) {
      next(err);
    }
  },
);

// -----------------delete user's request ------------------
router.delete(
  "/request/delete/:request_id",
  authMiddleware,
  async (req, res, next) => {
    try {
      const request_id = req.params.request_id;
      const user_id = req.user.id;

      // const sql = `
      //         DELETE FROM webhook_requests
      //         WHERE id = ?
      //     `;

      const sql = `
    DELETE webhook_requests
    FROM webhook_requests
    JOIN webhook_endpoints
    ON webhook_requests.endpoint_id = webhook_endpoints.id
    WHERE webhook_requests.id = ?
    AND webhook_endpoints.user_id = ?
`;

      const [result] = await db.query(sql, [request_id, user_id]);

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Request not found",
        });
      }

      res.status(200).json({
        message: "Request deleted successfully",
      });
    } catch (err) {
      next(err);
    }
  },
);

//
router.all("/:endpoint_key", async (req, res, next) => {
  try {
    console.log("WEBHOOK CATCH-ALL ROUTE CALLED");
    const endpoint_key = req.params.endpoint_key;

    // Find which webhook received the request
    const checksql = `
            SELECT id FROM webhook_endpoints
            WHERE endpoint_key = ?
        `;

    const [endpoint] = await db.query(checksql, [endpoint_key]);

    // Check whether webhook exists
    if (endpoint.length === 0) {
      return res.status(404).json({
        message: "Webhook not found",
      });
    }

    const endpoint_id = endpoint[0].id;
    const replayed_from = req.headers["x-replayed-from"] || null;

    // Store incoming request
    // const insertsql = `
    //         INSERT INTO webhook_requests
    //         (endpoint_id, method, headers, body)
    //         VALUES (?, ?, ?, ?)`;

    const insertsql = `INSERT INTO webhook_requests 
                      (endpoint_id, method, headers, body, replayed_from) 
                      VALUES (?, ?, ?, ?, ?)`;

    const [result] = await db.query(insertsql, [
      endpoint_id,
      req.method,
      JSON.stringify(req.headers),
      JSON.stringify(req.body ?? {}),
      replayed_from,
    ]);

    const request_id = result.insertId;

    // const steps = [
    //   "Request received",
    //   "Payload stored",
    //   "Processing started",
    //   "Processing completed"
    // ];

    // for (const step_name of steps) {
    //   await db.query(
    //     `INSERT INTO webhook_request_steps
    //     (request_id, step_name, status)
    //     VALUES (?, ?, ?)`,
    //     [request_id, step_name, "Completed"]
    //   );
    // }

    const steps = [
      "Request received",
      "Payload stored",
      "Processing started",
      "Processing completed",
    ];

    for (const step_name of steps) {
      try {
        await db.query(
          `INSERT INTO webhook_request_steps
      (request_id, step_name, status)
      VALUES (?, ?, ?)`,
          [request_id, step_name, "Completed"],
        );
      } catch (err) {
        await db.query(
          `INSERT INTO webhook_request_steps
      (request_id, step_name, status)
      VALUES (?, ?, ?)`,
          [request_id, step_name, "Failed"],
        );

        break;
      }
    }

    res.status(200).json({
      message: "Webhook request received successfully",
    });
  } catch (err) {
    next(err);
  }
});

export default router;
