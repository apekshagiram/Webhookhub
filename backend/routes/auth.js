import { request, response, Router } from "express";
import db from "../db.js";
import { body, validationResult } from "express-validator";
import bcrypt from "bcrypt";
import dotenv from "dotenv";
dotenv.config();

import jwt from "jsonwebtoken";

const router = Router();

// ======Register============

router.post(
  "/signup",
  [
    body("email").isEmail().withMessage("Valid email is required"),
    body("password")
      .isLength({ min: 6 })
      .withMessage("Password muct be of 6 character"),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { name, email, password } = req.body;

      const checksql = `SELECT * FROM users where email=?`;

      const [user] = await db.query(checksql, [email]);

      if (user.length > 0) {
        return res.status(400).json({
          message: "this email already exist",
        });
        return next(err);
      }
      const hasedpassbrcypt = await bcrypt.hash(password, 10);

      const insertsql = `INSERT INTO users(name,email, password_hash) VALUES(?,?,?)`;

      const [result] = await db.query(insertsql, [name, email, hasedpassbrcypt]);

      res.status(200).json({
        message: "RESGISTRED SUCESSFULLY",
      });
    } catch (err) {
      next(err);
    }
  },
);

// ===========login==============

router.post(
  "/login",
  [
    body("email").isEmail().withMessage("Email is required"),
    body("password").notEmpty().withMessage("Password much be of 6 characters"),
  ],
  async (req, res, next) => {
    try {
      const errors = validationResult(req);

      if (!errors.isEmpty()) {
        const error = new Error("validation failed");
        error.statusCode = 400;
        error.errors = errors.array();
        return next(error);
      }

      const { email, password } = req.body;

      const checksql = `SELECT * FROM users WHERE email=?`;

      const [user] = await db.query(checksql, [email]);

      if (user.length == 0) {
        const error = new Error("Credentails are incorrect");
        error.statusCode = 409;
        return next(error);
      }
      const ismatch = await bcrypt.compare(password, user[0].password_hash); //

//       const token = jwt.sign(
//     { id: user[0].id },
//     process.env.JWT_SECRET_KEY,
//     { expiresIn: "1d" }
// );

      if (ismatch == false) {
        const error = new Error("Invalid Credentials");
        error.statusCode = 401;
        return next(error);
      } 

        const token = jwt.sign(
    { id: user[0].id },
    process.env.JWT_SECRET_KEY,
    { expiresIn: "1d" }
);


        res.status(200).json({
          message: "Login Sucessful",
          token:token
        });
    } catch (err) {
      next(err);
    }
  },
);

// ============logout===================

router.post("/logout", (req, res) => {
  res.json({
    success: true,
    message: "Logout Sucessful ",
  });
});


router.get("/users", async (req, res, next) => {
    try {
        const sql = `
            SELECT id, name, email, created_at
            FROM users
        `;

        const [users] = await db.query(sql);

        res.status(200).json({
            message: "Users fetched successfully",
            users: users
        });

    } catch (err) {
        next(err);
    }
});

export default router;
