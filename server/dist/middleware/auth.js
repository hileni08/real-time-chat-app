"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requireAuth = requireAuth;
exports.optionalAuth = optionalAuth;
const jwt_1 = require("../lib/jwt");
function requireAuth(req, res, next) {
    const auth = req.headers.authorization;
    if (!auth || !auth.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Unauthorized" });
    }
    const token = auth.slice("Bearer ".length);
    const payload = (0, jwt_1.verifyToken)(token);
    if (!payload)
        return res.status(401).json({ error: "Invalid token" });
    req.user = payload;
    next();
}
function optionalAuth(req, _res, next) {
    const auth = req.headers.authorization;
    if (auth?.startsWith("Bearer ")) {
        const token = auth.slice("Bearer ".length);
        const payload = (0, jwt_1.verifyToken)(token);
        if (payload)
            req.user = payload;
    }
    next();
}
