import { Router } from "express";
import multer from "multer";
import { verificationController } from "../controllers/verification.controller";
import { authenticate } from "../middleware/auth";
import { requireAdmin } from "../middleware/admin";
import { validate } from "../middleware/validate";
import {
  reviewVerificationSchema,
} from "../validation/verification";

const router = Router();

// Multer config: store in memory, limit to 10MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: (_req, file, cb) => {
    const allowedMimes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/vnd.ms-excel",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Allowed: PDF, JPEG, PNG, WebP, DOC, DOCX, XLS, XLSX"));
    }
  },
});

// Tutor routes (authenticated)
router.get("/status", authenticate, verificationController.getStatus);
router.post(
  "/documents",
  authenticate,
  (req, res, next) => {
    upload.single("document")(req, res, (err: unknown) => {
      if (err) {
        const message = err instanceof Error ? err.message : "File upload error";
        const status =
          err instanceof Error && "code" in err && err.code === "LIMIT_FILE_SIZE"
            ? 413
            : 400;
        res.status(status).json({ error: message });
        return;
      }
      next();
    });
  },
  verificationController.uploadDocument
);
router.get(
  "/documents/:documentId",
  authenticate,
  verificationController.getDocument
);
router.delete(
  "/documents/:documentId",
  authenticate,
  verificationController.deleteDocument
);
router.post(
  "/submit",
  authenticate,
  verificationController.submitVerification
);

// Admin routes (authenticated + admin)
router.get(
  "/admin/queue",
  authenticate,
  requireAdmin,
  verificationController.getPendingQueue
);
router.get(
  "/admin/tutors",
  authenticate,
  requireAdmin,
  verificationController.getAllTutors
);
router.get(
  "/admin/status/:status",
  authenticate,
  requireAdmin,
  verificationController.getByStatus
);
router.post(
  "/admin/review/:tutorId",
  authenticate,
  requireAdmin,
  validate(reviewVerificationSchema),
  verificationController.reviewVerification
);

export default router;
