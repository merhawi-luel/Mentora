import type { Request, Response, NextFunction } from "express";
import { messagingService } from "../services/messaging.service";

export const messagingController = {
  async getConversations(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = String(req.user?.userId);
      if (!userId) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }
      const conversations = await messagingService.getUserConversations(userId);
      res.json({ conversations });
    } catch (error) {
      next(error);
    }
  },

  async getMessages(req: Request, res: Response, next: NextFunction) {
    try {
      const conversationId = String(req.params.conversationId);
      const userId = String(req.user?.userId);
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 50));

      const result = await messagingService.getConversationMessages(
        conversationId,
        userId,
        page,
        limit
      );
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async getOrCreateConversation(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = String(req.user?.userId);
      const { tutorId } = req.body;

      if (!tutorId) {
        res.status(400).json({ error: "tutorId is required" });
        return;
      }

      const conversation = await messagingService.getOrCreateConversation(
        userId,
        tutorId
      );
      res.json(conversation);
    } catch (error) {
      next(error);
    }
  },

  async markAsRead(req: Request, res: Response, next: NextFunction) {
    try {
      const conversationId = String(req.params.conversationId);
      const userId = String(req.user?.userId);

      const result = await messagingService.markAsRead(conversationId, userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async getUnreadCount(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = String(req.user?.userId);
      const count = await messagingService.getUnreadCount(userId);
      res.json({ count });
    } catch (error) {
      next(error);
    }
  },
};
