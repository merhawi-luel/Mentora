import { Router } from "express";
import { messagingController } from "../controllers/messaging.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

// All messaging routes require authentication
router.get("/conversations", authenticate, messagingController.getConversations);
router.post("/conversations", authenticate, messagingController.getOrCreateConversation);
router.get("/conversations/:conversationId/messages", authenticate, messagingController.getMessages);
router.post("/conversations/:conversationId/read", authenticate, messagingController.markAsRead);
router.get("/unread", authenticate, messagingController.getUnreadCount);

export default router;
