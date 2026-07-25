import type { Request, Response, NextFunction } from "express";
import { AppError } from "../lib/app-error";

export function requireAdmin(
  req: Request,
  _res: Response,
  next: NextFunction
) {
  if (!req.user) {
    next(new AppError("Authentication required", 401));
    return;
  }

  if (req.user.role !== "admin") {
    next(new AppError("Admin access required", 403));
    return;
  }

  next();
}
