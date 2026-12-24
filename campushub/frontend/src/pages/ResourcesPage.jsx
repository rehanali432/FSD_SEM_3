import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Edit3, ExternalLink, FileText, Pin, Plus, Search, Trash2 } from "lucide-react";
import { courseApi, resourceApi } from "../api/services";
import { getApiErrorMessage } from "../api/client";
import { useToast } from "../context/ToastContext";
import LoadingState from "../components/common/LoadingState";
import EmptyState from "../components/common/EmptyState";
import StatusBadge from "../components/common/StatusBadge";
import ConfirmDialog from "../components/common/ConfirmDialog";
import { formatShortDate } from "../utils/formatters";

const EMPTY_DRAFT = {
  title: "",
  type: "note",
  course: "",
  content: "",
  resourceUrl: "",
  tagsText: "",
  isPinned: false,
};

export default function ResourcesPage() {
  const { showToast } = useToast();
  const [searchParams] = useSearchParams();

  const [resources, setResources] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [courseFilter, setCourseFilter] = useState("");
  const [pinnedOnly, setPinnedOnly] = useState(false);

  const [selectedId, setSelectedId] = useState(searchParams.get("id") || "");
  const [editorMode, setEditorMode] = useState(null); // null | "create" | "edit"
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const buildParams = useCallback(() => {
    const params = { limit: 100 };
    if (search.trim()) params.search = search.trim();
    if (typeFilter) params.type = typeFilter;
    if (courseFilter) params.course = courseFilter;
    if (pinnedOnly) params.pinned = "true";
    return params;
  }, [search, typeFilter, courseFilter, pinnedOnly]);

  const fetchResources = useCallback(async () => {
    const result = await resourceApi.list(buildParams());
    setResources(result.resources);
    setError("");
    return result.resources;
  }, [buildParams]);

  useEffect(() => {
    courseApi
      .list({ limit: 100 })
      .then((res) => setCourses(res.courses))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    resourceApi
      .list(buildParams())
      .then((result) => {
        if (active) {
          setResources(result.resources);
          setError("");
          if (result.resources.length > 0 && !selectedId) {
            setSelectedId(result.resources[0]._id);
          }
        }
      })
      .catch((err) => {
        if (active) {
          setError(getApiErrorMessage(err, "Failed to load study notes."));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [buildParams, selectedId]);

  const activeResource =
    resources.find((item) => item._id === selectedId) || resources[0] || null;

  const startCreate = () => {
    setDraft(EMPTY_DRAFT);
    setEditorMode("create");
  };

  const startEdit = (item) => {
    setDraft({
      title: item.title,
      type: item.type,
      course: item.course?._id || "",
      content: item.content || "",
      resourceUrl: item.resourceUrl || "",
      tagsText: (item.tags || []).join(", "),
      isPinned: Boolean(item.isPinned),
    });
    setEditorMode("edit");
  };

  const handleSave = async (event) => {
    event.preventDefault();
    if (!draft.title.trim()) return;

    const tags = draft.tagsText
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    const payload = {
      title: draft.title.trim(),
      type: draft.type,
      course: draft.course || undefined,
      content: draft.content,
      resourceUrl: draft.resourceUrl.trim(),
      tags,
      isPinned: draft.isPinned,
    };

    setSaving(true);
    try {
      let saved;
      if (editorMode === "edit" && activeResource) {
        saved = await resourceApi.update(activeResource._id, payload);
        showToast("Study note updated", "success");
      } else {
        saved = await resourceApi.create(payload);
        showToast("Study note saved", "success");
      }
      setEditorMode(null);
      await fetchResources();
      if (saved?._id) setSelectedId(saved._id);
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePin = async (item) => {
    try {
      await resourceApi.togglePin(item._id);
      await fetchResources();
    } catch (err) {
      showToast(getApiErrorMessage(err), "error");
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await resourceApi.remove(deleteTarget._id);
      showToast("Resource deleted", "success");
      setDeleteTarget(null);
      const remaining = await fetchResources();
      setSelectedId(remaining[0]?._id || "");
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
          <h1 className="page-title">Notes &amp; Study Library</h1>
          <p className="page-subtitle">
            Keep revision notes, cheat sheets, and reference links organized by subject.
          </p>
        </div>

        <button type="button" className="btn btn-primary" onClick={startCreate}>
          <Plus size={16} /> New Note / Resource
        </button>
      </div>

      <div className="toolbar">
        <div className="toolbar-controls">
          <div className="search-input-wrap">
            <Search size={15} />
            <input
              type="search"
              className="input"
              placeholder="Search titles, text, tags..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ width: "auto" }}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
          >
            <option value="">All Formats</option>
            <option value="note">Lecture Notes</option>
            <option value="cheatsheet">Cheat Sheets</option>
            <option value="link">Reference Links</option>
            <option value="paper">Past Papers</option>
          </select>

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
        </div>

        <button
          type="button"
          className={`btn btn-sm ${pinnedOnly ? "btn-primary" : "btn-secondary"}`}
          onClick={() => setPinnedOnly((p) => !p)}
        >
          <Pin size={14} /> {pinnedOnly ? "Pinned Only" : "Show Pinned"}
        </button>
      </div>

      <section className="surface-panel resources-split">
        <div className="resources-list-pane">
          {loading ? (
            <LoadingState label="Loading notes..." />
          ) : error ? (
            <div style={{ padding: "18px" }}>
              <div className="form-error">{error}</div>
            </div>
          ) : resources.length === 0 ? (
            <EmptyState
              icon={<FileText size={20} />}
              title="No notes found"
              description="Save your first lecture summary or reference link."
              action={
                <button type="button" className="btn btn-primary btn-sm" onClick={startCreate}>
                  <Plus size={14} /> Create Note
                </button>
              }
            />
          ) : (
            resources.map((item) => (
              <button
                key={item._id}
                type="button"
                className={`resource-list-item ${activeResource?._id === item._id && !editorMode ? "active" : ""}`}
                onClick={() => {
                  setEditorMode(null);
                  setSelectedId(item._id);
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%", gap: "8px" }}>
                  <strong style={{ fontSize: "14px" }}>{item.title}</strong>
                  {item.isPinned && <Pin size={13} color="var(--accent-primary)" />}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <StatusBadge status={item.type} />
                  {item.course && (
                    <span className="font-mono small-caption">{item.course.code}</span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>

        <div className="resources-reader-pane">
          {editorMode ? (
            <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <h2 className="font-serif" style={{ fontSize: "22px" }}>
                {editorMode === "edit" ? "Edit Study Note" : "Create Study Note"}
              </h2>

              <div className="form-group">
                <label htmlFor="res-title">Title</label>
                <input
                  id="res-title"
                  className="input"
                  placeholder="e.g. Mongoose Indexing & Schema Design Notes"
                  value={draft.title}
                  onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="res-type">Format</label>
                  <select
                    id="res-type"
                    className="select"
                    value={draft.type}
                    onChange={(e) => setDraft((p) => ({ ...p, type: e.target.value }))}
                  >
                    <option value="note">Lecture Note</option>
                    <option value="cheatsheet">Cheat Sheet</option>
                    <option value="link">Reference Link</option>
                    <option value="paper">Past Paper</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="res-course">Course (optional)</label>
                  <select
                    id="res-course"
                    className="select"
                    value={draft.course}
                    onChange={(e) => setDraft((p) => ({ ...p, course: e.target.value }))}
                  >
                    <option value="">General Study</option>
                    {courses.map((c) => (
                      <option key={c._id} value={c._id}>
                        {c.code} — {c.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="res-tags">Tags (comma-separated)</label>
                  <input
                    id="res-tags"
                    className="input"
                    placeholder="react, hooks, exam"
                    value={draft.tagsText}
                    onChange={(e) => setDraft((p) => ({ ...p, tagsText: e.target.value }))}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="res-url">External Link (optional)</label>
                  <input
                    id="res-url"
                    type="url"
                    className="input"
                    placeholder="https://..."
                    value={draft.resourceUrl}
                    onChange={(e) => setDraft((p) => ({ ...p, resourceUrl: e.target.value }))}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="res-content">Study Notes Content</label>
                <textarea
                  id="res-content"
                  className="textarea"
                  rows={8}
                  placeholder="Write concise takeaways, formulas, or key examples..."
                  value={draft.content}
                  onChange={(e) => setDraft((p) => ({ ...p, content: e.target.value }))}
                />
              </div>

              <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13.5px" }}>
                <input
                  type="checkbox"
                  checked={draft.isPinned}
                  onChange={(e) => setDraft((p) => ({ ...p, isPinned: e.target.checked }))}
                />
                Pin this note to Dashboard
              </label>

              <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditorMode(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  {saving ? "Saving..." : "Save Resource"}
                </button>
              </div>
            </form>
          ) : activeResource ? (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", borderBottom: "1px solid var(--border-hairline)", paddingBottom: "16px" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "6px" }}>
                    <StatusBadge status={activeResource.type} />
                    {activeResource.course && (
                      <span className="font-mono" style={{ fontSize: "12.5px", fontWeight: 600, color: activeResource.course.colorTag }}>
                        {activeResource.course.code}
                      </span>
                    )}
                    <span className="small-caption font-mono">
                      Updated {formatShortDate(activeResource.updatedAt)}
                    </span>
                  </div>
                  <h2 className="font-serif" style={{ fontSize: "25px" }}>
                    {activeResource.title}
                  </h2>
                </div>

                <div style={{ display: "flex", gap: "6px" }}>
                  <button
                    type="button"
                    className={`btn btn-sm ${activeResource.isPinned ? "btn-primary" : "btn-secondary"}`}
                    onClick={() => handleTogglePin(activeResource)}
                  >
                    <Pin size={14} /> {activeResource.isPinned ? "Pinned" : "Pin"}
                  </button>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => startEdit(activeResource)}>
                    <Edit3 size={14} /> Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    style={{ color: "var(--accent-danger)" }}
                    onClick={() => setDeleteTarget(activeResource)}
                    aria-label="Delete study resource"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>

              {activeResource.tags?.length > 0 && (
                <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                  {activeResource.tags.map((tag) => (
                    <span key={tag} className="badge badge-neutral font-mono">
                      #{tag}
                    </span>
                  ))}
                </div>
              )}

              {activeResource.resourceUrl && (
                <div>
                  <a
                    href={activeResource.resourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-secondary btn-sm"
                  >
                    <ExternalLink size={14} /> Open External Resource
                  </a>
                </div>
              )}

              <div
                style={{
                  background: "var(--bg-subtle)",
                  border: "1px solid var(--border-hairline)",
                  borderRadius: "var(--radius-md)",
                  padding: "18px 20px",
                  whiteSpace: "pre-wrap",
                  fontSize: "14.5px",
                  lineHeight: 1.7,
                  minHeight: "220px",
                }}
              >
                {activeResource.content || "No written notes attached to this resource."}
              </div>
            </>
          ) : (
            <EmptyState
              icon={<FileText size={22} />}
              title="Select or create a study note"
              description="Choose an item from the left pane to read it, or create a new note for an upcoming exam."
              action={
                <button type="button" className="btn btn-primary btn-sm" onClick={startCreate}>
                  <Plus size={14} /> New Note / Resource
                </button>
              }
            />
          )}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Study Resource?"
        message={`Permanently delete "${deleteTarget?.title}" from your notes library?`}
        confirmLabel="Delete"
        busy={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
      />
    </div>
  );
}
