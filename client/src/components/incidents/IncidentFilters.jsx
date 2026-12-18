import { Search, SlidersHorizontal, RotateCcw } from "lucide-react";

function IncidentFilters({
  search,
  setSearch,
  severity,
  setSeverity,
  status,
  setStatus,
  resetFilters,
}) {
  return (
    <div className="incident-filters">
      <div className="incident-search">
        <Search size={19} />

        <input
          type="search"
          placeholder="Search incidents, services or assignees..."
          value={search}
          maxLength={100}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search incidents"
        />
      </div>

      <div className="filter-controls">
        <div className="filter-icon">
          <SlidersHorizontal size={18} />
        </div>

        <select
          value={severity}
          onChange={(event) => setSeverity(event.target.value)}
          aria-label="Filter by severity"
        >
          <option value="">All Severities</option>
          <option value="Critical">Critical</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <select
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          <option value="Open">Open</option>
          <option value="Investigating">Investigating</option>
          <option value="Resolved">Resolved</option>
        </select>

        <button
          className="btn btn-secondary reset-filter"
          onClick={resetFilters}
          title="Reset filters"
          aria-label="Reset filters"
        >
          <RotateCcw size={17} />
          Reset
        </button>
      </div>
    </div>
  );
}

export default IncidentFilters;
