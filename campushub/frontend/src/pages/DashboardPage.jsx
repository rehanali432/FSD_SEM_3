import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookOpen,
  CalendarClock,
  Check,
  FileText,
  Pin,
  Plus,
} from "lucide-react";
import { dashboardApi, taskApi } from "../api/services";
import { getApiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import StatusBadge from "../components/common/StatusBadge";
import { formatDeadlineCountdown, formatShortDate } from "../utils/formatters";

function getGreetingPrefix() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getGreetingName(fullName = "") {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2 && /^(dr|prof|mr|ms|mrs)\.?$/i.test(parts[0])) {
    return `${parts[0]} ${parts[1]}`;
  }
  return parts[0] || "Student";
}

function AgendaSection({ title, items, emptyNote }) {
  if (!items || items.length === 0) {
    return emptyNote ? (
      <div className="agenda-group">
        <div className="agenda-group-label">{title}</div>
        <p className="small-caption">{emptyNote}</p>
      </div>
    ) : null;
  }

  return (
    <div className="agenda-group">
      <div className="agenda-group-label">{title}</div>
      {items.map((item) => (
        <div className="agenda-item" key={item._id}>
          <div className="agenda-item-main">
            <Link to={`/assignments?focus=${item._id}`} className="agenda-item-title">
              {item.title}
            </Link>
            <div className="agenda-item-meta">
              {item.course && (
                <span className="font-mono" style={{ color: item.course.colorTag, fontWeight: 600 }}>
                  {item.course.code}
                </span>
              )}
              <span>{formatShortDate(item.dueDate)}</span>
              <StatusBadge status={item.computedStatus} label={formatDeadlineCountdown(item.dueDate)} />
            </div>
          </div>
          <Link to={`/assignments?focus=${item._id}`} className="btn btn-secondary btn-sm">
            Open <ArrowRight size={13} />
          </Link>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quickTaskTitle, setQuickTaskTitle] = useState("");
  const [addingTask, setAddingTask] = useState(false);

  const loadDashboard = useCallback(async () => {
    try {
      const result = await dashboardApi.getSummary();
      setData(result);
      setError("");
    } catch (err) {
      setError(getApiErrorMessage(err, "Failed to load dashboard summary."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    dashboardApi
      .getSummary()
      .then((result) => {
        if (active) {
          setData(result);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, "Failed to load dashboard summary."));
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const handleQuickAddTask = async (event) => {
    event.preventDefault();
    if (!quickTaskTitle.trim()) return;

    setAddingTask(true);
    try {
      await taskApi.create({ title: quickTaskTitle.trim(), priority: "medium" });
      setQuickTaskTitle("");
      showToast("Task added to your study list", "success");
      await loadDashboard();
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    } finally {
      setAddingTask(false);
    }
  };

  const handleToggleTask = async (taskId) => {
    try {
      await taskApi.toggle(taskId);
      await loadDashboard();
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    }
  };

  if (loading) {
    return <LoadingState label="Preparing your academic desk..." />;
  }

  if (error) {
    return (
      <div className="surface-panel" style={{ padding: "24px" }}>
        <div className="form-error" style={{ marginBottom: "12px" }}>
          {error}
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadDashboard}>
          Retry
        </button>
      </div>
    );
  }

  const { summary, agenda, courses, tasks, resources } = data;
  const hasAgendaItems =
    agenda.overdue.length > 0 || agenda.dueSoon.length > 0 || agenda.upcoming.length > 0;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">
            {getGreetingPrefix()}, {getGreetingName(user?.name)}
          </h1>
          <p className="page-subtitle">
            <span className="font-mono">{summary.pendingAssignmentsCount}</span> pending assignments
            {" · "}
            <span className="font-mono">{summary.dueThisWeekCount}</span> due within 7 days
            {" · "}
            <span className="font-mono">{summary.openTasksCount}</span> open tasks
            {summary.overdueCount > 0 && (
              <>
                {" · "}
                <span style={{ color: "var(--accent-danger)", fontWeight: 600 }}>
                  {summary.overdueCount} overdue
                </span>
              </>
            )}
          </p>
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <Link to="/assignments" className="btn btn-secondary">
            <CalendarClock size={16} /> View Assignments
          </Link>
          <Link to="/courses" className="btn btn-primary">
            <BookOpen size={16} /> Manage Courses
          </Link>
        </div>
      </div>

      <div className="dashboard-grid">
        {/* Left Main Column: Chronological Deadlines & Enrolled Courses Ledger */}
        <div className="dashboard-stack">
          <section className="surface-panel">
            <div className="panel-header">
              <h2 className="panel-title">Academic Deadlines Agenda</h2>
              <Link to="/assignments" className="small-caption" style={{ color: "var(--accent-primary)", fontWeight: 600 }}>
                All assignments →
              </Link>
            </div>

            {!hasAgendaItems ? (
              <EmptyState
                icon={<CalendarClock size={20} />}
                title="All caught up on deadlines"
                description="You have no unsubmitted assignments right now. Add a course assignment or review graded work."
                action={
                  <Link to="/assignments" className="btn btn-secondary btn-sm">
                    Open Assignments
                  </Link>
                }
              />
            ) : (
              <>
                <AgendaSection title="Needs Attention (Overdue)" items={agenda.overdue} />
                <AgendaSection title="Due Within 48 Hours" items={agenda.dueSoon} />
                <AgendaSection
                  title="Upcoming Deadlines"
                  items={agenda.upcoming}
                  emptyNote="Nothing else scheduled beyond the urgent window."
                />
              </>
            )}
          </section>

          <section className="surface-panel">
            <div className="panel-header">
              <h2 className="panel-title">Semester Courses Ledger</h2>
              <Link to="/courses" className="small-caption" style={{ color: "var(--accent-primary)", fontWeight: 600 }}>
                Manage courses →
              </Link>
            </div>

            {courses.length === 0 ? (
              <EmptyState
                icon={<BookOpen size={20} />}
                title="No courses added yet"
                description="Add your current semester subjects to organize assignments and notes."
                action={
                  <Link to="/courses" className="btn btn-primary btn-sm">
                    Add First Course
                  </Link>
                }
              />
            ) : (
              <div className="table-scroll">
                <table className="ledger-table">
                  <thead>
                    <tr>
                      <th>Course</th>
                      <th>Instructor</th>
                      <th>Pending</th>
                      <th>Next Deadline</th>
                    </tr>
                  </thead>
                  <tbody>
                    {courses.map((course) => (
                      <tr key={course._id}>
                        <td>
                          <Link to={`/courses/${course._id}`} style={{ display: "flex", alignItems: "center" }}>
                            <span
                              className="course-stripe"
                              style={{ backgroundColor: course.colorTag || "#14534D" }}
                            />
                            <div>
                              <span className="font-mono" style={{ fontSize: "12.5px", fontWeight: 600, display: "block" }}>
                                {course.code}
                              </span>
                              <span style={{ fontWeight: 600 }}>{course.title}</span>
                            </div>
                          </Link>
                        </td>
                        <td className="muted-text">{course.instructor}</td>
                        <td>
                          <span className="font-mono">{course.pendingCount}</span>
                        </td>
                        <td className="font-mono muted-text">
                          {course.nextDeadline ? formatShortDate(course.nextDeadline) : "None"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        {/* Right Side Column: Quick Task Scratchpad + Study Notes */}
        <div className="dashboard-stack">
          <section className="surface-panel">
            <div className="panel-header">
              <h2 className="panel-title">Quick Study Tasks</h2>
              <Link to="/tasks" className="small-caption" style={{ color: "var(--accent-primary)", fontWeight: 600 }}>
                Planner →
              </Link>
            </div>

            <div style={{ padding: "14px 18px" }}>
              <form onSubmit={handleQuickAddTask} style={{ display: "flex", gap: "8px", marginBottom: "14px" }}>
                <input
                  type="text"
                  className="input"
                  placeholder="Add a quick study task..."
                  value={quickTaskTitle}
                  onChange={(e) => setQuickTaskTitle(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm" disabled={addingTask}>
                  <Plus size={15} />
                </button>
              </form>

              {tasks.length === 0 ? (
                <p className="small-caption">No open tasks. Add one above when you have a revision item.</p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {tasks.map((task) => (
                    <div
                      key={task._id}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: "10px",
                        padding: "8px 0",
                        borderTop: "1px dashed var(--border-hairline)",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleTask(task._id)}
                        aria-label={`Mark "${task.title}" complete`}
                        style={{
                          width: "20px",
                          height: "20px",
                          borderRadius: "4px",
                          border: "1px solid var(--border-strong)",
                          background: "var(--bg-surface)",
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          flexShrink: 0,
                          marginTop: "2px",
                        }}
                      >
                        <Check size={12} color="transparent" />
                      </button>
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ fontSize: "13.5px", fontWeight: 500 }}>{task.title}</div>
                        <div style={{ display: "flex", gap: "8px", marginTop: "3px", alignItems: "center" }}>
                          <StatusBadge status={task.priority} />
                          {task.course && (
                            <span className="font-mono small-caption">{task.course.code}</span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>

          <section className="surface-panel">
            <div className="panel-header">
              <h2 className="panel-title">Pinned & Recent Notes</h2>
              <Link to="/resources" className="small-caption" style={{ color: "var(--accent-primary)", fontWeight: 600 }}>
                Library →
              </Link>
            </div>

            <div style={{ padding: "12px 18px" }}>
              {resources.length === 0 ? (
                <EmptyState
                  icon={<FileText size={18} />}
                  title="No saved notes yet"
                  description="Capture revision summaries or reference links in Study Notes."
                />
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {resources.map((res) => (
                    <Link
                      key={res._id}
                      to={`/resources?id=${res._id}`}
                      style={{
                        display: "block",
                        padding: "10px 12px",
                        borderRadius: "var(--radius-sm)",
                        background: "var(--bg-subtle)",
                        border: "1px solid var(--border-hairline)",
                      }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px" }}>
                        <strong style={{ fontSize: "13.5px" }}>{res.title}</strong>
                        {res.isPinned && <Pin size={13} color="var(--accent-primary)" />}
                      </div>
                      <div style={{ display: "flex", gap: "8px", marginTop: "6px", alignItems: "center" }}>
                        <StatusBadge status={res.type} />
                        {res.course && (
                          <span className="font-mono small-caption">{res.course.code}</span>
                        )}
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
