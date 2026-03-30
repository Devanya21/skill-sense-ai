import { Router } from "express";
import { analyzeSkills, getRoles } from "../controllers/analysis.controller.js";

const router = Router();

router.post("/analyze", analyzeSkills);
router.get("/roles", getRoles);

export default router;
