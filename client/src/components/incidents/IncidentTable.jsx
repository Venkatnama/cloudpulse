import { Fragment, useState } from "react";

import {
  Eye,
  ChevronUp,
  Search,
  Inbox,
  Pencil,
  Trash2,
  CheckCircle2,
  RotateCcw,
} from "lucide-react";

import StatusBadge from "./StatusBadge";

function formatDate(date) {
  if (!date) return "—";

  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });
}

function IncidentTable({ incidents, onInvestigate, updatingId, onAction }) {
  const [expandedId, setExpandedId] = useState(null);

  const toggleDetails = (id) => {
    setExpandedId((current) => (current === id ? null : id));
  };

  if (!incidents.length) {
    return (
      <div className="incident-empty">
        <Inbox size={45} />

        <h3>No incidents found</h3>

        <p>Try changing your search or filters.</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="incident-table">
        <thead>
          <tr>
            <th>Incident ID</th>
            <th>Incident</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Assigned To</th>
            <th>Created</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {incidents.map((incident) => (
            <Fragment key={incident._id}>
              <tr>
                <td>
                  <button
                    className="incident-id"
                    onClick={() => toggleDetails(incident._id)}
                    aria-expanded={expandedId === incident._id}
                  >
                    {incident.incidentId}
                  </button>
                </td>

                <td>
                  <div className="incident-title-cell">
                    <strong>{incident.title}</strong>

                    <span>{incident.service}</span>
                  </div>
                </td>

                <td>
                  <StatusBadge value={incident.severity} />
                </td>

                <td>
                  <StatusBadge value={incident.status} />
                </td>

                <td>
                  <div className="incident-assignee">
                    <div className="assignee-avatar">
                      {incident.assignedTo
                        ?.split(" ")
                        .filter(Boolean)
                        .slice(0, 2)
                        .map((word) => word[0])
                        .join("")
                        .toUpperCase() || "U"}
                    </div>

                    <span>{incident.assignedTo || "Unassigned"}</span>
                  </div>
                </td>

                <td>
                  <span className="incident-date">
                    {formatDate(incident.createdAt)}
                  </span>
                </td>

                <td>
                  <div className="incident-actions">
                    <button
                      className="action-button view-action"
                      title="View details"
                      aria-label="View details"
                      aria-expanded={expandedId === incident._id}
                      onClick={() => toggleDetails(incident._id)}
                    >
                      {expandedId === incident._id ? (
                        <ChevronUp size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                    </button>

                    <button
                      className="action-button edit-action"
                      title="Edit incident"
                      aria-label="Edit incident"
                      disabled={Boolean(updatingId)}
                      onClick={() => onAction("edit", incident)}
                    >
                      <Pencil size={16} />
                    </button>

                    {incident.status === "Open" && (
                      <button
                        className="action-button investigate-action"
                        title="Start investigation"
                        aria-label="Start investigation"
                        disabled={Boolean(updatingId)}
                        onClick={() => onInvestigate(incident._id)}
                      >
                        <Search size={16} />
                      </button>
                    )}

                    {incident.status !== "Resolved" ? (
                      <button
                        className="action-button resolve-action"
                        title="Resolve incident"
                        aria-label="Resolve incident"
                        disabled={Boolean(updatingId)}
                        onClick={() => onAction("resolve", incident)}
                      >
                        <CheckCircle2 size={16} />
                      </button>
                    ) : (
                      <button
                        className="action-button reopen-action"
                        title="Reopen incident"
                        aria-label="Reopen incident"
                        disabled={Boolean(updatingId)}
                        onClick={() => onAction("reopen", incident)}
                      >
                        <RotateCcw size={16} />
                      </button>
                    )}

                    <button
                      className="action-button delete-action"
                      title="Delete incident"
                      aria-label="Delete incident"
                      disabled={Boolean(updatingId)}
                      onClick={() => onAction("delete", incident)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>

              {expandedId === incident._id && (
                <tr className="expanded-row">
                  <td colSpan={7}>
                    <div className="incident-expanded">
                      <div>
                        <h4>Description</h4>
                        <p>{incident.description}</p>
                      </div>

                      <div>
                        <h4>Last Updated</h4>
                        <p>{formatDate(incident.updatedAt)}</p>
                      </div>

                      {incident.status === "Resolved" && (
                        <>
                          <div>
                            <h4>Resolution Notes</h4>

                            <p>{incident.resolutionNotes}</p>
                          </div>

                          <div>
                            <h4>Resolved At</h4>

                            <p>{formatDate(incident.resolvedAt)}</p>
                          </div>
                        </>
                      )}

                      <div className="incident-history">
                        <h4>Status History</h4>

                        <div className="history-items">
                          {incident.history?.map((history, index) => (
                            <div
                              className="history-item"
                              key={`${history.changedAt}-${index}`}
                            >
                              <StatusBadge value={history.status} />

                              <span>{formatDate(history.changedAt)}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default IncidentTable;
