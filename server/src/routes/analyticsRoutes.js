import express from "express";

import { getDashboardAnalytics } from "../controllers/analyticsController.js";

const router = express.Router();

// Dashboard analytics endpoint
router.get("/", getDashboardAnalytics);

export default router;
