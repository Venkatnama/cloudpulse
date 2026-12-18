import { NavLink } from "react-router-dom";

import {
  Activity,
  LayoutDashboard,
  AlertTriangle,
  BarChart3,
  PanelLeftClose,
  PanelLeftOpen,
  X,
  Layers,
} from "lucide-react";

function Sidebar({ collapsed, setCollapsed, mobileOpen, setMobileOpen }) {
  const navigation = [
    {
      name: "Dashboard",
      path: "/",
      icon: LayoutDashboard,
    },
    {
      name: "Incidents",
      path: "/incidents",
      icon: AlertTriangle,
    },
    {
      name: "Analytics",
      path: "/analytics",
      icon: BarChart3,
    },
  ];

  return (
    <>
      {mobileOpen && (
        <button
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}

      <aside
        className={`sidebar
          ${collapsed ? "collapsed" : ""}
          ${mobileOpen ? "mobile-open" : ""}
        `}
      >
        <div className="sidebar-header">
          <div className="brand">
            <div className="brand-icon">
              <Activity size={25} strokeWidth={2.5} />
            </div>

            <div className="brand-content">
              <h2>
                Cloud<span>Pulse</span>
              </h2>

              <p>Incident Management</p>
            </div>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            <X size={22} />
          </button>
        </div>

        <div className="workspace-section">
          <div className="workspace-icon">
            <Layers size={19} />
          </div>

          <div className="workspace-content">
            <span>Workspace</span>
            <strong>Cloud Operations</strong>
          </div>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-label">MAIN MENU</p>

          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                title={item.name}
                aria-label={item.name}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `nav-item ${isActive ? "active" : ""}`
                }
              >
                <Icon size={21} />

                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-profile">
            <div className="profile-avatar">NS</div>

            <div className="profile-details">
              <strong>Nama Venkata Sai</strong>
              <span>Demo workspace</span>
            </div>
          </div>

          <button
            className="collapse-button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <PanelLeftOpen size={20} />
            ) : (
              <>
                <PanelLeftClose size={20} />
                <span>Collapse sidebar</span>
              </>
            )}
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
