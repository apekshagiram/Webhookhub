import { Router } from "express";
import db from "../db.js";
import crypto from "crypto";

const router = Router();

// --------create user-----------
router.post("/create", async (req, res, next) => {
    try {

        const user_id = req.body.user_id;

        const endpoint_key = crypto.randomBytes(8).toString("hex");

        const sql = `
            INSERT INTO webhook_endpoints (user_id, endpoint_key)
            VALUES (?, ?)
        `;

        const [result] = await db.query(sql, [
            user_id,
            endpoint_key
        ]);

        res.status(201).json({
            message: "Webhook created successfully",
            webhook_url: `http://localhost:3000/webhook/${endpoint_key}`,
            endpoint_id: result.insertId
        });

    } catch (err) {
        next(err);
    }
});

// 
router.all("/:endpoint_key", async (req, res, next) => {
    try {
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
                message: "Webhook not found"
            });
        }

        const endpoint_id = endpoint[0].id;

        // Store incoming request
        const insertsql = `
            INSERT INTO webhook_requests
            (endpoint_id, method, headers, body)
            VALUES (?, ?, ?, ?)`;

        await db.query(insertsql, [
            endpoint_id,
            req.method,
            JSON.stringify(req.headers),
            JSON.stringify(req.body ?? {})
        ]);

        res.status(200).json({
            message: "Webhook request received successfully"
        });

    } catch (err) {
        next(err);
    }
});

// ----------show user all its request ------------
router.get("/requests/:endpoint_id", async (req, res, next) => {
    try {
        const endpoint_id = req.params.endpoint_id;

        const sql = `
            SELECT * FROM webhook_requests
            WHERE endpoint_id = ?
            ORDER BY received_at DESC
        `;

        const [requests] = await db.query(sql, [endpoint_id]);

        res.status(200).json({
            message: "Webhook requests fetched successfully",
            requests: requests
        });

    } catch (err) {
        next(err);
    }
});

// --------- show user only their particular webhooks
router.get("/user/:user_id", async (req, res, next) => {
    try {
        const user_id = req.params.user_id;

        const sql = `
            SELECT id, endpoint_key, created_at
            FROM webhook_endpoints
            WHERE user_id = ?
        `;

        const [webhooks] = await db.query(sql, [user_id]);

        res.status(200).json({
            message: "Webhooks fetched successfully",
            webhooks: webhooks
        });

    } catch (err) {
        next(err);
    }
});

// ------- user's particular request ------------
router.get("/request/:request_id", async (req, res, next) => {
    try {
        const request_id = req.params.request_id;

        const sql = `
            SELECT *
            FROM webhook_requests
            WHERE id = ?
        `;

        const [requests] = await db.query(sql, [request_id]);

        if (requests.length === 0) {
            return res.status(404).json({
                message: "Request not found"
            });
        }

        res.status(200).json({
            message: "Request details fetched successfully",
            request: requests[0]
        });

    } catch (err) {
        next(err);
    }
});

// ----------delete user's endpoint-------------------
router.delete("/delete/:endpoint_id", async (req, res, next) => {
    try {
        const endpoint_id = req.params.endpoint_id;

        const sql = `
            DELETE FROM webhook_endpoints
            WHERE id = ?
        `;

        const [result] = await db.query(sql, [endpoint_id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Webhook not found"
            });
        }

        res.status(200).json({
            message: "Webhook deleted successfully"
        });

    } catch (err) {
        next(err);
    }
});

// -----------------delete user's request ------------------
router.delete("/request/delete/:request_id", async (req, res, next) => {
    try {
        const request_id = req.params.request_id;

        const sql = `
            DELETE FROM webhook_requests
            WHERE id = ?
        `;

        const [result] = await db.query(sql, [request_id]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Request not found"
            });
        }

        res.status(200).json({
            message: "Request deleted successfully"
        });

    } catch (err) {
        next(err);
    }
});

export default router;