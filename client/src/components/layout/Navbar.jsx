import { useLocation } from "react-router-dom";

import { Menu, ChevronRight, CalendarDays } from "lucide-react";

function Navbar({ setMobileOpen }) {
  const location = useLocation();

  const pageTitles = {
    "/": "Dashboard",
    "/incidents": "Incidents",
    "/analytics": "Analytics",
  };

  const currentPage = pageTitles[location.pathname] || "Incident Details";

  const currentDate = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          className="mobile-menu"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
        >
          <Menu size={24} />
        </button>

        <div className="breadcrumbs">
          <span>Workspace</span>

          <ChevronRight size={16} />

          <strong>{currentPage}</strong>
        </div>
      </div>

      <div className="navbar-right">
        <div className="navbar-date">
          <CalendarDays size={17} />
          <span>{currentDate}</span>
        </div>

        <div className="navbar-divider" />

        <div className="navbar-avatar">NS</div>
      </div>
    </header>
  );
}

export default Navbar;
