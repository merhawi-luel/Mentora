import { Router, type Request } from "express";
import multer from "multer";
import { requestController } from "../controllers/request.controller";
import { authenticate } from "../middleware/auth";

const router = Router();

// Multer config: store in memory, limit to 10MB
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (_req, file, cb) => {
    const allowedMimes = [
      "application/pdf",
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    if (allowedMimes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Allowed: PDF, JPEG, PNG, WebP, DOC, DOCX"));
    }
  },
});

// Helper to handle multer errors
function uploadSingle(fieldName: string) {
  return (req: Request, res: any, next: any) => {
    upload.single(fieldName)(req, res, (err: unknown) => {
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
  };
}

// All routes require authentication
router.get("/open", authenticate, requestController.openRequests);
router.get("/my", authenticate, requestController.myRequests);
router.post("/", authenticate, requestController.create);
router.get("/:id", authenticate, requestController.getById);
router.post("/:id/apply", authenticate, requestController.apply);
router.get("/applications/my", authenticate, requestController.myApplications);
router.patch("/applications/:applicationId", authenticate, requestController.updateApplication);
router.patch("/:id/close", authenticate, requestController.closeRequest);

// Document upload/download for applications
router.post(
  "/applications/:applicationId/documents",
  authenticate,
  uploadSingle("document"),
  requestController.uploadApplicationDocument
);
router.get(
  "/applications/documents/:documentId",
  authenticate,
  requestController.getApplicationDocument
);

export default router;
