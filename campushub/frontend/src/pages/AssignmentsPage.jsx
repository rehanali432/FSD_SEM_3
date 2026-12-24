import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarClock, Edit3, Plus, Search, Trash2 } from "lucide-react";
import { assignmentApi, courseApi } from "../api/services";
import { getApiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import StatusBadge from "../components/common/StatusBadge";
import PaginationBar from "../components/common/PaginationBar";
import ConfirmDialog from "../components/common/ConfirmDialog";
import AssignmentFormModal from "../components/assignments/AssignmentFormModal";
import AssignmentDrawer from "../components/assignments/AssignmentDrawer";
import { formatDeadlineCountdown, formatShortDate } from "../utils/formatters";

const STATUS_TABS = [
  { id: "", label: "All" },
  { id: "pending", label: "Pending" },
  { id: "due_soon", label: "Due Soon" },
  { id: "overdue", label: "Overdue" },
  { id: "submitted", label: "Submitted" },
  { id: "graded", label: "Graded" },
];

export default function AssignmentsPage() {
  const { user, isAdmin } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [assignments, setAssignments] = useState([]);
  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [status, setStatus] = useState("");
  const [courseFilter, setCourseFilter] = useState(searchParams.get("course") || "");
  const [priority, setPriority] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("dueDate");
  const [page, setPage] = useState(1);

  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchAssignments = useCallback(async () => {
    const params = { sort, page, limit: 12 };
    if (status) params.status = status;
    if (courseFilter) params.course = courseFilter;
    if (priority) params.priority = priority;
    if (search.trim()) params.search = search.trim();

    const data = await assignmentApi.list(params);
    setAssignments(data.assignments);
    setPagination(data.pagination);
    setError("");
    return data.assignments;
  }, [sort, page, status, courseFilter, priority, search]);

  useEffect(() => {
    courseApi
      .list({ limit: 100 })
      .then((res) => setCourses(res.courses))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    const params = { sort, page, limit: 12 };
    if (status) params.status = status;
    if (courseFilter) params.course = courseFilter;
    if (priority) params.priority = priority;
    if (search.trim()) params.search = search.trim();

    assignmentApi
      .list(params)
      .then((data) => {
        if (active) {
          setAssignments(data.assignments);
          setPagination(data.pagination);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, "Failed to load assignments."));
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
  }, [sort, page, status, courseFilter, priority, search]);

  // Open slide-over drawer automatically when navigated with ?focus=<assignmentId>
  const focusId = searchParams.get("focus");
  useEffect(() => {
    if (!focusId) return;
    let active = true;
    assignmentApi
      .getById(focusId)
      .then((item) => {
        if (active) setSelectedAssignment(item);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [focusId]);

  const canManage = (item) => {
    const ownerId = item.createdBy?._id || item.createdBy;
    return isAdmin || ownerId === user?._id;
  };

  const handleSaveAssignment = async (payload) => {
    if (editingAssignment) {
      await assignmentApi.update(editingAssignment._id, payload);
      showToast("Assignment updated", "success");
    } else {
      await assignmentApi.create(payload);
      showToast("Assignment created", "success");
    }
    setModalOpen(false);
    setEditingAssignment(null);
    await fetchAssignments();
  };

  const handleDeleteAssignment = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await assignmentApi.remove(deleteTarget._id);
      showToast("Assignment deleted", "success");
      if (selectedAssignment?._id === deleteTarget._id) {
        setSelectedAssignment(null);
      }
      setDeleteTarget(null);
      await fetchAssignments();
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleSubmittedRefresh = async () => {
    const updatedList = await fetchAssignments();
    if (selectedAssignment) {
      const refreshed = updatedList.find((item) => item._id === selectedAssignment._id);
      if (refreshed) {
        setSelectedAssignment(refreshed);
      } else {
        const single = await assignmentApi.getById(selectedAssignment._id);
        setSelectedAssignment(single);
      }
    }
  };

  const closeDrawer = () => {
    setSelectedAssignment(null);
    if (searchParams.has("focus")) {
      const next = new URLSearchParams(searchParams);
      next.delete("focus");
      setSearchParams(next, { replace: true });
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Assignments &amp; Submissions</h1>
          <p className="page-subtitle">
            Filter deadlines, inspect requirements, and submit work in place.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditingAssignment(null);
            setModalOpen(true);
          }}
        >
          <Plus size={16} /> New Assignment
        </button>
      </div>

      <div className="toolbar">
        <div className="tab-strip" role="tablist">
          {STATUS_TABS.map((tab) => (
            <button
              key={tab.id || "all"}
              type="button"
              className={`tab-btn ${status === tab.id ? "active" : ""}`}
              onClick={() => {
                setStatus(tab.id);
                setPage(1);
              }}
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
              placeholder="Search assignments..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <select
            className="select"
            style={{ width: "auto" }}
            value={courseFilter}
            onChange={(e) => {
              setCourseFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by course"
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
            value={priority}
            onChange={(e) => {
              setPriority(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by priority"
          >
            <option value="">All Priorities</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium Priority</option>
            <option value="low">Low Priority</option>
          </select>

          <select
            className="select"
            style={{ width: "auto" }}
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            aria-label="Sort assignments"
          >
            <option value="dueDate">Due Soonest</option>
            <option value="-dueDate">Due Latest</option>
            <option value="-maxMarks">Marks (High–Low)</option>
            <option value="-createdAt">Newest Created</option>
          </select>
        </div>
      </div>

      <section className="surface-panel">
        {loading ? (
          <LoadingState label="Loading assignment ledger..." />
        ) : error ? (
          <div style={{ padding: "24px" }}>
            <div className="form-error" style={{ marginBottom: "12px" }}>{error}</div>
            <button type="button" className="btn btn-secondary" onClick={fetchAssignments}>
              Retry
            </button>
          </div>
        ) : assignments.length === 0 ? (
          <EmptyState
            icon={<CalendarClock size={20} />}
            title="No assignments match these filters"
            description="Clear filters or create a new assignment for one of your enrolled courses."
            action={
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setEditingAssignment(null);
                  setModalOpen(true);
                }}
              >
                <Plus size={14} /> New Assignment
              </button>
            }
          />
        ) : (
          <>
            <div className="table-scroll">
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>Assignment</th>
                    <th>Course</th>
                    <th>Deadline</th>
                    <th>Priority</th>
                    <th>Marks / Grade</th>
                    <th>Status</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((item) => (
                    <tr
                      key={item._id}
                      className="clickable-row"
                      onClick={() => setSelectedAssignment(item)}
                    >
                      <td>
                        <strong>{item.title}</strong>
                      </td>
                      <td>
                        {item.course ? (
                          <span
                            className="font-mono"
                            style={{ fontWeight: 600, color: item.course.colorTag }}
                          >
                            {item.course.code}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td className="font-mono">
                        {formatShortDate(item.dueDate)}
                        <span className="small-caption" style={{ display: "block" }}>
                          {formatDeadlineCountdown(item.dueDate)}
                        </span>
                      </td>
                      <td>
                        <StatusBadge status={item.priority} />
                      </td>
                      <td className="font-mono">
                        {item.mySubmission?.status === "graded"
                          ? `${item.mySubmission.score}/${item.maxMarks}`
                          : `${item.maxMarks} pts`}
                      </td>
                      <td>
                        <StatusBadge status={item.computedStatus} />
                      </td>
                      <td
                        style={{ textAlign: "right", whiteSpace: "nowrap" }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedAssignment(item)}
                        >
                          {item.mySubmission ? "View" : "Submit"}
                        </button>
                        {canManage(item) && (
                          <>
                            {" "}
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              aria-label={`Edit ${item.title}`}
                              onClick={() => {
                                setEditingAssignment(item);
                                setModalOpen(true);
                              }}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              aria-label={`Delete ${item.title}`}
                              onClick={() => setDeleteTarget(item)}
                              style={{ color: "var(--accent-danger)" }}
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <PaginationBar pagination={pagination} onPageChange={setPage} />
          </>
        )}
      </section>

      {selectedAssignment && (
        <AssignmentDrawer
          key={selectedAssignment._id}
          assignment={selectedAssignment}
          onClose={closeDrawer}
          onSubmitted={handleSubmittedRefresh}
        />
      )}

      {modalOpen && (
        <AssignmentFormModal
          courses={courses}
          initialAssignment={editingAssignment}
          onSave={handleSaveAssignment}
          onClose={() => {
            setModalOpen(false);
            setEditingAssignment(null);
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Assignment?"
        message={`This will permanently delete "${deleteTarget?.title}" and any associated submissions.`}
        confirmLabel="Delete Assignment"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteAssignment}
      />
    </div>
  );
}
