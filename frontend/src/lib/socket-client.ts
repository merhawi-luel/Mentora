"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { io, Socket } from "socket.io-client";
import { useAuthStore } from "@/store/auth.store";

const SOCKET_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

type Message = {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  read: boolean;
  createdAt: string;
  sender: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
  };
};

type TypingUser = {
  userId: string;
  typing: boolean;
};

export function useSocket() {
  const { token } = useAuthStore();
  const socketRef = useRef<Socket | null>(null);
  const conversationIdsRef = useRef<string[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [newMessages, setNewMessages] = useState<Message[]>([]);
  const [typingUsers, setTypingUsers] = useState<Map<string, TypingUser>>(new Map());

  useEffect(() => {
    if (!token) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    socket.on("connect", () => {
      setIsConnected(true);
      // Re-join conversation rooms on reconnect
      const ids = conversationIdsRef.current;
      if (ids.length > 0) {
        socket.emit("join:conversations", ids);
      }
    });

    socket.on("disconnect", () => {
      setIsConnected(false);
    });

    socket.on("message:new", (message: Message) => {
      setNewMessages((prev) => {
        if (prev.some((m) => m.id === message.id)) return prev;
        return [...prev, message];
      });
    });

    socket.on("typing:update", (data: { conversationId: string; userId: string; typing: boolean }) => {
      setTypingUsers((prev) => {
        const next = new Map(prev);
        if (data.typing) {
          next.set(data.userId, { userId: data.userId, typing: true });
        } else {
          next.delete(data.userId);
        }
        return next;
      });
    });

    socketRef.current = socket;

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [token]);

  const joinConversations = useCallback((conversationIds: string[]) => {
    conversationIdsRef.current = conversationIds;
    if (socketRef.current?.connected) {
      socketRef.current.emit("join:conversations", conversationIds);
    }
  }, []);

  const sendMessage = useCallback((conversationId: string, content: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("message:send", { conversationId, content });
    }
  }, []);

  const markAsRead = useCallback((conversationId: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("messages:read", { conversationId });
    }
  }, []);

  const startTyping = useCallback((conversationId: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("typing:start", { conversationId });
    }
  }, []);

  const stopTyping = useCallback((conversationId: string) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit("typing:stop", { conversationId });
    }
  }, []);

  const consumeNewMessages = useCallback(() => {
    if (newMessages.length === 0) return [];
    const msgs = [...newMessages];
    setNewMessages([]);
    return msgs;
  }, [newMessages]);

  return {
    isConnected,
    newMessages,
    typingUsers,
    joinConversations,
    sendMessage,
    markAsRead,
    startTyping,
    stopTyping,
    consumeNewMessages,
  };
}
