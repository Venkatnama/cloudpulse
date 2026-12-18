function StatusBadge({ value }) {
  const badgeClasses = {
    Critical: "badge-critical",
    High: "badge-high",
    Medium: "badge-medium",
    Low: "badge-low",
    Open: "badge-open",
    Investigating: "badge-investigating",
    Resolved: "badge-resolved",
  };

  return (
    <span className={`badge ${badgeClasses[value] || ""}`}>
      <span className="badge-dot" />
      {value}
    </span>
  );
}

export default StatusBadge;
