import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  BookOpen,
  CalendarClock,
  CheckSquare,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import BrandMark from "../common/BrandMark";
import { getInitials } from "../../utils/formatters";

const ROUTE_TITLES = [
  { prefix: "/dashboard", title: "Today & Weekly Agenda" },
  { prefix: "/courses", title: "Courses & Syllabi" },
  { prefix: "/assignments", title: "Assignments & Submissions" },
  { prefix: "/tasks", title: "Study Task Planner" },
  { prefix: "/resources", title: "Notes & Study Library" },
  { prefix: "/profile", title: "Academic Profile" },
  { prefix: "/admin", title: "Academic Administration" },
];

export default function AppShell() {
  const { user, isAdmin, logout } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const currentHeading =
    ROUTE_TITLES.find((item) => location.pathname.startsWith(item.prefix))?.title ||
    "CampusHub";

  const todayLabel = new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date());

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const closeDrawer = () => setDrawerOpen(false);

  return (
    <div className="app-layout">
      <div
        className={`sidebar-backdrop ${drawerOpen ? "open" : ""}`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      <aside className={`sidebar ${drawerOpen ? "open" : ""}`} aria-label="Main navigation">
        <div>
          <div className="sidebar-brand">
            <NavLink to="/dashboard" onClick={closeDrawer}>
              <BrandMark
                subtitle={`Semester ${user?.semester || 3} · ${user?.department?.split(" ")[0] || "Academic"}`}
              />
            </NavLink>
            <button
              type="button"
              className="btn-ghost mobile-menu-btn"
              onClick={closeDrawer}
              aria-label="Close navigation menu"
            >
              <X size={18} />
            </button>
          </div>

          <div className="nav-section-label">Workspace</div>
          <nav className="nav-list">
            <NavLink
              to="/dashboard"
              onClick={closeDrawer}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <LayoutDashboard size={17} />
              <span>Today</span>
            </NavLink>
            <NavLink
              to="/courses"
              onClick={closeDrawer}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <BookOpen size={17} />
              <span>Courses</span>
            </NavLink>
            <NavLink
              to="/assignments"
              onClick={closeDrawer}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <CalendarClock size={17} />
              <span>Assignments</span>
            </NavLink>
            <NavLink
              to="/tasks"
              onClick={closeDrawer}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <CheckSquare size={17} />
              <span>Tasks</span>
            </NavLink>
            <NavLink
              to="/resources"
              onClick={closeDrawer}
              className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
            >
              <FileText size={17} />
              <span>Study Notes</span>
            </NavLink>
          </nav>

          {isAdmin && (
            <>
              <div className="nav-section-label">Administration</div>
              <nav className="nav-list">
                <NavLink
                  to="/admin"
                  onClick={closeDrawer}
                  className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
                >
                  <ShieldCheck size={17} />
                  <span>Admin Console</span>
                </NavLink>
              </nav>
            </>
          )}
        </div>

        <div className="sidebar-footer">
          <NavLink to="/profile" onClick={closeDrawer} className="user-pill">
            <div className="avatar-circle">{getInitials(user?.name)}</div>
            <div className="user-meta">
              <strong>{user?.name}</strong>
              <span>{user?.rollNumber || user?.role}</span>
            </div>
          </NavLink>

          <div style={{ display: "flex", gap: "6px" }}>
            <NavLink
              to="/profile"
              onClick={closeDrawer}
              className="btn btn-secondary btn-sm"
              style={{ flex: 1 }}
            >
              <User size={14} /> Profile
            </NavLink>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={handleLogout}
              title="Sign out"
            >
              <LogOut size={14} /> Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="main-column">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={18} />
            </button>
            <span style={{ fontWeight: 600, fontSize: "14px", color: "var(--ink-primary)" }}>
              {currentHeading}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <span className="font-mono small-caption">{todayLabel}</span>
          </div>
        </header>

        <main className="page-content page-enter">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
