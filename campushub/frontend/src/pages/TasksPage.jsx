import { useCallback, useEffect, useState } from "react";
import { Check, CheckSquare, Edit3, Plus, Search, Trash2, X } from "lucide-react";
import { courseApi, taskApi } from "../api/services";
import { getApiErrorMessage } from "../api/client";
import { useToast } from "../context/ToastContext";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import StatusBadge from "../components/common/StatusBadge";
import ConfirmDialog from "../components/common/ConfirmDialog";
import { formatShortDate, toDateInputValue } from "../utils/formatters";

export default function TasksPage() {
  const { showToast } = useToast();

  const [tasks, setTasks] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filterMode, setFilterMode] = useState("active");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [search, setSearch] = useState("");

  const [newTask, setNewTask] = useState({
    title: "",
    course: "",
    priority: "medium",
    dueDate: "",
    notes: "",
  });
  const [creating, setCreating] = useState(false);

  const [editingTask, setEditingTask] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const buildParams = useCallback(() => {
    const params = { limit: 100 };
    if (filterMode === "active") params.completed = "false";
    if (filterMode === "completed") params.completed = "true";
    if (priorityFilter) params.priority = priorityFilter;
    if (courseFilter) params.course = courseFilter;
    if (search.trim()) params.search = search.trim();
    return params;
  }, [filterMode, priorityFilter, courseFilter, search]);

  const fetchTasks = useCallback(async () => {
    const result = await taskApi.list(buildParams());
    setTasks(result.tasks);
    setError("");
  }, [buildParams]);

  useEffect(() => {
    courseApi
      .list({ limit: 100 })
      .then((res) => setCourses(res.courses))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    taskApi
      .list(buildParams())
      .then((result) => {
        if (active) {
          setTasks(result.tasks);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, "Failed to load tasks."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [buildParams]);

  const handleCreateTask = async (event) => {
    event.preventDefault();
    if (!newTask.title.trim()) return;

    setCreating(true);
    try {
      await taskApi.create({
        title: newTask.title.trim(),
        notes: newTask.notes.trim(),
        course: newTask.course || undefined,
        priority: newTask.priority,
        dueDate: newTask.dueDate ? new Date(`${newTask.dueDate}T18:00:00`).toISOString() : undefined,
      });
      setNewTask({ title: "", course: "", priority: "medium", dueDate: "", notes: "" });
      showToast("Task added", "success");
      await fetchTasks();
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    } finally {
      setCreating(false);
    }
  };

  const handleToggle = async (taskId) => {
    try {
      await taskApi.toggle(taskId);
      await fetchTasks();
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    }
  };

  const handleSaveEdit = async (event) => {
    event.preventDefault();
    if (!editingTask?.title?.trim()) return;

    setSavingEdit(true);
    try {
      await taskApi.update(editingTask._id, {
        title: editingTask.title.trim(),
        notes: editingTask.notes?.trim() || "",
        course: editingTask.course || undefined,
        priority: editingTask.priority,
        dueDate: editingTask.dueDate
          ? new Date(`${editingTask.dueDate}T18:00:00`).toISOString()
          : undefined,
      });
      setEditingTask(null);
      showToast("Task updated", "success");
      await fetchTasks();
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await taskApi.remove(deleteTarget._id);
      setDeleteTarget(null);
      showToast("Task removed", "success");
      await fetchTasks();
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Study Task Planner</h1>
          <p className="page-subtitle">
            Break assignments and exam revision into actionable study steps.
          </p>
        </div>
      </div>

      {/* Quick Inline Task Composer */}
      <section className="surface-panel" style={{ padding: "18px 20px", marginBottom: "20px" }}>
        <form onSubmit={handleCreateTask} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px" }}>
            <input
              type="text"
              className="input"
              style={{ flex: "2 1 260px" }}
              placeholder="What do you need to study or finish next?"
              value={newTask.title}
              onChange={(e) => setNewTask((p) => ({ ...p, title: e.target.value }))}
              required
            />
            <select
              className="select"
              style={{ flex: "1 1 150px" }}
              value={newTask.course}
              onChange={(e) => setNewTask((p) => ({ ...p, course: e.target.value }))}
              aria-label="Task course"
            >
              <option value="">General (No course)</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.code}
                </option>
              ))}
            </select>
            <select
              className="select"
              style={{ flex: "0 1 130px" }}
              value={newTask.priority}
              onChange={(e) => setNewTask((p) => ({ ...p, priority: e.target.value }))}
              aria-label="Task priority"
            >
              <option value="high">High Priority</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
            <input
              type="date"
              className="input font-mono"
              style={{ flex: "0 1 160px" }}
              value={newTask.dueDate}
              onChange={(e) => setNewTask((p) => ({ ...p, dueDate: e.target.value }))}
              aria-label="Task due date"
            />
            <button type="submit" className="btn btn-primary" disabled={creating}>
              <Plus size={16} /> {creating ? "Adding..." : "Add Task"}
            </button>
          </div>
          <input
            type="text"
            className="input"
            placeholder="Optional notes (chapter, lab room, reference page)..."
            value={newTask.notes}
            onChange={(e) => setNewTask((p) => ({ ...p, notes: e.target.value }))}
          />
        </form>
      </section>

      <div className="toolbar">
        <div className="tab-strip">
          {[
            { id: "active", label: "Active" },
            { id: "completed", label: "Completed" },
            { id: "all", label: "All Tasks" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`tab-btn ${filterMode === tab.id ? "active" : ""}`}
              onClick={() => setFilterMode(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="toolbar-controls">
          <div className="search-input-wrap">
            <Search size={15} />
            <input
              type="search"
              className="input"
              placeholder="Search tasks..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="select"
            style={{ width: "auto" }}
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
          >
            <option value="">All Courses</option>
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.code}
              </option>
            ))}
          </select>
          <select
            className="select"
            style={{ width: "auto" }}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </div>
      </div>

      <section className="surface-panel">
        {loading ? (
          <LoadingState label="Loading study tasks..." />
        ) : error ? (
          <div style={{ padding: "24px" }}>
            <div className="form-error" style={{ marginBottom: "12px" }}>{error}</div>
            <button type="button" className="btn btn-secondary" onClick={fetchTasks}>
              Retry
            </button>
          </div>
        ) : tasks.length === 0 ? (
          <EmptyState
            icon={<CheckSquare size={20} />}
            title="No tasks in this view"
            description="Add a study task above or switch filters to review completed tasks."
          />
        ) : (
          <div style={{ padding: "6px 20px" }}>
            {tasks.map((task) => (
              <div
                key={task._id}
                style={{
                  display: "flex",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: "14px",
                  padding: "14px 0",
                  borderBottom: "1px solid var(--border-hairline)",
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: "12px", minWidth: 0, flex: 1 }}>
                  <button
                    type="button"
                    onClick={() => handleToggle(task._id)}
                    aria-label={task.completed ? "Mark incomplete" : "Mark complete"}
                    style={{
                      width: "22px",
                      height: "22px",
                      borderRadius: "5px",
                      border: task.completed
                        ? "1px solid var(--accent-primary)"
                        : "1px solid var(--border-strong)",
                      background: task.completed ? "var(--accent-primary)" : "var(--bg-surface)",
                      color: "#ffffff",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                      marginTop: "2px",
                    }}
                  >
                    {task.completed && <Check size={14} />}
                  </button>

                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        textDecoration: task.completed ? "line-through" : "none",
                        color: task.completed ? "var(--ink-muted)" : "var(--ink-primary)",
                      }}
                    >
                      {task.title}
                    </div>
                    {task.notes && (
                      <p className="small-caption" style={{ marginTop: "3px" }}>
                        {task.notes}
                      </p>
                    )}
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "6px", alignItems: "center" }}>
                      <StatusBadge status={task.priority} />
                      {task.course && (
                        <span
                          className="font-mono"
                          style={{ fontSize: "12px", fontWeight: 600, color: task.course.colorTag }}
                        >
                          {task.course.code}
                        </span>
                      )}
                      {task.dueDate && (
                        <span className="font-mono small-caption">
                          Due {formatShortDate(task.dueDate)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div style={{ display: "flex", gap: "4px" }}>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    aria-label={`Edit ${task.title}`}
                    onClick={() =>
                      setEditingTask({
                        ...task,
                        course: task.course?._id || "",
                        dueDate: toDateInputValue(task.dueDate),
                      })
                    }
                  >
                    <Edit3 size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    aria-label={`Delete ${task.title}`}
                    onClick={() => setDeleteTarget(task)}
                    style={{ color: "var(--accent-danger)" }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {editingTask && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
              <h2 className="font-serif" style={{ fontSize: "21px" }}>Edit Task</h2>
              <button type="button" className="btn-ghost" onClick={() => setEditingTask(null)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div className="form-group">
                <label htmlFor="edit-task-title">Task Title</label>
                <input
                  id="edit-task-title"
                  className="input"
                  value={editingTask.title}
                  onChange={(e) => setEditingTask((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="edit-task-course">Course</label>
                  <select
                    id="edit-task-course"
                    className="select"
                    value={editingTask.course}
                    onChange={(e) => setEditingTask((p) => ({ ...p, course: e.target.value }))}
                  >
                    <option value="">General</option>
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.code}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="edit-task-priority">Priority</label>
                  <select
                    id="edit-task-priority"
                    className="select"
                    value={editingTask.priority}
                    onChange={(e) => setEditingTask((p) => ({ ...p, priority: e.target.value }))}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="edit-task-due">Due Date</label>
                <input
                  id="edit-task-due"
                  type="date"
                  className="input font-mono"
                  value={editingTask.dueDate}
                  onChange={(e) => setEditingTask((p) => ({ ...p, dueDate: e.target.value }))}
                />
              </div>
              <div className="form-group">
                <label htmlFor="edit-task-notes">Notes</label>
                <textarea
                  id="edit-task-notes"
                  className="textarea"
                  value={editingTask.notes || ""}
                  onChange={(e) => setEditingTask((p) => ({ ...p, notes: e.target.value }))}
                />
              </div>
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditingTask(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingEdit}>
                  {savingEdit ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Task?"
        message={`Remove "${deleteTarget?.title}" from your study planner?`}
        confirmLabel="Delete Task"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
