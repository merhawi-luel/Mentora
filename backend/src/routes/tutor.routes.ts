import { Router } from "express";
import { tutorController } from "../controllers/tutor.controller";

const router = Router();

router.get("/", tutorController.list);
router.get("/:id", tutorController.getById);

export default router;
