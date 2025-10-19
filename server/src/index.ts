import express from "express";
import http from "http";
import cors from "cors";
import morgan from "morgan";
import { initIo } from "./lib/io";
import { env } from "./lib/env";
import { prisma } from "./lib/prisma";
import authRoutes from "./routes/auth";
import conversationRoutes from "./routes/conversations";
import messageRoutes from "./routes/messages";
import fileRoutes from "./routes/files";
import historyRoutes from "./routes/history";
import reportRoutes from "./routes/reports";
import notificationRoutes from "./routes/notifications";
import adminRoutes from "./routes/admin";
import { optionalAuth, requireAuth } from "./middleware/auth";
import { errorHandler } from "./middleware/errorHandler";

const app = express();
const server = http.createServer(app);
const io = initIo(server, env.webOrigin === "*" ? true : env.webOrigin);

app.use(cors({ origin: env.webOrigin === "*" ? true : env.webOrigin }));
app.use(express.json({ limit: "10mb" }));
app.use(morgan("dev"));
app.get("/health", (_req, res) => res.json({ ok: true }));

app.use("/auth", authRoutes);
app.use("/conversations", conversationRoutes);
app.use("/messages", messageRoutes);
app.use("/files", fileRoutes);
app.use("/history", historyRoutes);
app.use("/reports", reportRoutes);
app.use("/notifications", notificationRoutes);
app.use("/admin", adminRoutes);

app.use(errorHandler);

io!.use((socket: any, next: any) => {
  // For demo, allow unauthenticated socket; can extend with JWT later
  next();
});

io!.on("connection", (socket: any) => {
  socket.on("join", (conversationId: string) => {
    socket.join(`conv:${conversationId}`);
  });

  socket.on("message:send", async (payload: { conversationId: string; senderId: string; content: string }) => {
    const message = await prisma.message.create({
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

server.listen(env.port, () => {
  console.log(`Server listening on http://localhost:${env.port}`);
});
