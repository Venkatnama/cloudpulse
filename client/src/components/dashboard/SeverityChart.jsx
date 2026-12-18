import { PieChart, Pie, Tooltip, ResponsiveContainer } from "recharts";

import { ChartPie } from "lucide-react";

const severityColors = {
  Critical: "#F87171",
  High: "#FB923C",
  Medium: "#FBBF24",
  Low: "#38BDF8",
};

function SeverityTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null;
  }

  const item = payload[0].payload;

  return (
    <div className="chart-tooltip">
      <p style={{ color: item.fill }}>{item.name}</p>

      <strong>
        {item.count} incident{item.count !== 1 ? "s" : ""}
      </strong>
    </div>
  );
}

function SeverityChart({ data = [] }) {
  const total = data.reduce((sum, item) => sum + item.count, 0);

  const chartData = data.map((item) => ({
    ...item,
    fill: severityColors[item.name] || "#64748B",
  }));

  const visibleData = chartData.filter((item) => item.count > 0);

  return (
    <section className="card chart-card">
      <div className="chart-header">
        <div>
          <h3 className="chart-title">Severity Distribution</h3>

          <p className="chart-description">All incidents grouped by severity</p>
        </div>

        <div className="chart-header-icon severity-icon">
          <ChartPie size={20} />
        </div>
      </div>

      <div className="donut-container">
        {total > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={visibleData}
                dataKey="count"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius="67%"
                outerRadius="90%"
                paddingAngle={visibleData.length > 1 ? 4 : 0}
                stroke="none"
                animationDuration={900}
              />

              <Tooltip content={<SeverityTooltip />} />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="empty-donut" />
        )}

        <div className="donut-center">
          <strong>{total}</strong>
          <span>Total Incidents</span>
        </div>
      </div>

      <div className="severity-legend">
        {chartData.map((item) => {
          const percentage =
            total > 0 ? ((item.count / total) * 100).toFixed(1) : 0;

          return (
            <div className="severity-legend-item" key={item.name}>
              <div className="legend-name">
                <span
                  className="legend-dot"
                  style={{
                    backgroundColor: item.fill,
                  }}
                />

                <span>{item.name}</span>
              </div>

              <div className="legend-value">
                <strong>{item.count}</strong>

                <span>{percentage}%</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export default SeverityChart;
