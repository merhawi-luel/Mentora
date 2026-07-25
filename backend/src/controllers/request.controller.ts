import type { Request, Response, NextFunction } from "express";
import { requestService } from "../services/request.service";

function userId(req: Request): string {
  return String(req.user?.userId || "");
}

export const requestController = {
  // Student: Create a new tutor request
  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const { title, description, subject, budget, requirements } = req.body;
      const result = await requestService.createRequest(userId(req), {
        title, description, subject,
        budget: budget ? Number(budget) : undefined,
        requirements,
      });
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  },

  // Student: Get my requests
  async myRequests(req: Request, res: Response, next: NextFunction) {
    try {
      const requests = await requestService.getMyRequests(userId(req));
      res.json({ requests });
    } catch (error) {
      next(error);
    }
  },

  // Tutor: Browse open requests
  async openRequests(req: Request, res: Response, next: NextFunction) {
    try {
      const page = Math.max(1, Number(req.query.page) || 1);
      const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));
      const result = await requestService.getOpenRequests(userId(req), page, limit);
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  // Get single request
  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const request = await requestService.getRequestById(String(req.params.id));
      res.json(request);
    } catch (error) {
      next(error);
    }
  },

  // Tutor: Apply to a request
  async apply(req: Request, res: Response, next: NextFunction) {
    try {
      const { message } = req.body;
      const result = await requestService.applyToRequest(
        userId(req),
        String(req.params.id),
        message
      );
      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  },

  // Tutor: Upload document to application
  async uploadApplicationDocument(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.file) {
        res.status(400).json({ error: "No file uploaded" });
        return;
      }

      const claim = req.body.claim;
      if (!claim || typeof claim !== "string" || claim.trim().length < 3) {
        res.status(400).json({ error: "Claim is required and must be at least 3 characters" });
        return;
      }

      const document = await requestService.uploadApplicationDocument(
        userId(req),
        String(req.params.applicationId),
        req.file,
        claim.trim()
      );

      res.status(201).json(document);
    } catch (error) {
      next(error);
    }
  },

  // Get application document file
  async getApplicationDocument(req: Request, res: Response, next: NextFunction) {
    try {
      const doc = await requestService.getApplicationDocumentInfo(
        String(req.params.documentId),
        userId(req)
      );

      const filePath = requestService.getDocumentFilePath(doc.fileName);
      res.sendFile(filePath);
    } catch (error) {
      next(error);
    }
  },

  // Tutor: Get my applications
  async myApplications(req: Request, res: Response, next: NextFunction) {
    try {
      const applications = await requestService.getMyApplications(userId(req));
      res.json({ applications });
    } catch (error) {
      next(error);
    }
  },

  // Student: Accept/reject an application
  async updateApplication(req: Request, res: Response, next: NextFunction) {
    try {
      const { status } = req.body;
      const result = await requestService.updateApplicationStatus(
        userId(req),
        String(req.params.applicationId),
        status
      );
      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  // Student: Close request
  async closeRequest(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await requestService.closeRequest(userId(req), String(req.params.id));
      res.json(result);
    } catch (error) {
      next(error);
    }
  },
};
