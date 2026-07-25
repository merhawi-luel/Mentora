import type { Request, Response, NextFunction } from "express";
import { AppError } from "../lib/app-error";

// MulterError has a field property and is the standard error class for multer
function isMulterError(err: Error): err is Error & { code: string; field: string } {
  return err.name === "MulterError" && "code" in err;
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: err.message,
    });
    return;
  }

  // Handle multer errors (file upload validation)
  if (isMulterError(err)) {
    const statusCode = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
    const message = err.message || "File upload error";
    res.status(statusCode).json({ error: message });
    return;
  }

  // Handle file filter errors thrown by multer's fileFilter
  if (err.message && err.message.includes("Invalid file type")) {
    res.status(400).json({ error: err.message });
    return;
  }

  console.error("Unhandled error:", err);
  res.status(500).json({
    error: "Internal server error",
  });
}
