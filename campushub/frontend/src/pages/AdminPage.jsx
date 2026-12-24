import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, ClipboardCheck, ExternalLink, Search, ShieldCheck, Users, X } from "lucide-react";
import { adminApi } from "../api/services";
import { getApiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import StatusBadge from "../components/common/StatusBadge";
import PaginationBar from "../components/common/PaginationBar";
import { formatShortDate } from "../utils/formatters";

export default function AdminPage() {
  const { user: currentUser } = useAuth();
  const { showToast } = useToast();

  const [tab, setTab] = useState("submissions");
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  const [submissions, setSubmissions] = useState([]);
  const [subPagination, setSubPagination] = useState(null);
  const [subStatus, setSubStatus] = useState("pending_grade");
  const [subSearch, setSubSearch] = useState("");
  const [subPage, setSubPage] = useState(1);

  const [users, setUsers] = useState([]);
  const [userPagination, setUserPagination] = useState(null);
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState("");
  const [userPage, setUserPage] = useState(1);

  const [gradingItem, setGradingItem] = useState(null);
  const [score, setScore] = useState("");
  const [feedback, setFeedback] = useState("");
  const [savingGrade, setSavingGrade] = useState(false);

  const fetchOverview = useCallback(async () => {
    const data = await adminApi.getOverview();
    setOverview(data);
  }, []);

  const fetchSubmissions = useCallback(async () => {
    const params = { page: subPage, limit: 12 };
    if (subStatus) params.status = subStatus;
    if (subSearch.trim()) params.search = subSearch.trim();
    const res = await adminApi.listSubmissions(params);
    setSubmissions(res.submissions);
    setSubPagination(res.pagination);
  }, [subPage, subStatus, subSearch]);

  const fetchUsers = useCallback(async () => {
    const params = { page: userPage, limit: 12 };
    if (userRoleFilter) params.role = userRoleFilter;
    if (userSearch.trim()) params.search = userSearch.trim();
    const res = await adminApi.listUsers(params);
    setUsers(res.users);
    setUserPagination(res.pagination);
  }, [userPage, userRoleFilter, userSearch]);

  useEffect(() => {
    let active = true;
    adminApi
      .getOverview()
      .then((ov) => {
        if (active) setOverview(ov);
      })
      .catch((err) => {
        if (active) showToast(getApiErrorMessage(err), "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [showToast]);

  useEffect(() => {
    let active = true;
    const params = { page: subPage, limit: 12 };
    if (subStatus) params.status = subStatus;
    if (subSearch.trim()) params.search = subSearch.trim();

    adminApi
      .listSubmissions(params)
      .then((res) => {
        if (active) {
          setSubmissions(res.submissions);
          setSubPagination(res.pagination);
        }
      })
      .catch((err) => {
        if (active) showToast(getApiErrorMessage(err), "error");
      });

    return () => {
      active = false;
    };
  }, [subPage, subStatus, subSearch, showToast]);

  useEffect(() => {
    let active = true;
    const params = { page: userPage, limit: 12 };
    if (userRoleFilter) params.role = userRoleFilter;
    if (userSearch.trim()) params.search = userSearch.trim();

    adminApi
      .listUsers(params)
      .then((res) => {
        if (active) {
          setUsers(res.users);
          setUserPagination(res.pagination);
        }
      })
      .catch((err) => {
        if (active) showToast(getApiErrorMessage(err), "error");
      });

    return () => {
      active = false;
    };
  }, [userPage, userRoleFilter, userSearch, showToast]);

  const openGradeModal = (sub) => {
    setGradingItem(sub);
    setScore(sub.score !== null && sub.score !== undefined ? String(sub.score) : "");
    setFeedback(sub.feedback || "");
  };

  const handleGradeSubmit = async (event) => {
    event.preventDefault();
    if (!gradingItem) return;

    setSavingGrade(true);
    try {
      await adminApi.gradeSubmission(gradingItem._id, {
        score: Number(score),
        feedback: feedback.trim(),
      });
      showToast("Submission graded", "success");
      setGradingItem(null);
      await Promise.all([fetchOverview(), fetchSubmissions()]);
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    } finally {
      setSavingGrade(false);
    }
  };

  const handleToggleUserStatus = async (target) => {
    try {
      await adminApi.updateUser(target._id, { isActive: !target.isActive });
      showToast(
        `${target.name} ${target.isActive ? "deactivated" : "reactivated"}`,
        "success"
      );
      await Promise.all([fetchOverview(), fetchUsers()]);
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    }
  };

  const handleChangeUserRole = async (target, nextRole) => {
    try {
      await adminApi.updateUser(target._id, { role: nextRole });
      showToast(`${target.name} role set to ${nextRole}`, "success");
      await fetchUsers();
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    }
  };

  if (loading) {
    return <LoadingState label="Loading admin console..." />;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Academic Administration</h1>
          {overview && (
            <p className="page-subtitle">
              <span className="font-mono">{overview.usersCount}</span> users ·{" "}
              <span className="font-mono">{overview.coursesCount}</span> courses ·{" "}
              <span className="font-mono">{overview.assignmentsCount}</span> assignments ·{" "}
              <span className="font-mono" style={{ color: overview.ungradedCount > 0 ? "var(--accent-amber)" : undefined, fontWeight: 600 }}>
                {overview.ungradedCount} awaiting grade
              </span>
            </p>
          )}
        </div>

        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
          <Link to="/courses" className="btn btn-secondary btn-sm">
            Publish Catalog Course
          </Link>
          <Link to="/assignments" className="btn btn-primary btn-sm">
            Publish Assignment
          </Link>
        </div>
      </div>

      <div className="toolbar">
        <div className="tab-strip">
          <button
            type="button"
            className={`tab-btn ${tab === "submissions" ? "active" : ""}`}
            onClick={() => setTab("submissions")}
          >
            <ClipboardCheck size={14} style={{ marginRight: "6px", verticalAlign: "-2px" }} />
            Submissions Queue
          </button>
          <button
            type="button"
            className={`tab-btn ${tab === "users" ? "active" : ""}`}
            onClick={() => setTab("users")}
          >
            <Users size={14} style={{ marginRight: "6px", verticalAlign: "-2px" }} />
            Users Directory
          </button>
        </div>

        {tab === "submissions" ? (
          <div className="toolbar-controls">
            <div className="search-input-wrap">
              <Search size={15} />
              <input
                type="search"
                className="input"
                placeholder="Search student or assignment..."
                value={subSearch}
                onChange={(e) => {
                  setSubSearch(e.target.value);
                  setSubPage(1);
                }}
              />
            </div>
            <select
              className="select"
              style={{ width: "auto" }}
              value={subStatus}
              onChange={(e) => {
                setSubStatus(e.target.value);
                setSubPage(1);
              }}
            >
              <option value="pending_grade">Awaiting Grade</option>
              <option value="graded">Graded</option>
              <option value="">All Submissions</option>
            </select>
          </div>
        ) : (
          <div className="toolbar-controls">
            <div className="search-input-wrap">
              <Search size={15} />
              <input
                type="search"
                className="input"
                placeholder="Search name, email, roll..."
                value={userSearch}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                  setUserPage(1);
                }}
              />
            </div>
            <select
              className="select"
              style={{ width: "auto" }}
              value={userRoleFilter}
              onChange={(e) => {
                setUserRoleFilter(e.target.value);
                setUserPage(1);
              }}
            >
              <option value="">All Roles</option>
              <option value="student">Students</option>
              <option value="admin">Admins</option>
            </select>
          </div>
        )}
      </div>

      {tab === "submissions" && (
        <section className="surface-panel">
          {submissions.length === 0 ? (
            <EmptyState
              icon={<CheckCircle2 size={20} />}
              title="No submissions in this queue"
              description="Student assignment submissions awaiting review or already graded will appear here."
            />
          ) : (
            <>
              <div className="table-scroll">
                <table className="ledger-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Assignment &amp; Course</th>
                      <th>Submitted</th>
                      <th>Status</th>
                      <th>Score</th>
                      <th style={{ textAlign: "right" }}>Review</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map((sub) => (
                      <tr key={sub._id}>
                        <td>
                          <strong>{sub.student?.name}</strong>
                          <span className="small-caption font-mono" style={{ display: "block" }}>
                            {sub.student?.rollNumber || sub.student?.email}
                          </span>
                        </td>
                        <td>
                          <strong>{sub.assignment?.title}</strong>
                          {sub.assignment?.course && (
                            <span className="small-caption font-mono" style={{ display: "block" }}>
                              {sub.assignment.course.code}
                            </span>
                          )}
                        </td>
                        <td className="font-mono">{formatShortDate(sub.submittedAt)}</td>
                        <td>
                          <StatusBadge status={sub.status} />
                        </td>
                        <td className="font-mono">
                          {sub.status === "graded"
                            ? `${sub.score}/${sub.assignment?.maxMarks}`
                            : `— / ${sub.assignment?.maxMarks}`}
                        </td>
                        <td style={{ textAlign: "right" }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => openGradeModal(sub)}
                          >
                            {sub.status === "graded" ? "Edit Grade" : "Grade"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <PaginationBar pagination={subPagination} onPageChange={setSubPage} />
            </>
          )}
        </section>
      )}

      {tab === "users" && (
        <section className="surface-panel">
          {users.length === 0 ? (
            <EmptyState
              icon={<ShieldCheck size={20} />}
              title="No matching users"
              description="Try another name, email, or roll number search."
            />
          ) : (
            <>
              <div className="table-scroll">
                <table className="ledger-table">
                  <thead>
                    <tr>
                      <th>User</th>
                      <th>Department &amp; Sem</th>
                      <th>Role</th>
                      <th>Status</th>
                      <th style={{ textAlign: "right" }}>Access</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((usr) => {
                      const isSelf = usr._id === currentUser?._id;
                      return (
                        <tr key={usr._id}>
                          <td>
                            <strong>{usr.name}</strong>
                            <span className="small-caption font-mono" style={{ display: "block" }}>
                              {usr.email} {usr.rollNumber ? `· ${usr.rollNumber}` : ""}
                            </span>
                          </td>
                          <td>
                            <span>{usr.department}</span>
                            <span className="small-caption font-mono" style={{ display: "block" }}>
                              Semester {usr.semester}
                            </span>
                          </td>
                          <td>
                            <select
                              className="select"
                              style={{ width: "auto", padding: "5px 10px", fontSize: "13px" }}
                              value={usr.role}
                              disabled={isSelf}
                              onChange={(e) => handleChangeUserRole(usr, e.target.value)}
                              aria-label={`Change role for ${usr.name}`}
                            >
                              <option value="student">student</option>
                              <option value="admin">admin</option>
                            </select>
                          </td>
                          <td>
                            <span className={`badge ${usr.isActive ? "badge-success" : "badge-danger"}`}>
                              {usr.isActive ? "Active" : "Deactivated"}
                            </span>
                          </td>
                          <td style={{ textAlign: "right" }}>
                            {isSelf ? (
                              <span className="small-caption">Current Admin</span>
                            ) : (
                              <button
                                type="button"
                                className={`btn btn-sm ${usr.isActive ? "btn-danger" : "btn-secondary"}`}
                                onClick={() => handleToggleUserStatus(usr)}
                              >
                                {usr.isActive ? "Deactivate" : "Reactivate"}
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <PaginationBar pagination={userPagination} onPageChange={setUserPage} />
            </>
          )}
        </section>
      )}

      {gradingItem && (
        <div className="modal-backdrop" role="dialog" aria-modal="true">
          <div className="modal-panel">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
              <h2 className="font-serif" style={{ fontSize: "21px" }}>
                Evaluate Submission
              </h2>
              <button type="button" className="btn-ghost" onClick={() => setGradingItem(null)}>
                <X size={18} />
              </button>
            </div>

            <div style={{ background: "var(--bg-subtle)", border: "1px solid var(--border-hairline)", borderRadius: "var(--radius-sm)", padding: "12px 14px", marginBottom: "16px" }}>
              <div style={{ fontWeight: 600 }}>{gradingItem.student?.name}</div>
              <div className="small-caption" style={{ marginBottom: "8px" }}>
                {gradingItem.assignment?.title} (Max {gradingItem.assignment?.maxMarks} pts)
              </div>
              <p style={{ fontSize: "13.5px", whiteSpace: "pre-wrap" }}>{gradingItem.submissionText}</p>
              {gradingItem.attachmentUrl && (
                <a
                  href={gradingItem.attachmentUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: "10px" }}
                >
                  <ExternalLink size={13} /> Open Attachment
                </a>
              )}
            </div>

            <form onSubmit={handleGradeSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div className="form-group">
                <label htmlFor="grade-score">
                  Score (0 – {gradingItem.assignment?.maxMarks})
                </label>
                <input
                  id="grade-score"
                  type="number"
                  min={0}
                  max={gradingItem.assignment?.maxMarks || 100}
                  step="0.5"
                  className="input font-mono"
                  value={score}
                  onChange={(e) => setScore(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="grade-feedback">Feedback</label>
                <textarea
                  id="grade-feedback"
                  className="textarea"
                  rows={3}
                  placeholder="Share constructive feedback..."
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                />
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setGradingItem(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingGrade}>
                  {savingGrade ? "Saving..." : "Save Grade"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
