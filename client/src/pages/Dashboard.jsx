import {
  Layers,
  AlertCircle,
  Search,
  CheckCircle2,
  TrendingUp,
  Timer,
  RefreshCw,
  AlertTriangle,
  Clock3,
  Database,
} from "lucide-react";

import StatCard from "../components/dashboard/StatCard";
import IncidentTrend from "../components/dashboard/IncidentTrend";
import SeverityChart from "../components/dashboard/SeverityChart";
import ServiceOverview from "../components/dashboard/ServiceOverview";
import RecentActivity from "../components/dashboard/RecentActivity";

import useAnalytics from "../hooks/useAnalytics";

function Dashboard() {
  const { analytics, loading, refreshing, error, refresh } = useAnalytics();

  // Loading state
  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton dashboard-title-loader" />

        <div className="stats-grid">
          {Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="skeleton stat-loader" />
          ))}
        </div>
      </div>
    );
  }

  // Error state
  if (!analytics) {
    return (
      <div className="page-container">
        <div className="dashboard-error">
          <AlertTriangle size={36} />

          <h2>Unable to load dashboard</h2>

          <p>{error || "No analytics available"}</p>

          <button
            className="btn btn-primary"
            onClick={refresh}
            disabled={refreshing}
          >
            <RefreshCw size={17} className={refreshing ? "spin" : ""} />

            {refreshing ? "Retrying..." : "Try Again"}
          </button>
        </div>
      </div>
    );
  }

  const {
    totalIncidents,
    openIncidents,
    investigatingIncidents,
    resolvedIncidents,
    activeCriticalIncidents,
    resolutionRate,
    mttrMinutes,
  } = analytics.overview;

  const percentage = (count) =>
    totalIncidents > 0 ? (count / totalIncidents) * 100 : 0;

  const stats = [
    {
      title: "Total Incidents",
      value: totalIncidents,
      subtitle: "All recorded incidents",
      icon: Layers,
      color: "#818CF8",
    },

    {
      title: "Open Incidents",
      value: openIncidents,
      subtitle: "Awaiting investigation",
      icon: AlertCircle,
      color: "#F87171",
      progress: percentage(openIncidents),
    },

    {
      title: "Investigating",
      value: investigatingIncidents,
      subtitle: "Currently in progress",
      icon: Search,
      color: "#FBBF24",
      progress: percentage(investigatingIncidents),
    },

    {
      title: "Resolved",
      value: resolvedIncidents,
      subtitle: "Successfully resolved",
      icon: CheckCircle2,
      color: "#34D399",
      progress: percentage(resolvedIncidents),
    },

    {
      title: "Resolution Rate",
      value: resolutionRate,
      unit: "%",
      subtitle: "Of all incidents",
      icon: TrendingUp,
      color: "#60A5FA",
      progress: resolutionRate,
    },

    {
      title: "MTTR",
      value: mttrMinutes ?? "—",
      unit: mttrMinutes != null ? "min" : "",
      subtitle: "Mean time to resolution",
      icon: Timer,
      color: "#22D3EE",
    },
  ];

  const lastUpdated = new Date(analytics.generatedAt).toLocaleTimeString(
    "en-IN",
    {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZone: "Asia/Kolkata",
    },
  );

  return (
    <div className="page-container fade-in">
      {/* Dashboard header */}

      <div className="page-header">
        <div>
          <h1>Dashboard</h1>

          <p className="page-description">
            Monitor incidents, service activity and resolution performance.
          </p>
        </div>

        <div className="dashboard-actions">
          <div className="demo-indicator">
            <Database size={15} />
            Demo workspace
          </div>

          <button
            className="btn btn-secondary"
            onClick={refresh}
            disabled={refreshing}
          >
            <RefreshCw size={17} className={refreshing ? "spin" : ""} />

            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </div>

      {/* Refresh error */}

      {error && (
        <div className="refresh-error" role="alert">
          <AlertTriangle size={18} />

          <span>{error}. Showing previously loaded data.</span>
        </div>
      )}

      {/* Operational status */}

      <div className="operation-bar">
        <div
          className={`operation-status ${
            activeCriticalIncidents > 0 ? "critical-status" : "normal-status"
          }`}
        >
          <span className="operation-dot" />

          {activeCriticalIncidents > 0
            ? `${activeCriticalIncidents} active critical ${
                activeCriticalIncidents === 1 ? "incident" : "incidents"
              }`
            : "No active critical incidents"}
        </div>

        <div className="last-updated">
          <Clock3 size={15} />

          <span>Last updated {lastUpdated}</span>
        </div>
      </div>

      {/* KPI cards */}

      <div className="stats-grid">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Interactive charts */}

      <div className="dashboard-charts">
        <IncidentTrend data={analytics.dailyTrends ?? []} />

        <SeverityChart data={analytics.severityDistribution ?? []} />
      </div>

      {/* Service overview and recent activity */}

      <div className="dashboard-bottom-grid">
        <ServiceOverview data={analytics.serviceDistribution ?? []} />

        <RecentActivity data={analytics.recentActivity ?? []} />
      </div>
    </div>
  );
}

export default Dashboard;
