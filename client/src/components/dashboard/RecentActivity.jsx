import {
  Activity,
  AlertCircle,
  Search,
  CheckCircle2,
  Clock3,
} from "lucide-react";

const statusConfig = {
  Open: {
    icon: AlertCircle,
    color: "#F87171",
    label: "Opened",
  },

  Investigating: {
    icon: Search,
    color: "#FBBF24",
    label: "Investigation started",
  },

  Resolved: {
    icon: CheckCircle2,
    color: "#34D399",
    label: "Resolved",
  },
};

function getRelativeTime(timestamp) {
  const date = new Date(timestamp);

  const seconds = Math.max(0, Math.floor((Date.now() - date.getTime()) / 1000));

  if (seconds < 60) {
    return "Just now";
  }

  const minutes = Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes} min ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hr ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `${days} day${days > 1 ? "s" : ""} ago`;
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

function RecentActivity({ data = [] }) {
  return (
    <section className="card activity-card">
      <div className="chart-header">
        <div>
          <h3 className="chart-title">Recent Activity</h3>

          <p className="chart-description">Latest incident status changes</p>
        </div>

        <div className="chart-header-icon activity-icon">
          <Activity size={21} />
        </div>
      </div>

      {data.length === 0 ? (
        <div className="dashboard-empty">No recent activity available</div>
      ) : (
        <div className="activity-list">
          {data.map((item, index) => {
            const config = statusConfig[item.status] || statusConfig.Open;

            const Icon = config.icon;

            return (
              <div
                className="activity-item"
                key={`${item.incidentId}-${item.changedAt}-${index}`}
              >
                <div className="timeline-column">
                  <div
                    className="timeline-icon"
                    style={{
                      color: config.color,
                      backgroundColor: `${config.color}18`,
                    }}
                  >
                    <Icon size={17} />
                  </div>

                  {index !== data.length - 1 && (
                    <div className="timeline-line" />
                  )}
                </div>

                <div className="activity-content">
                  <div className="activity-top">
                    <span className="activity-id">{item.incidentId}</span>

                    <time
                      className="activity-time"
                      dateTime={item.changedAt}
                      title={new Date(item.changedAt).toLocaleString("en-IN")}
                    >
                      <Clock3 size={12} />

                      {getRelativeTime(item.changedAt)}
                    </time>
                  </div>

                  <h4 className="activity-title">{item.title}</h4>

                  <div className="activity-bottom">
                    <span
                      style={{
                        color: config.color,
                      }}
                    >
                      {config.label}
                    </span>

                    <span className="activity-separator">•</span>

                    <span className="activity-service">{item.service}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default RecentActivity;
