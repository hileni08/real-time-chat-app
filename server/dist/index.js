"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const cors_1 = __importDefault(require("cors"));
const morgan_1 = __importDefault(require("morgan"));
const io_1 = require("./lib/io");
const env_1 = require("./lib/env");
const prisma_1 = require("./lib/prisma");
const auth_1 = __importDefault(require("./routes/auth"));
const conversations_1 = __importDefault(require("./routes/conversations"));
const messages_1 = __importDefault(require("./routes/messages"));
const files_1 = __importDefault(require("./routes/files"));
const history_1 = __importDefault(require("./routes/history"));
const reports_1 = __importDefault(require("./routes/reports"));
const notifications_1 = __importDefault(require("./routes/notifications"));
const admin_1 = __importDefault(require("./routes/admin"));
const errorHandler_1 = require("./middleware/errorHandler");
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
const io = (0, io_1.initIo)(server, env_1.env.webOrigin === "*" ? true : env_1.env.webOrigin);
app.use((0, cors_1.default)({ origin: env_1.env.webOrigin === "*" ? true : env_1.env.webOrigin }));
app.use(express_1.default.json({ limit: "10mb" }));
app.use((0, morgan_1.default)("dev"));
app.get("/health", (_req, res) => res.json({ ok: true }));
app.use("/auth", auth_1.default);
app.use("/conversations", conversations_1.default);
app.use("/messages", messages_1.default);
app.use("/files", files_1.default);
app.use("/history", history_1.default);
app.use("/reports", reports_1.default);
app.use("/notifications", notifications_1.default);
app.use("/admin", admin_1.default);
app.use(errorHandler_1.errorHandler);
io.use((socket, next) => {
    // For demo, allow unauthenticated socket; can extend with JWT later
    next();
});
io.on("connection", (socket) => {
    socket.on("join", (conversationId) => {
        socket.join(`conv:${conversationId}`);
    });
    socket.on("message:send", async (payload) => {
        const message = await prisma_1.prisma.message.create({
            data: {
                conversationId: payload.conversationId,
                senderId: payload.senderId,
                content: payload.content,
            },
            include: { attachments: true, readReceipts: true },
        });
        io.to(`conv:${payload.conversationId}`).emit("message:new", message);
    });
});
server.listen(env_1.env.port, () => {
    console.log(`Server listening on http://localhost:${env_1.env.port}`);
});
