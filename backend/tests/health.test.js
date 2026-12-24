
import { test, expect } from "@jest/globals";
import request from "supertest";
import app from "../app.js";

test("GET /health should return 200", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
});

test("GET /health should return the correct message", async () => {
    const response = await request(app).get("/health");

    expect(response.body.message).toBe(
        "WebhookHub backend is working!"
    );
});


