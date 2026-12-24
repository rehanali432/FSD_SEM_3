import { useState } from "react";
import { X } from "lucide-react";
import { getApiErrorMessage } from "../../api/client";
import { toDateInputValue } from "../../utils/formatters";

export default function AssignmentFormModal({ courses, initialAssignment, onSave, onClose }) {
  const isEditing = Boolean(initialAssignment?._id);

  const [form, setForm] = useState(() => ({
    title: initialAssignment?.title || "",
    description: initialAssignment?.description || "",
    course: initialAssignment?.course?._id || initialAssignment?.course || courses[0]?._id || "",
    dueDate:
      toDateInputValue(initialAssignment?.dueDate) ||
      toDateInputValue(Date.now() + 3 * 86400000),
    maxMarks: initialAssignment?.maxMarks || 50,
    priority: initialAssignment?.priority || "medium",
    resourceUrl: initialAssignment?.resourceUrl || "",
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.title.trim() || !form.description.trim() || !form.course || !form.dueDate) {
      setError("Title, description, course, and due date are required.");
      return;
    }

    setSaving(true);
    try {
      await onSave({
        title: form.title.trim(),
        description: form.description.trim(),
        course: form.course,
        dueDate: new Date(`${form.dueDate}T23:59:00`).toISOString(),
        maxMarks: Number(form.maxMarks),
        priority: form.priority,
        resourceUrl: form.resourceUrl.trim(),
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to save assignment."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
          <h2 className="font-serif" style={{ fontSize: "22px" }}>
            {isEditing ? "Edit Assignment" : "New Assignment"}
          </h2>
          <button type="button" className="btn-ghost" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="form-error" role="alert" style={{ marginBottom: "14px" }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
          <div className="form-group">
            <label htmlFor="assign-title">Assignment Title</label>
            <input
              id="assign-title"
              className="input"
              placeholder="e.g. Implement AVL Tree Rotations"
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="assign-course">Course</label>
              <select
                id="assign-course"
                className="select"
                value={form.course}
                onChange={(e) => updateField("course", e.target.value)}
                required
              >
                {courses.length === 0 && <option value="">No courses available</option>}
                {courses.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.code} — {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="assign-due">Due Date</label>
              <input
                id="assign-due"
                type="date"
                className="input font-mono"
                value={form.dueDate}
                onChange={(e) => updateField("dueDate", e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="assign-marks">Maximum Marks</label>
              <input
                id="assign-marks"
                type="number"
                min={1}
                max={1000}
                className="input font-mono"
                value={form.maxMarks}
                onChange={(e) => updateField("maxMarks", e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="assign-priority">Priority</label>
              <select
                id="assign-priority"
                className="select"
                value={form.priority}
                onChange={(e) => updateField("priority", e.target.value)}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="assign-desc">Instructions &amp; Requirements</label>
            <textarea
              id="assign-desc"
              className="textarea"
              rows={4}
              placeholder="Outline deliverables, submission format, and evaluation points..."
              value={form.description}
              onChange={(e) => updateField("description", e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="assign-url">Reference Link (optional)</label>
            <input
              id="assign-url"
              type="url"
              className="input"
              placeholder="https://..."
              value={form.resourceUrl}
              onChange={(e) => updateField("resourceUrl", e.target.value)}
            />
          </div>

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "6px" }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving || courses.length === 0}>
              {saving ? "Saving..." : isEditing ? "Save Changes" : "Create Assignment"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
