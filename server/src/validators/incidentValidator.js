import { z } from "zod";

// Severity validation
const severitySchema = z.enum(["Critical", "High", "Medium", "Low"]);

// Status validation
const statusSchema = z.enum(["Open", "Investigating", "Resolved"]);

// Common incident fields
const incidentFields = {
  title: z
    .string()
    .trim()
    .min(5, "Title must contain at least 5 characters")
    .max(120, "Title cannot exceed 120 characters"),

  description: z
    .string()
    .trim()
    .min(10, "Description must contain at least 10 characters")
    .max(2000, "Description cannot exceed 2000 characters"),

  service: z
    .string()
    .trim()
    .min(1, "Service name is required")
    .max(100, "Service name cannot exceed 100 characters"),

  severity: severitySchema,

  assignedTo: z
    .string()
    .trim()
    .min(1, "Assignee cannot be empty")
    .max(100, "Assignee cannot exceed 100 characters"),
};

// Create incident validation
export const createIncidentSchema = z.strictObject({
  ...incidentFields,

  severity: severitySchema.default("Medium"),

  assignedTo: incidentFields.assignedTo.default("Unassigned"),
});

// Update incident validation
export const updateIncidentSchema = z
  .strictObject({
    ...incidentFields,

    status: statusSchema,

    resolutionNotes: z
      .string()
      .trim()
      .max(2000, "Resolution notes cannot exceed 2000 characters"),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required for update",
  })
  .refine(
    (data) => data.status !== "Resolved" || Boolean(data.resolutionNotes),
    {
      message: "Resolution notes are required to resolve an incident",
      path: ["resolutionNotes"],
    },
  );

// MongoDB ObjectId validation
export const incidentIdSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid incident ID");

// Reusable request validation middleware
export const validateRequest = (schema) => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join(".") || "body",
          message: issue.message,
        })),
      });
    }

    req.body = result.data;

    next();
  };
};

// Validate incident ID parameter
export const validateIncidentId = (req, res, next) => {
  const result = incidentIdSchema.safeParse(req.params.id);

  if (!result.success) {
    return res.status(400).json({
      success: false,
      message: "Invalid incident ID",
    });
  }

  next();
};
