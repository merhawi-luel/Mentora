import type { Request, Response, NextFunction } from "express";
import { verificationService } from "../services/verification.service";

function getUserId(req: Request): string {
  return req.user?.userId ?? "";
}

function isAdmin(req: Request): boolean {
  return req.user?.role === "admin";
}

export const verificationController = {
  async getStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = getUserId(req);
      if (!userId) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }
      const status = await verificationService.getStatus(userId);
      res.json(status);
    } catch (error) {
      next(error);
    }
  },

  async uploadDocument(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = getUserId(req);
      if (!userId) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }

      if (!req.file) {
        res.status(400).json({ error: "No file uploaded" });
        return;
      }

      const claim = req.body.claim;
      if (!claim || typeof claim !== "string" || claim.trim().length < 3) {
        res.status(400).json({
          error: "Claim is required and must be at least 3 characters",
        });
        return;
      }

      const document = await verificationService.uploadDocument(
        userId,
        req.file,
        claim.trim()
      );

      res.status(201).json(document);
    } catch (error) {
      next(error);
    }
  },

  async deleteDocument(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = getUserId(req);
      if (!userId) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }

      await verificationService.deleteDocument(
        userId,
        String(req.params.documentId)
      );
      res.json({ message: "Document deleted successfully" });
    } catch (error) {
      next(error);
    }
  },

  async submitVerification(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = getUserId(req);
      if (!userId) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }

      const result = await verificationService.submitVerification(userId);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async getDocument(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = getUserId(req);
      if (!userId) {
        res.status(401).json({ error: "Authentication required" });
        return;
      }

      const admin = isAdmin(req);
      const document = await verificationService.getDocumentInfo(
        userId,
        String(req.params.documentId),
        admin
      );

      const filePath = verificationService.getDocumentFilePath(
        document.fileName
      );

      res.sendFile(filePath);
    } catch (error) {
      next(error);
    }
  },

  // Admin endpoints
  async getPendingQueue(req: Request, res: Response, next: NextFunction) {
    try {
      const q = req.query as Record<string, string | string[] | undefined>;
      const page = Math.max(1, parseInt(String(Array.isArray(q.page) ? q.page[0] : q.page ?? "1"), 10));
      const limit = Math.max(1, parseInt(String(Array.isArray(q.limit) ? q.limit[0] : q.limit ?? "20"), 10));

      const result = await verificationService.getPendingQueue(page, limit);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async getByStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const status = String(req.params.status);
      const q = req.query as Record<string, string | string[] | undefined>;
      const page = Math.max(1, parseInt(String(Array.isArray(q.page) ? q.page[0] : q.page ?? "1"), 10));
      const limit = Math.max(1, parseInt(String(Array.isArray(q.limit) ? q.limit[0] : q.limit ?? "20"), 10));

      if (
        !["unverified", "pending", "verified", "rejected"].includes(status)
      ) {
        res.status(400).json({ error: "Invalid status filter" });
        return;
      }

      const result = await verificationService.getByStatus(
        status as "unverified" | "pending" | "verified" | "rejected",
        page,
        limit
      );
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async reviewVerification(req: Request, res: Response, next: NextFunction) {
    try {
      const tutorId = String(req.params.tutorId);
      const { status, rejectionReason } = req.body;

      const result = await verificationService.reviewVerification(
        tutorId,
        status,
        rejectionReason
      );
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async getAllTutors(req: Request, res: Response, next: NextFunction) {
    try {
      const q = req.query as Record<string, string | string[] | undefined>;
      const page = Math.max(1, parseInt(String(Array.isArray(q.page) ? q.page[0] : q.page ?? "1"), 10));
      const limit = Math.max(1, parseInt(String(Array.isArray(q.limit) ? q.limit[0] : q.limit ?? "20"), 10));

      const result = await verificationService.getAllTutors(page, limit);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};
