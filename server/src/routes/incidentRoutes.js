import express from "express";

import {
  createIncident,
  getAllIncidents,
  getIncidentById,
  updateIncident,
  deleteIncident,
} from "../controllers/incidentController.js";

import {
  createIncidentSchema,
  updateIncidentSchema,
  validateRequest,
  validateIncidentId,
} from "../validators/incidentValidator.js";

const router = express.Router();

// Create a new incident
router.post("/", validateRequest(createIncidentSchema), createIncident);

// Retrieve all incidents
router.get("/", getAllIncidents);

// Retrieve a single incident
router.get("/:id", validateIncidentId, getIncidentById);

// Update an incident
router.patch(
  "/:id",
  validateIncidentId,
  validateRequest(updateIncidentSchema),
  updateIncident,
);

// Delete an incident
router.delete("/:id", validateIncidentId, deleteIncident);

export default router;
