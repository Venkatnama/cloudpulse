function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color,
  unit,
  progress,
}) {
  return (
    <article className="stat-card" style={{ "--stat-color": color }}>
      <div className="stat-card-header">
        <span className="stat-title">{title}</span>

        <div className="stat-icon">
          <Icon size={21} strokeWidth={2} />
        </div>
      </div>

      <div className="stat-value-container">
        <h2 className="stat-value">{value}</h2>

        {unit && <span className="stat-unit">{unit}</span>}
      </div>

      <div className="stat-footer">
        <span className="stat-dot" />

        <span>{subtitle}</span>
      </div>

      {typeof progress === "number" && (
        <div className="stat-progress" aria-hidden="true">
          <div
            className="stat-progress-fill"
            style={{
              width: `${Math.min(Math.max(progress, 0), 100)}%`,
            }}
          />
        </div>
      )}
    </article>
  );
}

export default StatCard;
