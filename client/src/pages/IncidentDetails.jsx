import { useEffect, useState, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Search,
  User,
  Server,
  CalendarDays,
  FileText,
  History,
  RefreshCw,
  Timer,
  Activity,
} from "lucide-react";

import axios from "axios";

function IncidentDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchIncident = useCallback(
    async (signal) => {
      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/incidents/${id}`,
          { signal },
        );

        setIncident(response.data.data);
      } catch (err) {
        if (axios.isCancel(err)) return;

        setError(
          err.response?.data?.message || "Unable to retrieve incident details.",
        );
      } finally {
        if (!signal?.aborted) {
          setLoading(false);
        }
      }
    },
    [id],
  );

  useEffect(() => {
    const controller = new AbortController();

    fetchIncident(controller.signal);

    return () => controller.abort();
  }, [fetchIncident]);

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const getResolutionTime = () => {
    if (!incident?.resolvedAt) return "Pending";

    const created = new Date(incident.createdAt);
    const resolved = new Date(incident.resolvedAt);

    const minutes = (resolved - created) / 60000;

    if (minutes < 60) {
      return `${minutes.toFixed(2)} min`;
    }

    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.floor(minutes % 60);

    return `${hours}h ${remainingMinutes}m`;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Open":
        return "#F87171";

      case "Investigating":
        return "#FBBF24";

      case "Resolved":
        return "#34D399";

      default:
        return "#94A3B8";
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "Critical":
        return "#F87171";

      case "High":
        return "#FB923C";

      case "Medium":
        return "#FBBF24";

      case "Low":
        return "#38BDF8";

      default:
        return "#94A3B8";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Open":
        return <AlertTriangle size={18} />;

      case "Investigating":
        return <Search size={18} />;

      case "Resolved":
        return <CheckCircle2 size={18} />;

      default:
        return <Activity size={18} />;
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton dashboard-title-loader" />

        <div className="stats-grid">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="skeleton stat-loader" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="page-container">
        <div className="dashboard-error">
          <AlertTriangle size={36} color="#F87171" />

          <h2>Unable to load incident</h2>

          <p>{error || "Incident not found."}</p>

          <button className="btn btn-primary" onClick={() => fetchIncident()}>
            <RefreshCw size={17} />
            Try Again
          </button>

          <button
            className="btn btn-secondary"
            onClick={() => navigate("/incidents")}
          >
            <ArrowLeft size={17} />
            Back to Incidents
          </button>
        </div>
      </div>
    );
  }

  const details = [
    {
      label: "Affected Service",
      value: incident.service,
      icon: Server,
      color: "#818CF8",
    },
    {
      label: "Assigned To",
      value: incident.assignedTo || "Unassigned",
      icon: User,
      color: "#22D3EE",
    },
    {
      label: "Created At",
      value: formatDate(incident.createdAt),
      icon: CalendarDays,
      color: "#60A5FA",
    },
    {
      label: "Last Updated",
      value: formatDate(incident.updatedAt),
      icon: Clock3,
      color: "#FBBF24",
    },
    {
      label: "Resolved At",
      value: incident.resolvedAt ? formatDate(incident.resolvedAt) : "Pending",
      icon: CheckCircle2,
      color: "#34D399",
    },
    {
      label: "Resolution Time",
      value: getResolutionTime(),
      icon: Timer,
      color: "#C084FC",
    },
  ];

  return (
    <div className="page-container fade-in">
      {/* Page Header */}

      <div className="page-header">
        <div>
          <h1>Incident Details</h1>

          <p className="page-description">
            View incident information and resolution history.
          </p>
        </div>

        <button
          className="btn btn-secondary"
          onClick={() => navigate("/incidents")}
        >
          <ArrowLeft size={17} />
          Back to Incidents
        </button>
      </div>

      {/* Incident Overview */}

      <section style={styles.card}>
        <div style={styles.header}>
          <div>
            <span style={styles.incidentId}>{incident.incidentId}</span>

            <h2 style={styles.title}>{incident.title}</h2>
          </div>

          <div style={styles.badgeContainer}>
            <span
              style={{
                ...styles.badge,
                color: getSeverityColor(incident.severity),
                backgroundColor: `${getSeverityColor(incident.severity)}15`,
                border: `1px solid ${getSeverityColor(incident.severity)}35`,
              }}
            >
              <AlertTriangle size={15} />
              {incident.severity}
            </span>

            <span
              style={{
                ...styles.badge,
                color: getStatusColor(incident.status),
                backgroundColor: `${getStatusColor(incident.status)}15`,
                border: `1px solid ${getStatusColor(incident.status)}35`,
              }}
            >
              {getStatusIcon(incident.status)}
              {incident.status}
            </span>
          </div>
        </div>

        {/* Description */}

        <div style={styles.descriptionSection}>
          <h3 style={styles.sectionTitle}>
            <FileText size={19} color="#818CF8" />
            Description
          </h3>

          <p style={styles.description}>{incident.description}</p>
        </div>

        {/* Incident Information */}

        <div style={styles.detailsGrid}>
          {details.map(({ label, value, icon: Icon, color }) => (
            <div key={label} style={styles.detailItem}>
              <div
                style={{
                  ...styles.iconBox,
                  color,
                  backgroundColor: `${color}15`,
                }}
              >
                <Icon size={21} />
              </div>

              <div>
                <p style={styles.label}>{label}</p>

                <p style={styles.value}>{value}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Resolution Notes */}

      <section style={styles.card}>
        <h3 style={styles.sectionTitle}>
          <CheckCircle2 size={21} color="#34D399" />
          Resolution Notes
        </h3>

        {incident.resolutionNotes ? (
          <div style={styles.resolutionBox}>
            <p style={styles.description}>{incident.resolutionNotes}</p>
          </div>
        ) : (
          <p style={styles.emptyText}>No resolution notes available.</p>
        )}
      </section>

      {/* Incident History */}

      <section style={styles.card}>
        <h3 style={styles.sectionTitle}>
          <History size={21} color="#818CF8" />
          Incident Timeline
        </h3>

        <p style={styles.timelineDescription}>
          Complete history of incident status changes.
        </p>

        <div style={styles.timeline}>
          {incident.history?.length > 0 ? (
            incident.history.map((entry, index) => {
              const color = getStatusColor(entry.status);

              return (
                <div
                  key={`${entry.changedAt}-${index}`}
                  style={styles.timelineItem}
                >
                  <div style={styles.timelineLeft}>
                    <div
                      style={{
                        ...styles.timelineIcon,
                        color,
                        backgroundColor: `${color}15`,
                      }}
                    >
                      {getStatusIcon(entry.status)}
                    </div>

                    {index < incident.history.length - 1 && (
                      <div style={styles.timelineLine} />
                    )}
                  </div>

                  <div style={styles.timelineContent}>
                    <h4
                      style={{
                        ...styles.timelineStatus,
                        color,
                      }}
                    >
                      {entry.status === "Open"
                        ? index === 0
                          ? "Incident Opened"
                          : "Incident Reopened"
                        : entry.status === "Investigating"
                          ? "Investigation Started"
                          : entry.status === "Resolved"
                            ? "Incident Resolved"
                            : entry.status}
                    </h4>

                    <div style={styles.timelineDate}>
                      <Clock3 size={14} />

                      {formatDate(entry.changedAt)}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <p style={styles.emptyText}>No incident history available.</p>
          )}
        </div>
      </section>
    </div>
  );
}

const styles = {
  card: {
    background: "#111C2E",
    border: "1px solid #263449",
    borderRadius: "18px",
    padding: "24px",
    marginBottom: "24px",
    overflowWrap: "anywhere",
  },

  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "18px",
  },

  incidentId: {
    color: "#A5B4FC",
    fontSize: "14px",
    fontWeight: 600,
  },

  title: {
    color: "#F1F5F9",
    fontSize: "24px",
    fontWeight: 700,
    marginTop: "10px",
  },

  badgeContainer: {
    display: "flex",
    alignItems: "center",
    flexWrap: "wrap",
    gap: "12px",
  },

  badge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    padding: "9px 15px",
    borderRadius: "50px",
    fontSize: "13px",
    fontWeight: 600,
  },

  descriptionSection: {
    marginTop: "25px",
    paddingTop: "22px",
    borderTop: "1px solid #263449",
  },

  sectionTitle: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    color: "#F1F5F9",
    fontSize: "18px",
    fontWeight: 600,
    marginBottom: "15px",
  },

  description: {
    color: "#CBD5E1",
    fontSize: "15px",
    lineHeight: 1.8,
    whiteSpace: "pre-wrap",
  },

  detailsGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 240px), 1fr))",
    gap: "18px",
    marginTop: "26px",
  },

  detailItem: {
    display: "flex",
    alignItems: "center",
    gap: "15px",
    background: "#0D1626",
    padding: "18px",
    borderRadius: "14px",
    border: "1px solid #233047",
  },

  iconBox: {
    width: "45px",
    height: "45px",
    borderRadius: "12px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    flexShrink: 0,
  },

  label: {
    fontSize: "13px",
    color: "#94A3B8",
    marginBottom: "6px",
  },

  value: {
    color: "#F1F5F9",
    fontSize: "14px",
    fontWeight: 600,
  },

  resolutionBox: {
    padding: "18px",
    background: "rgba(52, 211, 153, 0.06)",
    border: "1px solid rgba(52, 211, 153, 0.18)",
    borderRadius: "12px",
  },

  emptyText: {
    color: "#94A3B8",
    fontSize: "14px",
  },

  timelineDescription: {
    color: "#94A3B8",
    fontSize: "14px",
    marginBottom: "24px",
  },

  timeline: {
    display: "flex",
    flexDirection: "column",
  },

  timelineItem: {
    display: "flex",
    gap: "18px",
    minHeight: "90px",
  },

  timelineLeft: {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
  },

  timelineIcon: {
    width: "42px",
    height: "42px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "50%",
    flexShrink: 0,
  },

  timelineLine: {
    width: "2px",
    flex: 1,
    background: "#334155",
    margin: "6px 0",
  },

  timelineContent: {
    paddingTop: "4px",
    paddingBottom: "22px",
  },

  timelineStatus: {
    fontSize: "15px",
    fontWeight: 600,
    marginBottom: "8px",
  },

  timelineDate: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    color: "#94A3B8",
    fontSize: "13px",
  },
};

export default IncidentDetails;
