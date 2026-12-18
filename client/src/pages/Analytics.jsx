import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  LineChart,
  Line,
  Legend,
} from "recharts";

import {
  Download,
  RefreshCw,
  BarChart3,
  Activity,
  CheckCircle2,
  Timer,
  AlertTriangle,
  Server,
  TrendingUp,
  ChartPie,
  ShieldAlert,
  Clock3,
} from "lucide-react";

import toast from "react-hot-toast";

import StatCard from "../components/dashboard/StatCard";

import useAnalytics from "../hooks/useAnalytics";

import "../styles/analytics.css";

const severityColors = {
  Critical: "#F87171",
  High: "#FB923C",
  Medium: "#FBBF24",
  Low: "#38BDF8",
};

// Custom chart tooltip
function AnalyticsTooltip({ active, payload, label }) {
  if (!active || !payload?.length) {
    return null;
  }

  return (
    <div className="analytics-tooltip">
      {label && <p>{label}</p>}

      {payload.map((item, index) => (
        <div key={`${item.name}-${index}`} className="tooltip-row">
          <span
            className="tooltip-dot"
            style={{
              backgroundColor: item.payload?.fill || item.color || "#818CF8",
            }}
          />

          <span>{item.name}</span>

          <strong>{item.value}</strong>
        </div>
      ))}
    </div>
  );
}

// Download numerical analytics as CSV
function exportAnalyticsCSV(analytics) {
  const overview = analytics.overview;

  const rows = [
    ["Metric", "Value"],

    ["Total Incidents", overview.totalIncidents],

    ["Open Incidents", overview.openIncidents],

    ["Investigating Incidents", overview.investigatingIncidents],

    ["Resolved Incidents", overview.resolvedIncidents],

    ["Active Critical Incidents", overview.activeCriticalIncidents],

    ["Resolution Rate (%)", overview.resolutionRate],

    ["MTTR (Minutes)", overview.mttrMinutes ?? "N/A"],

    [],

    ["Severity", "Incident Count"],

    ...analytics.severityDistribution.map((item) => [item.name, item.count]),

    [],

    ["Date", "Incidents Created"],

    ...analytics.dailyTrends.map((item) => [item.date, item.count]),
  ];

  const csvContent = rows
    .map((row) =>
      row
        .map((value) => {
          const text = String(value ?? "");

          const safeText = /^[\s]*[=+\-@\t\r]/.test(text) ? `'${text}` : text;

          return `"${safeText.replace(/"/g, '""')}"`;
        })
        .join(","),
    )
    .join("\r\n");

  const blob = new Blob(["\uFEFF", csvContent], {
    type: "text/csv;charset=utf-8;",
  });

  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");

  const date = new Date().toISOString().slice(0, 10);

  link.href = url;

  link.download = `CloudPulse-Analytics-${date}.csv`;

  document.body.appendChild(link);

  link.click();

  link.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);

  toast.success("Analytics report exported");
}

