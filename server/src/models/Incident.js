import mongoose from "mongoose";

// Incident status history
const historySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ["Open", "Investigating", "Resolved"],
      required: true,
    },

    changedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: false },
);

// Main incident schema
const incidentSchema = new mongoose.Schema(
  {
    incidentId: {
      type: String,
      required: true,
      unique: true,
    },

    title: {
      type: String,
      required: [true, "Incident title is required"],
      trim: true,
      minlength: 5,
      maxlength: 120,
    },

    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: 10,
      maxlength: 2000,
    },

    service: {
      type: String,
      required: [true, "Service name is required"],
      trim: true,
      maxlength: 100,
    },

    severity: {
      type: String,
      required: true,
      enum: ["Critical", "High", "Medium", "Low"],
      default: "Medium",
    },

    status: {
      type: String,
      enum: ["Open", "Investigating", "Resolved"],
      default: "Open",
    },

    assignedTo: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "Unassigned",
    },

    resolutionNotes: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
      required: function () {
        return this.status === "Resolved";
      },
    },

    resolvedAt: {
      type: Date,
      default: null,
      required: function () {
        return this.status === "Resolved";
      },
    },

    history: {
      type: [historySchema],
      default: () => [{ status: "Open" }],
    },
  },
  {
    timestamps: true,
  },
);

// Indexes for frequently used queries
incidentSchema.index({ status: 1, createdAt: -1 });
incidentSchema.index({ severity: 1, createdAt: -1 });
incidentSchema.index({ createdAt: -1 });

const Incident = mongoose.model("Incident", incidentSchema);

export default Incident;
