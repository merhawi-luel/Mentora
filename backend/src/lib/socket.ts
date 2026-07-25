import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { messagingService } from "../services/messaging.service";
import type { JwtPayload } from "../middleware/auth";

let io: Server | null = null;

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

export function getIO(): Server {
  if (!io) throw new Error("Socket.IO not initialized");
  return io;
}

export function setupSocket(httpServer: HttpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: config.frontendUrl,
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  // Authentication middleware
  io.use((socket: AuthenticatedSocket, next) => {
    const token = socket.handshake.auth.token || socket.handshake.query.token;

    if (!token) {
      next(new Error("Authentication required"));
      return;
    }

    try {
      const decoded = jwt.verify(token as string, config.jwt.secret) as JwtPayload;
      socket.userId = decoded.userId;
      socket.userRole = decoded.role;
      next();
    } catch {
      next(new Error("Invalid or expired token"));
    }
  });

  io.on("connection", (socket: AuthenticatedSocket) => {
    const userId = socket.userId!;
    console.log(`🔌 User connected: ${userId} (${socket.userRole})`);

    // Join user to their personal room for direct messaging
    socket.join(`user:${userId}`);

    // Join all conversation rooms the user is part of
    socket.on("join:conversations", (conversationIds: unknown) => {
      if (!Array.isArray(conversationIds)) return;
      conversationIds.forEach((convId: string) => {
        if (typeof convId === "string") {
          socket.join(`conversation:${convId}`);
        }
      });
    });

    // Send a message
    socket.on(
      "message:send",
      async (data: { conversationId: string; content: string }) => {
        try {
          const message = await messagingService.sendMessage(
            data.conversationId,
            userId,
            data.content
          );

          // Emit to all users in the conversation room
          io!.to(`conversation:${data.conversationId}`).emit(
            "message:new",
            message
          );
        } catch (error) {
          socket.emit("error", {
            message: error instanceof Error ? error.message : "Failed to send message",
          });
        }
      }
    );

    // Mark messages as read
    socket.on(
      "messages:read",
      async (data: { conversationId: string }) => {
        try {
          await messagingService.markAsRead(data.conversationId, userId);
          io!.to(`conversation:${data.conversationId}`).emit(
            "messages:read:ack",
            { conversationId: data.conversationId, userId }
          );
        } catch (error) {
          socket.emit("error", {
            message: "Failed to mark messages as read",
          });
        }
      }
    );

    // Typing indicator
    socket.on(
      "typing:start",
      (data: { conversationId: string }) => {
        socket
          .to(`conversation:${data.conversationId}`)
          .emit("typing:update", { conversationId: data.conversationId, userId, typing: true });
      }
    );

    socket.on(
      "typing:stop",
      (data: { conversationId: string }) => {
        socket
          .to(`conversation:${data.conversationId}`)
          .emit("typing:update", { conversationId: data.conversationId, userId, typing: false });
      }
    );

    socket.on("disconnect", () => {
      console.log(`🔌 User disconnected: ${userId}`);
    });
  });

  console.log("🔌 Socket.IO initialized");
  return io;
}
