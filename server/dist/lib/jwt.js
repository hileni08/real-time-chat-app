"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.signToken = signToken;
exports.verifyToken = verifyToken;
const jsonwebtoken_1 = require("jsonwebtoken");
const env_1 = require("./env");
function signToken(payload, expiresIn = "7d") {
    const secret = env_1.env.jwtSecret;
    const options = { expiresIn };
    return (0, jsonwebtoken_1.sign)(payload, secret, options);
}
function verifyToken(token) {
    try {
        const secret = env_1.env.jwtSecret;
        const decoded = (0, jsonwebtoken_1.verify)(token, secret);
        if (typeof decoded === "string")
            return null;
        const maybe = decoded;
        if (typeof maybe.userId === "string" && typeof maybe.email === "string") {
            return { userId: maybe.userId, email: maybe.email, isAdmin: maybe.isAdmin };
        }
        return null;
    }
    catch {
        return null;
    }
}
