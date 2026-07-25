import { prisma } from "../lib/prisma";
import { AppError } from "../lib/app-error";

export const messagingService = {
  /**
   * Get or create a conversation between a student and a tutor
   */
  async getOrCreateConversation(studentId: string, tutorId: string) {
    // Check both users exist
    const [student, tutor] = await Promise.all([
      prisma.user.findUnique({ where: { id: studentId } }),
      prisma.user.findUnique({ where: { id: tutorId } }),
    ]);

    if (!student || !tutor) {
      throw new AppError("User not found", 404);
    }

    // Ensure student is a student and tutor is a tutor
    if (student.role !== "student" || tutor.role !== "tutor") {
      throw new AppError("Invalid conversation participants", 400);
    }

    // Find existing conversation or create new one
    let conversation = await prisma.conversation.findUnique({
      where: { studentId_tutorId: { studentId, tutorId } },
    });

    if (!conversation) {
      conversation = await prisma.conversation.create({
        data: { studentId, tutorId },
      });
    }

    return conversation;
  },

  /**
   * Get all conversations for a user (as student or tutor)
   */
  async getUserConversations(userId: string) {
    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [{ studentId: userId }, { tutorId: userId }],
      },
      include: {
        student: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
        tutor: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
        messages: {
          orderBy: { createdAt: "desc" },
          take: 1,
          select: {
            id: true,
            content: true,
            createdAt: true,
            read: true,
            senderId: true,
          },
        },
        _count: {
          select: {
            messages: {
              where: { read: false, senderId: { not: userId } },
            },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return conversations.map((conv) => ({
      id: conv.id,
      otherUser:
        conv.studentId === userId
          ? { id: conv.tutor.id, fullName: conv.tutor.fullName, avatarUrl: conv.tutor.avatarUrl, role: "tutor" }
          : { id: conv.student.id, fullName: conv.student.fullName, avatarUrl: conv.student.avatarUrl, role: "student" },
      lastMessage: conv.messages[0] || null,
      unread: conv._count.messages,
      createdAt: conv.createdAt,
      updatedAt: conv.updatedAt,
    }));
  },

  /**
   * Get messages for a conversation with pagination
   */
  async getConversationMessages(conversationId: string, userId: string, page = 1, limit = 50) {
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      throw new AppError("Conversation not found", 404);
    }

    // Verify user is part of this conversation
    if (conversation.studentId !== userId && conversation.tutorId !== userId) {
      throw new AppError("Access denied", 403);
    }

    const skip = (page - 1) * limit;

    const [messages, total] = await Promise.all([
      prisma.message.findMany({
        where: { conversationId },
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: {
          sender: {
            select: { id: true, fullName: true, avatarUrl: true },
          },
        },
      }),
      prisma.message.count({ where: { conversationId } }),
    ]);

    return {
      messages: messages.reverse(), // Return in chronological order
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    };
  },

  /**
   * Send a message in a conversation
   */
  async sendMessage(conversationId: string, senderId: string, content: string) {
    if (!content.trim()) {
      throw new AppError("Message cannot be empty", 400);
    }

    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      throw new AppError("Conversation not found", 404);
    }

    if (conversation.studentId !== senderId && conversation.tutorId !== senderId) {
      throw new AppError("Access denied", 403);
    }

    const message = await prisma.message.create({
      data: {
        conversationId,
        senderId,
        content: content.trim(),
      },
      include: {
        sender: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
      },
    });

    // Update conversation's updatedAt
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    return message;
  },

  /**
   * Mark messages as read in a conversation
   */
  async markAsRead(conversationId: string, userId: string) {
    const conversation = await prisma.conversation.findUnique({
      where: { id: conversationId },
    });

    if (!conversation) {
      throw new AppError("Conversation not found", 404);
    }

    if (conversation.studentId !== userId && conversation.tutorId !== userId) {
      throw new AppError("Access denied", 403);
    }

    await prisma.message.updateMany({
      where: {
        conversationId,
        senderId: { not: userId },
        read: false,
      },
      data: { read: true },
    });

    return { success: true };
  },

  /**
   * Get unread message count for a user
   */
  async getUnreadCount(userId: string) {
    const conversations = await prisma.conversation.findMany({
      where: {
        OR: [{ studentId: userId }, { tutorId: userId }],
      },
      select: { id: true },
    });

    const conversationIds = conversations.map((c) => c.id);

    if (conversationIds.length === 0) return 0;

    const count = await prisma.message.count({
      where: {
        conversationId: { in: conversationIds },
        senderId: { not: userId },
        read: false,
      },
    });

    return count;
  },
};
