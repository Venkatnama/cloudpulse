import Incident from "../models/Incident.js";
import { randomUUID } from "node:crypto";

// Generate a readable incident ID
const generateIncidentId = () => {
  return `INC-${randomUUID().slice(0, 8).toUpperCase()}`;
};

// Create a new incident
export const createIncident = async (req, res) => {
  const incident = await Incident.create({
    ...req.body,
    incidentId: generateIncidentId(),
    status: "Open",
  });

  res.status(201).json({
    success: true,
    message: "Incident created successfully",
    data: incident,
  });
};

// Retrieve all incidents
export const getAllIncidents = async (req, res) => {
  const { search, severity, status, page = "1", limit = "10" } = req.query;

  const pageNumber = Number(page);
  const limitNumber = Number(limit);

  // Validate pagination
  if (
    !Number.isSafeInteger(pageNumber) ||
    !Number.isSafeInteger(limitNumber) ||
    pageNumber < 1 ||
    limitNumber < 1 ||
    limitNumber > 100
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid pagination parameters",
    });
  }

  const filter = {};

  // Filter by severity
  if (severity !== undefined) {
    const allowedSeverities = ["Critical", "High", "Medium", "Low"];

    if (!allowedSeverities.includes(severity)) {
      return res.status(400).json({
        success: false,
        message: "Invalid severity",
      });
    }

    filter.severity = severity;
  }

  // Filter by status
  if (status !== undefined) {
    const allowedStatuses = ["Open", "Investigating", "Resolved"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    filter.status = status;
  }

  // Search incidents
  if (search !== undefined) {
    if (typeof search !== "string" || search.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Invalid search keyword",
      });
    }

    const escapedSearch = search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    if (escapedSearch) {
      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { service: { $regex: escapedSearch, $options: "i" } },
        { incidentId: { $regex: escapedSearch, $options: "i" } },
        { assignedTo: { $regex: escapedSearch, $options: "i" } },
      ];
    }
  }

  const skip = (pageNumber - 1) * limitNumber;

  if (!Number.isSafeInteger(skip)) {
    return res.status(400).json({
      success: false,
      message: "Page number is too large",
    });
  }

  const [incidents, total] = await Promise.all([
    Incident.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limitNumber)
      .lean(),

    Incident.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: incidents,
    pagination: {
      total,
      page: pageNumber,
      limit: limitNumber,
      totalPages: Math.ceil(total / limitNumber),
    },
  });
};

// Retrieve a single incident
export const getIncidentById = async (req, res) => {
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    return res.status(404).json({
      success: false,
      message: "Incident not found",
    });
  }

  res.status(200).json({
    success: true,
    data: incident,
  });
};

// Update an incident
export const updateIncident = async (req, res) => {
  const incident = await Incident.findById(req.params.id);

  if (!incident) {
    return res.status(404).json({
      success: false,
      message: "Incident not found",
    });
  }

  const { status, ...updates } = req.body;

  const nextStatus = status ?? incident.status;

  // Validate resolution notes
  if (
    nextStatus === "Resolved" &&
    !(updates.resolutionNotes ?? incident.resolutionNotes)?.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Resolution notes are required",
    });
  }

  // Apply validated updates
  Object.assign(incident, updates);

  // Track status changes
  if (status && status !== incident.status) {
    const changedAt = new Date();

    incident.history.push({
      status,
      changedAt,
    });

    if (status === "Resolved") {
      incident.resolvedAt = changedAt;
    } else {
      incident.resolvedAt = null;
    }

    incident.status = status;
  }

  await incident.save();

  res.status(200).json({
    success: true,
    message: "Incident updated successfully",
    data: incident,
  });
};

// Delete an incident
export const deleteIncident = async (req, res) => {
  const incident = await Incident.findByIdAndDelete(req.params.id);

  if (!incident) {
    return res.status(404).json({
      success: false,
      message: "Incident not found",
    });
  }

  res.status(200).json({
    success: true,
    message: "Incident deleted successfully",
  });
};
