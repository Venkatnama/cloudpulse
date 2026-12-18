import { useEffect, useRef, useState } from "react";

import {
  X,
  Save,
  Plus,
  CheckCircle2,
  Trash2,
  RotateCcw,
  LoaderCircle,
  AlertTriangle,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  createIncident,
  updateIncident,
  resolveIncident,
  reopenIncident,
  deleteIncident,
} from "../../services/incidentService";

const modalConfig = {
  create: {
    title: "Create Incident",
    description: "Report a new service incident.",
    button: "Create Incident",
    icon: Plus,
  },

  edit: {
    title: "Edit Incident",
    description: "Update existing incident information.",
    button: "Save Changes",
    icon: Save,
  },

  resolve: {
    title: "Resolve Incident",
    description: "Describe how the issue was resolved.",
    button: "Mark as Resolved",
    icon: CheckCircle2,
  },

  reopen: {
    title: "Reopen Incident",
    description: "Return this incident to the open state.",
    button: "Reopen Incident",
    icon: RotateCcw,
  },

  delete: {
    title: "Delete Incident",
    description: "Permanently remove this incident.",
    button: "Delete Incident",
    icon: Trash2,
  },
};

const services = [
  "Payment Service",
  "Authentication Service",
  "Database Service",
  "API Gateway",
  "Cloud Storage",
  "Notification Service",
  "Kubernetes Cluster",
  "Redis Cache",
  "DNS Service",
  "Load Balancer",
];

function IncidentForm({ mode, incident, onClose, onSuccess }) {
  const dialogRef = useRef(null);

  const [submitting, setSubmitting] = useState(false);

  const [error, setError] = useState("");

  const [form, setForm] = useState({
    title: incident?.title || "",
    description: incident?.description || "",
    service: incident?.service || "",
    severity: incident?.severity || "Medium",
    assignedTo:
      incident?.assignedTo === "Unassigned" ? "" : incident?.assignedTo || "",
    resolutionNotes: "",
  });

  const config = modalConfig[mode];

  const Icon = config.icon;

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => {
      dialog.close();
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submitting) return;

    setError("");

    try {
      setSubmitting(true);

      if (mode === "create" || mode === "edit") {
        const payload = {
          title: form.title.trim(),
          description: form.description.trim(),
          service: form.service.trim(),
          severity: form.severity,
          assignedTo: form.assignedTo.trim() || "Unassigned",
        };

        if (payload.title.length < 5) {
          setError("Title must contain at least 5 characters.");
          return;
        }

        if (payload.description.length < 10) {
          setError("Description must contain at least 10 characters.");
          return;
        }

        if (!payload.service) {
          setError("Service name is required.");
          return;
        }

        if (mode === "create") {
          await createIncident(payload);

          toast.success("Incident created successfully");
        } else {
          await updateIncident(incident._id, payload);

          toast.success("Incident updated successfully");
        }
      }

      if (mode === "resolve") {
        const notes = form.resolutionNotes.trim();

        if (!notes) {
          setError("Please enter resolution notes.");
          return;
        }

        await resolveIncident(incident._id, notes);

        toast.success("Incident resolved successfully");
      }

      if (mode === "reopen") {
        await reopenIncident(incident._id);

        toast.success("Incident reopened successfully");
      }

      if (mode === "delete") {
        await deleteIncident(incident._id);

        toast.success("Incident deleted successfully");
      }

      onSuccess(mode);

      onClose();
    } catch (err) {
      setError(err.message || "Unable to complete the operation.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      className="incident-modal"
      aria-labelledby="incident-modal-title"
      onCancel={(event) => {
        event.preventDefault();

        if (!submitting) {
          onClose();
        }
      }}
    >
      <form onSubmit={handleSubmit}>
        <div className="modal-header">
          <div className="modal-heading">
            <div className={`modal-icon modal-${mode}`}>
              <Icon size={22} />
            </div>

            <div>
              <h2 id="incident-modal-title">{config.title}</h2>

              <p>{config.description}</p>
            </div>
          </div>

          <button
            type="button"
            className="modal-close"
            onClick={onClose}
            disabled={submitting}
            aria-label="Close dialog"
          >
            <X size={21} />
          </button>
        </div>

        <div className="modal-body">
          {incident && (
            <div className="modal-incident-summary">
              <span>{incident.incidentId}</span>

              <strong>{incident.title}</strong>
            </div>
          )}

          {(mode === "create" || mode === "edit") && (
            <>
              <div className="form-group">
                <label htmlFor="incident-title">Incident Title *</label>

                <input
                  id="incident-title"
                  name="title"
                  type="text"
                  placeholder="Enter incident title"
                  value={form.title}
                  onChange={handleChange}
                  minLength={5}
                  maxLength={120}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="incident-description">Description *</label>

                <textarea
                  id="incident-description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the issue and its impact..."
                  minLength={10}
                  maxLength={2000}
                  rows={4}
                  required
                />

                <span className="character-count">
                  {form.description.length}/2000
                </span>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="incident-service">Affected Service *</label>

                  <input
                    id="incident-service"
                    list="service-options"
                    name="service"
                    value={form.service}
                    onChange={handleChange}
                    placeholder="Select or enter service"
                    maxLength={100}
                    required
                  />

                  <datalist id="service-options">
                    {services.map((service) => (
                      <option key={service} value={service} />
                    ))}
                  </datalist>
                </div>

                <div className="form-group">
                  <label htmlFor="incident-severity">Severity *</label>

                  <select
                    id="incident-severity"
                    name="severity"
                    value={form.severity}
                    onChange={handleChange}
                  >
                    <option value="Critical">Critical</option>

                    <option value="High">High</option>

                    <option value="Medium">Medium</option>

                    <option value="Low">Low</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="incident-assignee">Assigned To</label>

                <input
                  id="incident-assignee"
                  name="assignedTo"
                  type="text"
                  value={form.assignedTo}
                  onChange={handleChange}
                  placeholder="Enter engineer name"
                  maxLength={100}
                />
              </div>
            </>
          )}

          {mode === "resolve" && (
            <div className="form-group">
              <label htmlFor="resolution-notes">Resolution Notes *</label>

              <textarea
                id="resolution-notes"
                name="resolutionNotes"
                value={form.resolutionNotes}
                onChange={handleChange}
                placeholder="Explain the root cause and how you fixed it..."
                rows={6}
                maxLength={2000}
                required
              />
            </div>
          )}

          {mode === "reopen" && (
            <div className="modal-warning">
              <RotateCcw size={20} />

              <p>
                This incident will return to Open status. Its previous status
                history will be preserved.
              </p>
            </div>
          )}

          {mode === "delete" && (
            <div className="modal-warning delete-warning">
              <AlertTriangle size={22} />

              <p>
                Are you sure you want to permanently delete this incident? This
                action cannot be undone.
              </p>
            </div>
          )}

          {error && (
            <div className="modal-error" role="alert">
              <AlertTriangle size={18} />

              <span>{error}</span>
            </div>
          )}
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onClose}
            disabled={submitting}
          >
            Cancel
          </button>

          <button
            type="submit"
            className={`btn ${
              mode === "delete" ? "btn-danger" : "btn-primary"
            }`}
            disabled={submitting}
          >
            {submitting ? (
              <LoaderCircle size={18} className="spin" />
            ) : (
              <Icon size={18} />
            )}

            {submitting ? "Processing..." : config.button}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export default IncidentForm;
