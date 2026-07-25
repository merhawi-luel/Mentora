import type { Request, Response, NextFunction } from "express";
import { tutorService } from "../services/tutor.service";

export const tutorController = {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        search,
        subject,
        minRating,
        maxRate,
        availableOnly,
        sortBy,
        sortOrder,
        page,
        limit,
      } = req.query;

      const result = await tutorService.list({
        search: search as string | undefined,
        subject: subject as string | undefined,
        minRating: minRating ? Number(minRating) : undefined,
        maxRate: maxRate ? Number(maxRate) : undefined,
        availableOnly: availableOnly === "true" ? true : undefined,
        sortBy: sortBy as "rating" | "price" | "sessions" | "name" | undefined,
        sortOrder: sortOrder as "asc" | "desc" | undefined,
        page: page ? Number(page) : undefined,
        limit: limit ? Number(limit) : undefined,
      });

      res.json(result);
    } catch (error) {
      next(error);
    }
  },

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const id = req.params.id as string;
      const tutor = await tutorService.getById(id);

      if (!tutor) {
        res.status(404).json({ error: "Tutor not found" });
        return;
      }

      res.json({ tutor });
    } catch (error) {
      next(error);
    }
  },
};
