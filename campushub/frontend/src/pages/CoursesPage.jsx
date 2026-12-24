import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Edit3, Plus, Search, Trash2 } from "lucide-react";
import { courseApi } from "../api/services";
import { getApiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import PaginationBar from "../components/common/PaginationBar";
import ConfirmDialog from "../components/common/ConfirmDialog";
import CourseFormModal from "../components/courses/CourseFormModal";

export default function CoursesPage() {
  const { user, isAdmin } = useAuth();
  const { showToast } = useToast();

  const [courses, setCourses] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [semester, setSemester] = useState("");
  const [scope, setScope] = useState("all");
  const [sort, setSort] = useState("code");
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCourses = useCallback(async () => {
    const params = { scope, sort, page, limit: 10 };
    if (search.trim()) params.search = search.trim();
    if (semester) params.semester = semester;

    const result = await courseApi.list(params);
    setCourses(result.courses);
    setPagination(result.pagination);
    setError("");
  }, [scope, sort, page, search, semester]);

  useEffect(() => {
    let active = true;
    const params = { scope, sort, page, limit: 10 };
    if (search.trim()) params.search = search.trim();
    if (semester) params.semester = semester;

    courseApi
      .list(params)
      .then((result) => {
        if (active) {
          setCourses(result.courses);
          setPagination(result.pagination);
          setError("");
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, "Failed to load courses."));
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
  }, [scope, sort, page, search, semester]);

  const canManage = (course) => {
    const ownerId = course.createdBy?._id || course.createdBy;
    return isAdmin || ownerId === user?._id;
  };

  const handleSaveCourse = async (payload) => {
    if (editingCourse) {
      await courseApi.update(editingCourse._id, payload);
      showToast("Course updated successfully", "success");
    } else {
      await courseApi.create(payload);
      showToast("Course created successfully", "success");
    }
    setModalOpen(false);
    setEditingCourse(null);
    await fetchCourses();
  };

  const handleDeleteCourse = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await courseApi.remove(deleteTarget._id);
      showToast(`Deleted ${deleteTarget.code}`, "success");
      setDeleteTarget(null);
      await fetchCourses();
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
          <h1 className="page-title">Courses &amp; Syllabi</h1>
          <p className="page-subtitle">
            Manage personal subjects and browse shared semester catalog courses.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditingCourse(null);
            setModalOpen(true);
          }}
        >
          <Plus size={16} /> Add Course
        </button>
      </div>

      <div className="toolbar">
        <div className="tab-strip" role="tablist">
          {[
            { id: "all", label: "All Visible" },
            { id: "mine", label: "My Courses" },
            { id: "catalog", label: "Campus Catalog" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`tab-btn ${scope === tab.id ? "active" : ""}`}
              onClick={() => {
                setScope(tab.id);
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
              placeholder="Search code, title, faculty..."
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
            value={semester}
            onChange={(e) => {
              setSemester(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by semester"
          >
            <option value="">All Semesters</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
              <option key={sem} value={sem}>
                Semester {sem}
              </option>
            ))}
          </select>

          <select
            className="select"
            style={{ width: "auto" }}
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              setPage(1);
            }}
            aria-label="Sort courses"
          >
            <option value="code">Code (A–Z)</option>
            <option value="title">Title (A–Z)</option>
            <option value="-credits">Credits (High–Low)</option>
            <option value="-createdAt">Newest Added</option>
          </select>
        </div>
      </div>

      <section className="surface-panel">
        {loading ? (
          <LoadingState label="Loading courses..." />
        ) : error ? (
          <div style={{ padding: "24px" }}>
            <div className="form-error" style={{ marginBottom: "12px" }}>{error}</div>
            <button type="button" className="btn btn-secondary" onClick={fetchCourses}>
              Retry
            </button>
          </div>
        ) : courses.length === 0 ? (
          <EmptyState
            icon={<BookOpen size={20} />}
            title="No matching courses"
            description="Adjust your search or filters, or add a course for your current semester."
            action={
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => {
                  setEditingCourse(null);
                  setModalOpen(true);
                }}
              >
                <Plus size={14} /> Add Course
              </button>
            }
          />
        ) : (
          <>
            <div className="table-scroll">
              <table className="ledger-table">
                <thead>
                  <tr>
                    <th>Course</th>
                    <th>Instructor</th>
                    <th>Semester</th>
                    <th>Credits</th>
                    <th>Assignments</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {courses.map((course) => (
                    <tr key={course._id}>
                      <td>
                        <Link
                          to={`/courses/${course._id}`}
                          style={{ display: "flex", alignItems: "flex-start" }}
                        >
                          <span
                            className="course-stripe"
                            style={{ backgroundColor: course.colorTag || "#14534D", marginTop: "3px" }}
                          />
                          <div>
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                              <span className="font-mono" style={{ fontSize: "12.5px", fontWeight: 600 }}>
                                {course.code}
                              </span>
                              <span className={`badge ${course.isSharedCatalog ? "badge-teal" : "badge-neutral"}`}>
                                {course.isSharedCatalog ? "Catalog" : "Personal"}
                              </span>
                            </div>
                            <strong style={{ display: "block", marginTop: "2px" }}>{course.title}</strong>
                            {course.syllabusSummary && (
                              <span className="small-caption" style={{ display: "block", maxWidth: "46ch" }}>
                                {course.syllabusSummary.slice(0, 95)}
                                {course.syllabusSummary.length > 95 ? "..." : ""}
                              </span>
                            )}
                          </div>
                        </Link>
                      </td>
                      <td>{course.instructor}</td>
                      <td className="font-mono">Sem {course.semester}</td>
                      <td className="font-mono">{course.credits}</td>
                      <td className="font-mono">{course.assignmentCount || 0}</td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <Link to={`/courses/${course._id}`} className="btn btn-secondary btn-sm">
                          Open
                        </Link>
                        {canManage(course) && (
                          <>
                            {" "}
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              aria-label={`Edit ${course.code}`}
                              onClick={() => {
                                setEditingCourse(course);
                                setModalOpen(true);
                              }}
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              aria-label={`Delete ${course.code}`}
                              onClick={() => setDeleteTarget(course)}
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

      {modalOpen && (
        <CourseFormModal
          initialCourse={editingCourse}
          onSave={handleSaveCourse}
          onClose={() => {
            setModalOpen(false);
            setEditingCourse(null);
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.code}?`}
        message="Deleting this course also removes its linked assignments and submissions. Study notes and tasks will remain unlinked."
        confirmLabel="Delete Course"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteCourse}
      />
    </div>
  );
}
