import { useState, useEffect } from "react";

import {
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  AlertTriangle,
  ListFilter,
  Plus,
} from "lucide-react";

import toast from "react-hot-toast";

import IncidentTable from "../components/incidents/IncidentTable";

import IncidentFilters from "../components/incidents/IncidentFilters";

import IncidentForm from "../components/incidents/IncidentForm";

import { getIncidents, investigateIncident } from "../services/incidentService";

function Incidents() {
  const [incidents, setIncidents] = useState([]);

  const [search, setSearch] = useState("");
  const [severity, setSeverity] = useState("");
  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [updatingId, setUpdatingId] = useState(null);

  const [refreshKey, setRefreshKey] = useState(0);

  const [modal, setModal] = useState(null);

  const [pagination, setPagination] = useState({
    total: 0,
    totalPages: 0,
    page: 1,
    limit: 10,
  });

  useEffect(() => {
    const controller = new AbortController();

    const fetchIncidents = async () => {
      try {
        setLoading(true);
        setError("");

        const params = {
          page,
          limit,
        };

        if (search.trim()) {
          params.search = search.trim();
        }

        if (severity) {
          params.severity = severity;
        }

        if (status) {
          params.status = status;
        }

        const response = await getIncidents(params, controller.signal);

        if (controller.signal.aborted) {
          return;
        }

        if (page > 1 && page > response.pagination.totalPages) {
          setPage(Math.max(1, response.pagination.totalPages));

          return;
        }

        setIncidents(response.data);
        setPagination(response.pagination);
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message || "Failed to load incidents");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    const timeout = setTimeout(fetchIncidents, search ? 350 : 0);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [search, severity, status, page, limit, refreshKey]);

  const refresh = () => {
    setRefreshKey((previous) => previous + 1);
  };

  const resetFilters = () => {
    setSearch("");
    setSeverity("");
    setStatus("");
    setPage(1);
  };

  const openModal = (mode, incident = null) => {
    setModal({
      mode,
      incident,
    });
  };

  const closeModal = () => {
    setModal(null);
  };

  const handleSuccess = (mode) => {
    if (mode === "create") {
      resetFilters();
    }

    refresh();
  };

  const handleInvestigate = async (id) => {
    try {
      setUpdatingId(id);

      await investigateIncident(id);

      toast.success("Investigation started successfully");

      refresh();
    } catch (err) {
      toast.error(err.message || "Unable to update incident");
    } finally {
      setUpdatingId(null);
    }
  };

  const startRecord =
    pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;

  const endRecord = Math.min(
    pagination.page * pagination.limit,
    pagination.total,
  );

  return (
    <div className="page-container fade-in">
      {/* Page header */}

      <div className="page-header">
        <div>
          <h1>Incident Management</h1>

          <p className="page-description">
            Track, investigate and resolve service incidents.
          </p>
        </div>

        <div className="incident-page-actions">
          <button
            className="btn btn-secondary"
            onClick={refresh}
            disabled={loading}
          >
            <RefreshCw size={17} className={loading ? "spin" : ""} />
            Refresh
          </button>

          <button
            className="btn btn-primary"
            onClick={() => openModal("create")}
          >
            <Plus size={19} />
            New Incident
          </button>
        </div>
      </div>

      {/* Search and filters */}

      <div className="card incident-filter-card">
        <IncidentFilters
          search={search}
          setSearch={(value) => {
            setSearch(value);
            setPage(1);
          }}
          severity={severity}
          setSeverity={(value) => {
            setSeverity(value);
            setPage(1);
          }}
          status={status}
          setStatus={(value) => {
            setStatus(value);
            setPage(1);
          }}
          resetFilters={resetFilters}
        />
      </div>

      {/* Incident table */}

      <div className="card incident-table-card">
        <div className="incident-table-header">
          <div className="incident-list-title">
            <ListFilter size={20} />

            <h3>Incidents</h3>

            <span className="incident-count">{pagination.total}</span>
          </div>

          <div className="page-size">
            <span>Rows per page</span>

            <select
              value={limit}
              aria-label="Rows per page"
              onChange={(event) => {
                setLimit(Number(event.target.value));
                setPage(1);
              }}
            >
              <option value={5}>5</option>
              <option value={10}>10</option>
              <option value={20}>20</option>
              <option value={50}>50</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="incident-loading">
            {Array.from({ length: 5 }, (_, index) => (
              <div key={index} className="skeleton table-loader" />
            ))}
          </div>
        ) : error ? (
          <div className="incident-empty">
            <AlertTriangle size={40} />

            <h3>Unable to load incidents</h3>

            <p>{error}</p>

            <button className="btn btn-primary" onClick={refresh}>
              Try Again
            </button>
          </div>
        ) : (
          <IncidentTable
            incidents={incidents}
            onInvestigate={handleInvestigate}
            updatingId={updatingId}
            onAction={openModal}
          />
        )}

        {/* Pagination */}

        {!error && (
          <div className="incident-pagination">
            <p>
              Showing <strong>{startRecord}</strong> to{" "}
              <strong>{endRecord}</strong> of{" "}
              <strong>{pagination.total}</strong> incidents
            </p>

            <div className="pagination-controls">
              <button
                className="pagination-button"
                disabled={page === 1 || loading}
                onClick={() => setPage((current) => current - 1)}
                aria-label="Previous page"
              >
                <ChevronLeft size={19} />
              </button>

              <span className="pagination-label">
                Page {page} of {Math.max(1, pagination.totalPages)}
              </span>

              <button
                className="pagination-button"
                disabled={page >= pagination.totalPages || loading}
                onClick={() => setPage((current) => current + 1)}
                aria-label="Next page"
              >
                <ChevronRight size={19} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Incident management modal */}

      {modal && (
        <IncidentForm
          mode={modal.mode}
          incident={modal.incident}
          onClose={closeModal}
          onSuccess={handleSuccess}
        />
      )}
    </div>
  );
}

export default Incidents;