function Analytics() {
  const { analytics, loading, refreshing, error, refresh } = useAnalytics();

  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton dashboard-title-loader" />

        <div className="analytics-kpis">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="skeleton stat-loader" />
          ))}
        </div>
      </div>
    );
  }

  if (!analytics) {
    return (
      <div className="page-container">
        <div className="dashboard-error">
          <AlertTriangle size={40} />

          <h2>Unable to load analytics</h2>

          <p>{error || "Analytics unavailable"}</p>

          <button
            className="btn btn-primary"
            onClick={refresh}
            disabled={refreshing}
          >
            <RefreshCw size={17} />
            Try Again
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
    resolutionRate,
    mttrMinutes,
    activeCriticalIncidents,
  } = analytics.overview;

  const activeIncidents = openIncidents + investigatingIncidents;

  const serviceData = analytics.serviceDistribution ?? [];

  const severityData = (analytics.severityDistribution ?? []).map((item) => ({
    ...item,
    fill: severityColors[item.name] || "#818CF8",
  }));

  const statusData = [
    {
      name: "Open",
      value: openIncidents,
      fill: "#F87171",
    },
    {
      name: "Investigating",
      value: investigatingIncidents,
      fill: "#FBBF24",
    },
    {
      name: "Resolved",
      value: resolvedIncidents,
      fill: "#34D399",
    },
  ];

  const visibleStatusData = statusData.filter((item) => item.value > 0);

  const trendData = (analytics.dailyTrends ?? []).map((item) => ({
    ...item,

    day: new Date(`${item.date}T00:00:00`).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    }),
  }));

  const totalWeeklyIncidents = trendData.reduce(
    (sum, item) => sum + item.count,
    0,
  );

  const dailyAverage = trendData.length
    ? (totalWeeklyIncidents / trendData.length).toFixed(1)
    : "0.0";

  const lastUpdated = new Date(analytics.generatedAt).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Kolkata",
  });

  const stats = [
    {
      title: "Total Incidents",
      value: totalIncidents,
      subtitle: "All recorded incidents",
      icon: BarChart3,
      color: "#818CF8",
    },

    {
      title: "Active Incidents",
      value: activeIncidents,
      subtitle: `${activeCriticalIncidents} critical incidents`,
      icon: Activity,
      color: "#F87171",

      progress: totalIncidents ? (activeIncidents / totalIncidents) * 100 : 0,
    },

    {
      title: "Resolution Rate",
      value: resolutionRate,
      unit: "%",
      subtitle: `${resolvedIncidents} incidents resolved`,
      icon: CheckCircle2,
      color: "#34D399",
      progress: resolutionRate,
    },

    {
      title: "Average Resolution Time",
      value: mttrMinutes ?? "—",
      unit: mttrMinutes != null ? "min" : "",
      subtitle: "Currently resolved incidents",
      icon: Timer,
      color: "#22D3EE",
    },
  ];

  return (
    <div className="page-container fade-in">
      {/* Page header */}

      <div className="page-header">
        <div>
          <h1>Analytics</h1>

          <p className="page-description">
            Explore incident trends, service activity and resolution
            performance.
          </p>
        </div>

        <div className="analytics-actions">
          <button
            className="btn btn-secondary"
            onClick={refresh}
            disabled={refreshing}
          >
            <RefreshCw size={17} className={refreshing ? "spin" : ""} />
            Refresh
          </button>

          <button
            className="btn btn-primary"
            onClick={() => exportAnalyticsCSV(analytics)}
          >
            <Download size={17} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Data information */}

      <div className="analytics-info-bar">
        <div className="analytics-info">
          <Clock3 size={15} />
          Updated {lastUpdated} IST
        </div>

        <span className="demo-indicator">Demo workspace</span>
      </div>

      {error && (
        <div className="refresh-error" role="alert">
          <AlertTriangle size={18} />
          {error}. Showing previously loaded data.
        </div>
      )}

      {/* KPI cards */}

      <div className="analytics-kpis">
        {stats.map((stat) => (
          <StatCard key={stat.title} {...stat} />
        ))}
      </div>

      {/* Service analysis and status distribution */}

      <div className="analytics-main-grid">
        {/* Service comparison */}

        <section className="card analytics-panel">
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Incidents by Service</h3>

              <p className="chart-description">
                Active and resolved incidents by service
              </p>
            </div>

            <div className="chart-header-icon">
              <Server size={20} />
            </div>
          </div>

          {serviceData.length > 0 ? (
            <div
              className="service-chart-area"
              style={{
                height: Math.max(360, serviceData.length * 42),
              }}
            >
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={serviceData}
                  layout="vertical"
                  margin={{
                    top: 5,
                    right: 20,
                    left: 10,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid
                    stroke="#26334A"
                    strokeDasharray="4 4"
                    horizontal={false}
                  />

                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                    tick={{
                      fill: "#94A3B8",
                      fontSize: 11,
                    }}
                  />

                  <YAxis
                    type="category"
                    dataKey="name"
                    width={135}
                    tickLine={false}
                    axisLine={false}
                    interval={0}
                    tick={{
                      fill: "#A3B2C7",
                      fontSize: 11,
                    }}
                  />

                  <Tooltip
                    content={<AnalyticsTooltip />}
                    cursor={{
                      fill: "rgba(99,102,241,0.06)",
                    }}
                  />

                  <Legend />

                  <Bar
                    dataKey="resolved"
                    name="Resolved"
                    stackId="service"
                    fill="#34D399"
                    barSize={17}
                    animationDuration={800}
                  />

                  <Bar
                    dataKey="active"
                    name="Active"
                    stackId="service"
                    fill="#818CF8"
                    barSize={17}
                    radius={[0, 5, 5, 0]}
                    animationDuration={800}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="dashboard-empty">No service data available</div>
          )}
        </section>

        {/* Status distribution */}

        <section className="card analytics-panel">
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Status Distribution</h3>

              <p className="chart-description">
                Current incident lifecycle breakdown
              </p>
            </div>

            <div className="chart-header-icon severity-icon">
              <ChartPie size={20} />
            </div>
          </div>

          <div className="analytics-donut">
            {totalIncidents > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={visibleStatusData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="67%"
                    outerRadius="90%"
                    paddingAngle={visibleStatusData.length > 1 ? 4 : 0}
                    stroke="none"
                    animationDuration={900}
                  />

                  <Tooltip content={<AnalyticsTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="empty-donut" />
            )}

            <div className="donut-center">
              <strong>{totalIncidents}</strong>

              <span>Total Incidents</span>
            </div>
          </div>

          <div className="analytics-status-list">
            {statusData.map((item) => (
              <div className="analytics-status-row" key={item.name}>
                <div className="analytics-status-name">
                  <span
                    className="legend-dot"
                    style={{
                      background: item.fill,
                    }}
                  />

                  {item.name}
                </div>

                <div className="analytics-status-value">
                  <strong>{item.value}</strong>

                  <span>
                    {totalIncidents
                      ? ((item.value / totalIncidents) * 100).toFixed(1)
                      : 0}
                    %
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Severity and daily trends */}

      <div className="analytics-secondary-grid">
        <section className="card analytics-panel">
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Severity Analysis</h3>

              <p className="chart-description">Incident volume by priority</p>
            </div>

            <div className="chart-header-icon analytics-danger">
              <ShieldAlert size={21} />
            </div>
          </div>

          <div className="analytics-chart-area">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={severityData}
                margin={{
                  top: 20,
                  right: 15,
                  left: -20,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#26334A"
                  strokeDasharray="4 4"
                />

                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#94A3B8",
                    fontSize: 12,
                  }}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#94A3B8",
                    fontSize: 12,
                  }}
                />

                <Tooltip
                  content={<AnalyticsTooltip />}
                  cursor={{
                    fill: "rgba(99,102,241,0.06)",
                  }}
                />

                <Bar
                  dataKey="count"
                  name="Incidents"
                  radius={[7, 7, 0, 0]}
                  maxBarSize={65}
                  animationDuration={900}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* Weekly trend */}

        <section className="card analytics-panel">
          <div className="chart-header">
            <div>
              <h3 className="chart-title">Incident Volume</h3>

              <p className="chart-description">
                Daily incident creation over 7 days
              </p>
            </div>

            <div className="chart-header-icon">
              <TrendingUp size={21} />
            </div>
          </div>

          <div className="analytics-trend-info">
            <strong>{totalWeeklyIncidents}</strong>

            <span>Total • {dailyAverage} per day</span>
          </div>

          <div className="analytics-line-area">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={trendData}
                margin={{
                  top: 15,
                  right: 20,
                  left: -18,
                  bottom: 5,
                }}
              >
                <CartesianGrid
                  vertical={false}
                  stroke="#26334A"
                  strokeDasharray="4 4"
                />

                <XAxis
                  dataKey="day"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#94A3B8",
                    fontSize: 11,
                  }}
                />

                <YAxis
                  allowDecimals={false}
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fill: "#94A3B8",
                    fontSize: 12,
                  }}
                />

                <Tooltip content={<AnalyticsTooltip />} />

                <Line
                  type="monotone"
                  dataKey="count"
                  name="Incidents"
                  stroke="#22D3EE"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill: "#22D3EE",
                    strokeWidth: 2,
                    stroke: "#111B2E",
                  }}
                  activeDot={{
                    r: 7,
                  }}
                  animationDuration={900}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* Service performance table */}

      <section className="card performance-card">
        <div className="performance-header">
          <div>
            <h3 className="chart-title">Service Resolution Performance</h3>

            <p className="chart-description">
              Compare incident resolution across services
            </p>
          </div>

          <div className="chart-header-icon">
            <BarChart3 size={21} />
          </div>
        </div>

        <div className="table-container">
          <table className="performance-table">
            <thead>
              <tr>
                <th>Service</th>
                <th>Total</th>
                <th>Active</th>
                <th>Resolved</th>
                <th>Resolution Rate</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {serviceData.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <div className="dashboard-empty">
                      No service records available
                    </div>
                  </td>
                </tr>
              )}

              {serviceData.map((service) => {
                const rate = service.count
                  ? ((service.resolved / service.count) * 100).toFixed(1)
                  : "0.0";

                return (
                  <tr key={service.name}>
                    <td>
                      <div className="performance-service">
                        <Server size={17} />

                        <strong>{service.name}</strong>
                      </div>
                    </td>

                    <td>{service.count}</td>

                    <td>
                      <span className="text-warning">{service.active}</span>
                    </td>

                    <td>
                      <span className="text-success">{service.resolved}</span>
                    </td>

                    <td>
                      <div className="performance-rate">
                        <div
                          className="performance-progress"
                          role="progressbar"
                          aria-label={`${service.name} resolution rate`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={Number(rate)}
                        >
                          <div
                            style={{
                              width: `${rate}%`,
                              background:
                                Number(rate) === 100 ? "#34D399" : "#818CF8",
                            }}
                          />
                        </div>

                        <span>{rate}%</span>
                      </div>
                    </td>

                    <td>
                      <span
                        className={
                          service.active === 0
                            ? "badge badge-resolved"
                            : "badge badge-investigating"
                        }
                      >
                        {service.active === 0
                          ? "All resolved"
                          : "Needs attention"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export default Analytics;
