import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

import { Activity } from "lucide-react";

function TrendTooltip({ active, payload }) {
  if (!active || !payload?.length) {
    return null;
  }

  const item = payload[0].payload;

  return (
    <div className="chart-tooltip">
      <p>{item.fullDate}</p>

      <strong>
        {item.count} incident{item.count !== 1 ? "s" : ""}
      </strong>
    </div>
  );
}

function IncidentTrend({ data = [] }) {
  const chartData = data.map((item) => {
    const date = new Date(`${item.date}T00:00:00`);

    return {
      ...item,

      day: date.toLocaleDateString("en-IN", {
        weekday: "short",
      }),

      fullDate: date.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
    };
  });

  const total = chartData.reduce((sum, item) => sum + item.count, 0);

  return (
    <section className="card chart-card">
      <div className="chart-header">
        <div>
          <h3 className="chart-title">Incident Trends</h3>

          <p className="chart-description">
            New incidents over the last 7 days
          </p>
        </div>

        <div className="chart-header-icon">
          <Activity size={20} />
        </div>
      </div>

      <div className="trend-summary">
        <strong>{total}</strong>

        <span>Incidents this week</span>
      </div>

      <div className="trend-chart-container">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{
              top: 15,
              right: 15,
              left: -15,
              bottom: 0,
            }}
          >
            <defs>
              <linearGradient id="incidentGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366F1" stopOpacity={0.45} />

                <stop offset="95%" stopColor="#6366F1" stopOpacity={0.02} />
              </linearGradient>
            </defs>

            <CartesianGrid
              stroke="#26334A"
              strokeDasharray="4 4"
              vertical={false}
            />

            <XAxis
              dataKey="day"
              axisLine={false}
              tickLine={false}
              tick={{
                fill: "#94A3B8",
                fontSize: 12,
              }}
              dy={8}
            />

            <YAxis
              allowDecimals={false}
              axisLine={false}
              tickLine={false}
              domain={[0, (max) => Math.max(2, max)]}
              tick={{
                fill: "#94A3B8",
                fontSize: 12,
              }}
            />

            <Tooltip
              content={<TrendTooltip />}
              cursor={{
                stroke: "#6366F1",
                strokeDasharray: "5 5",
              }}
            />

            <Area
              type="monotone"
              dataKey="count"
              stroke="#818CF8"
              strokeWidth={3}
              fill="url(#incidentGradient)"
              dot={{
                r: 4,
                fill: "#818CF8",
                stroke: "#111B2E",
                strokeWidth: 2,
              }}
              activeDot={{
                r: 7,
                fill: "#818CF8",
                stroke: "#C7D2FE",
                strokeWidth: 2,
              }}
              animationDuration={900}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

export default IncidentTrend;
