import path from "path";
import fs from "fs/promises";
import { prisma } from "../lib/prisma";
import { AppError } from "../lib/app-error";

const UPLOADS_DIR = path.join(__dirname, "..", "..", "uploads");

// Ensure uploads directory exists
async function ensureUploadsDir() {
  try {
    await fs.mkdir(UPLOADS_DIR, { recursive: true });
  } catch {
    // Directory already exists
  }
}

export const verificationService = {
  /**
   * Get the verification status and claims for the current tutor
   */
  async getStatus(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        verificationStatus: true,
        rejectionReason: true,
        documents: {
          select: {
            id: true,
            originalName: true,
            mimeType: true,
            fileSize: true,
            claim: true,
            createdAt: true,
          },
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }

    return user;
  },

  /**
   * Upload a document for verification
   */
  async uploadDocument(
    userId: string,
    file: Express.Multer.File,
    claim: string
  ) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new AppError("User not found", 404);
    }
    if (user.role !== "tutor") {
      throw new AppError("Only tutors can upload verification documents", 403);
    }
    if (user.verificationStatus === "verified") {
      throw new AppError("Your account is already verified", 400);
    }

    await ensureUploadsDir();

    // Generate a unique filename to prevent collisions
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = path.extname(file.originalname);
    const fileName = `${userId}-${uniqueSuffix}${extension}`;
    const filePath = path.join(UPLOADS_DIR, fileName);

    // Write file to disk
    await fs.writeFile(filePath, file.buffer);

    // Save document record to database
    const document = await prisma.verificationDocument.create({
      data: {
        userId,
        fileName,
        originalName: file.originalname,
        mimeType: file.mimetype,
        fileSize: file.size,
        claim,
      },
      select: {
        id: true,
        originalName: true,
        mimeType: true,
        fileSize: true,
        claim: true,
        createdAt: true,
      },
    });

    return document;
  },

  /**
   * Delete a document (only the owner can delete, and only if not yet reviewed)
   */
  async deleteDocument(userId: string, documentId: string) {
    const document = await prisma.verificationDocument.findUnique({
      where: { id: documentId },
      include: { user: { select: { verificationStatus: true } } },
    });

    if (!document) {
      throw new AppError("Document not found", 404);
    }
    if (document.userId !== userId) {
      throw new AppError("You can only delete your own documents", 403);
    }
    if (document.user.verificationStatus === "verified") {
      throw new AppError(
        "Cannot delete documents after verification",
        400
      );
    }
    if (document.user.verificationStatus === "pending") {
      throw new AppError(
        "Cannot delete documents while verification is pending. Please wait for review or contact support.",
        400
      );
    }

    // Delete file from disk
    const filePath = path.join(UPLOADS_DIR, document.fileName);
    try {
      await fs.unlink(filePath);
    } catch {
      // File might already be missing, that's ok
    }

    await prisma.verificationDocument.delete({ where: { id: documentId } });
  },

  /**
   * Submit verification request (changes status from unverified/rejected to pending)
   */
  async submitVerification(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        role: true,
        verificationStatus: true,
        _count: { select: { documents: true } },
      },
    });

    if (!user) {
      throw new AppError("User not found", 404);
    }
    if (user.role !== "tutor") {
      throw new AppError("Only tutors can submit verification", 403);
    }
    if (user.verificationStatus === "verified") {
      throw new AppError("Your account is already verified", 400);
    }
    if (user.verificationStatus === "pending") {
      throw new AppError(
        "Your verification is already pending review",
        400
      );
    }
    if (user._count.documents === 0) {
      throw new AppError(
        "You must upload at least one document before submitting",
        400
      );
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        verificationStatus: "pending",
        rejectionReason: null,
      },
      select: {
        id: true,
        verificationStatus: true,
        updatedAt: true,
      },
    });

    return updated;
  },

  /**
   * Get all tutors pending verification (admin only)
   */
  async getPendingQueue(page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const where = {
      role: "tutor" as const,
      verificationStatus: "pending" as const,
    };

    const [tutors, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          fullName: true,
          email: true,
          verificationStatus: true,
          subjects: true,
          bio: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { documents: true } },
          documents: {
            select: { id: true, originalName: true, mimeType: true, fileSize: true, claim: true, createdAt: true },
            orderBy: { createdAt: "desc" },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      tutors,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  /**
   * Get all tutors by verification status (admin only)
   */
  async getByStatus(
    status: "unverified" | "pending" | "verified" | "rejected",
    page = 1,
    limit = 20
  ) {
    const skip = (page - 1) * limit;

    const where = {
      role: "tutor" as const,
      verificationStatus: status,
    };

    const [tutors, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          fullName: true,
          email: true,
          verificationStatus: true,
          rejectionReason: true,
          subjects: true,
          bio: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { documents: true } },
          documents: {
            select: { id: true, originalName: true, mimeType: true, fileSize: true, claim: true, createdAt: true },
            orderBy: { createdAt: "desc" },
          },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      tutors,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },

  /**
   * Review a tutor's verification (approve or reject) — admin only
   */
  async reviewVerification(
    tutorId: string,
    decision: "verified" | "rejected",
    rejectionReason?: string
  ) {
    const tutor = await prisma.user.findUnique({
      where: { id: tutorId },
      select: { id: true, role: true, verificationStatus: true },
    });

    if (!tutor) {
      throw new AppError("Tutor not found", 404);
    }
    if (tutor.role !== "tutor") {
      throw new AppError("User is not a tutor", 400);
    }
    if (tutor.verificationStatus !== "pending") {
      throw new AppError(
        "Tutor is not pending verification. Only pending tutors can be reviewed.",
        400
      );
    }

    if (decision === "rejected" && !rejectionReason) {
      throw new AppError(
        "Rejection reason is required when rejecting a verification",
        400
      );
    }

    const updated = await prisma.user.update({
      where: { id: tutorId },
      data: {
        verificationStatus: decision,
        rejectionReason: decision === "rejected" ? rejectionReason : null,
      },
      select: {
        id: true,
        fullName: true,
        email: true,
        verificationStatus: true,
        rejectionReason: true,
        updatedAt: true,
      },
    });

    return updated;
  },

  /**
   * Get document metadata (admin or owner only)
   */
  async getDocumentInfo(userId: string, documentId: string, isAdmin: boolean) {
    const doc = await prisma.verificationDocument.findUnique({
      where: { id: documentId },
    });

    if (!doc) {
      throw new AppError("Document not found", 404);
    }

    if (doc.userId !== userId && !isAdmin) {
      throw new AppError("Access denied", 403);
    }

    return doc;
  },

  /**
   * Get the file path for a document (for serving the file)
   */
  getDocumentFilePath(fileName: string): string {
    return path.join(UPLOADS_DIR, fileName);
  },

  /**
   * Get all tutors for admin (overview)
   */
  async getAllTutors(page = 1, limit = 50) {
    const skip = (page - 1) * limit;

    const where = { role: "tutor" as const };

    const [tutors, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy: { updatedAt: "desc" },
        select: {
          id: true,
          fullName: true,
          email: true,
          verificationStatus: true,
          rejectionReason: true,
          subjects: true,
          status: true,
          createdAt: true,
          updatedAt: true,
          _count: { select: { documents: true } },
        },
      }),
      prisma.user.count({ where }),
    ]);

    return {
      tutors,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  },
};
