import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CalendarClock, Check, CheckSquare, FileText } from "lucide-react";
import { courseApi, taskApi } from "../api/services";
import { getApiErrorMessage } from "../api/client";
import { useToast } from "../context/ToastContext";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import StatusBadge from "../components/common/StatusBadge";
import { formatDeadlineCountdown, formatShortDate } from "../utils/formatters";

export default function CourseDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("assignments");

  const reload = useCallback(async () => {
    const result = await courseApi.getById(id);
    setDetail(result);
    setError("");
  }, [id]);

  useEffect(() => {
    let active = true;
    courseApi
      .getById(id)
      .then((result) => {
        if (active) {
          setDetail(result);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, "Unable to load course workspace."));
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
  }, [id]);

  const handleToggleTask = async (taskId) => {
    try {
      await taskApi.toggle(taskId);
      await reload();
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    }
  };

  if (loading) {
    return <LoadingState label="Opening course workspace..." />;
  }

  if (error || !detail) {
    return (
      <div className="surface-panel" style={{ padding: "24px" }}>
        <div className="form-error" style={{ marginBottom: "14px" }}>
          {error || "Course not found"}
        </div>
        <Link to="/courses" className="btn btn-secondary">
          <ArrowLeft size={15} /> Back to Courses
        </Link>
      </div>
    );
  }

  const { course, assignments, tasks, resources } = detail;

  return (
    <div>
      <div style={{ marginBottom: "14px" }}>
        <Link to="/courses" className="btn btn-ghost btn-sm">
          <ArrowLeft size={15} /> Back to Courses
        </Link>
      </div>

      <section
        className="surface-panel"
        style={{
          padding: "24px",
          borderLeft: `5px solid ${course.colorTag || "#14534D"}`,
          marginBottom: "22px",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
          <div>
            <div style={{ display: "flex", gap: "8px", alignItems: "center", marginBottom: "6px" }}>
              <span className="font-mono" style={{ fontWeight: 700, color: course.colorTag }}>
                {course.code}
              </span>
              <span className="badge badge-neutral">Semester {course.semester}</span>
              <span className="badge badge-neutral">{course.credits} Credits</span>
            </div>
            <h1 className="page-title" style={{ fontSize: "26px" }}>
              {course.title}
            </h1>
            <p className="muted-text" style={{ marginTop: "4px", fontSize: "14px" }}>
              Instructor: <strong>{course.instructor}</strong>
            </p>
          </div>

          <Link to={`/assignments?course=${course._id}`} className="btn btn-primary btn-sm">
            <CalendarClock size={15} /> View Course Assignments
          </Link>
        </div>

        {course.syllabusSummary && (
          <p
            style={{
              marginTop: "16px",
              paddingTop: "14px",
              borderTop: "1px solid var(--border-hairline)",
              color: "var(--ink-secondary)",
              fontSize: "14px",
            }}
          >
            {course.syllabusSummary}
          </p>
        )}
      </section>

      <div className="toolbar">
        <div className="tab-strip">
          <button
            type="button"
            className={`tab-btn ${activeTab === "assignments" ? "active" : ""}`}
            onClick={() => setActiveTab("assignments")}
          >
            Assignments ({assignments.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === "resources" ? "active" : ""}`}
            onClick={() => setActiveTab("resources")}
          >
            Study Notes ({resources.length})
          </button>
          <button
            type="button"
            className={`tab-btn ${activeTab === "tasks" ? "active" : ""}`}
            onClick={() => setActiveTab("tasks")}
          >
            Tasks ({tasks.length})
          </button>
        </div>
      </div>

      <section className="surface-panel">
        {activeTab === "assignments" && (
          assignments.length === 0 ? (
            <EmptyState
              icon={<CalendarClock size={20} />}
              title="No assignments in this course"
              description="Assignments linked to this subject will appear here with due dates and submission status."
              action={
                <Link to="/assignments" className="btn btn-secondary btn-sm">
                  Go to Assignments
                </Link>
              }
            />
          ) : (
            <div className="table-scroll">
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>Assignment</th>
                    <th>Due Date</th>
                    <th>Marks</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((item) => {
                    const status = item.mySubmission
                      ? item.mySubmission.status
                      : new Date(item.dueDate) < new Date()
                      ? "overdue"
                      : "pending";
                    return (
                      <tr key={item._id}>
                        <td>
                          <strong>{item.title}</strong>
                        </td>
                        <td className="font-mono">
                          {formatShortDate(item.dueDate)}
                          <span className="small-caption" style={{ display: "block" }}>
                            {formatDeadlineCountdown(item.dueDate)}
                          </span>
                        </td>
                        <td className="font-mono">
                          {item.mySubmission?.status === "graded"
                            ? `${item.mySubmission.score}/${item.maxMarks}`
                            : `${item.maxMarks} pts`}
                        </td>
                        <td>
                          <StatusBadge status={status} />
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <Link
                            to={`/assignments?focus=${item._id}`}
                            className="btn btn-secondary btn-sm"
                          >
                            Open
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )
        )}

        {activeTab === "resources" && (
          resources.length === 0 ? (
            <EmptyState
              icon={<FileText size={20} />}
              title="No notes saved for this course"
              description="Create lecture notes or reference links tagged to this course in Study Notes."
              action={
                <Link to="/resources" className="btn btn-secondary btn-sm">
                  Open Study Notes
                </Link>
              }
            />
          ) : (
            <div style={{ padding: "18px", display: "flex", flexDirection: "column", gap: "12px" }}>
              {resources.map((res) => (
                <div
                  key={res._id}
                  style={{
                    padding: "14px",
                    border: "1px solid var(--border-hairline)",
                    borderRadius: "var(--radius-sm)",
                    background: "var(--bg-subtle)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: "8px" }}>
                    <strong>{res.title}</strong>
                    <StatusBadge status={res.type} />
                  </div>
                  {res.content && (
                    <p style={{ marginTop: "8px", fontSize: "13.5px", color: "var(--ink-secondary)", whiteSpace: "pre-wrap" }}>
                      {res.content}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )
        )}

        {activeTab === "tasks" && (
          tasks.length === 0 ? (
            <EmptyState
              icon={<CheckSquare size={20} />}
              title="No course tasks yet"
              description="Add study tasks linked to this subject from the Task Planner."
              action={
                <Link to="/tasks" className="btn btn-secondary btn-sm">
                  Open Tasks
                </Link>
              }
            />
          ) : (
            <div style={{ padding: "16px 20px" }}>
              {tasks.map((task) => (
                <div
                  key={task._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "10px 0",
                    borderBottom: "1px dashed var(--border-hairline)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleToggleTask(task._id)}
                    style={{
                      width: "20px",
                      height: "20px",
                      borderRadius: "4px",
                      border: "1px solid var(--border-strong)",
                      background: task.completed ? "var(--accent-primary)" : "var(--bg-surface)",
                      color: "#fff",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    {task.completed && <Check size={12} />}
                  </button>
                  <span
                    style={{
                      flex: 1,
                      textDecoration: task.completed ? "line-through" : "none",
                      color: task.completed ? "var(--ink-muted)" : "var(--ink-primary)",
                    }}
                  >
                    {task.title}
                  </span>
                  <StatusBadge status={task.priority} />
                </div>
              ))}
            </div>
          )
        )}
      </section>
    </div>
  );
}
