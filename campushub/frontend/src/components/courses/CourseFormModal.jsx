import { useState } from "react";
import { X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { getApiErrorMessage } from "../../api/client";

const COLOR_OPTIONS = [
  { hex: "#14534D", label: "Pine" },
  { hex: "#1D4ED8", label: "Cobalt" },
  { hex: "#B45309", label: "Amber" },
  { hex: "#7C2D12", label: "Terracotta" },
  { hex: "#374151", label: "Slate" },
  { hex: "#0F766E", label: "Teal" },
];

export default function CourseFormModal({ initialCourse, onSave, onClose }) {
  const { isAdmin, user } = useAuth();
  const isEditing = Boolean(initialCourse?._id);

  const [form, setForm] = useState({
    code: initialCourse?.code || "",
    title: initialCourse?.title || "",
    instructor: initialCourse?.instructor || "",
    credits: initialCourse?.credits || 4,
    semester: initialCourse?.semester || user?.semester || 3,
    colorTag: initialCourse?.colorTag || "#14534D",
    syllabusSummary: initialCourse?.syllabusSummary || "",
    isSharedCatalog: Boolean(initialCourse?.isSharedCatalog),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!form.code.trim() || !form.title.trim() || !form.instructor.trim()) {
      setError("Course code, title, and instructor name are required.");
      return;
    }

    setSaving(true);
    try {
      await onSave({
        ...form,
        code: form.code.trim().toUpperCase(),
        title: form.title.trim(),
        instructor: form.instructor.trim(),
        credits: Number(form.credits),
        semester: Number(form.semester),
      });
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to save course."));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-panel">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "18px" }}>
          <h2 className="font-serif" style={{ fontSize: "22px" }}>
            {isEditing ? "Edit Course" : "Add New Course"}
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
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="course-code">Course Code</label>
              <input
                id="course-code"
                className="input font-mono"
                placeholder="e.g. KCS-301"
                value={form.code}
                onChange={(e) => updateField("code", e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="course-instructor">Instructor</label>
              <input
                id="course-instructor"
                className="input"
                placeholder="e.g. Prof. Arvind Verma"
                value={form.instructor}
                onChange={(e) => updateField("instructor", e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="course-title">Course Title</label>
            <input
              id="course-title"
              className="input"
              placeholder="e.g. Data Structures & Algorithms"
              value={form.title}
              onChange={(e) => updateField("title", e.target.value)}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="course-semester">Semester</label>
              <select
                id="course-semester"
                className="select"
                value={form.semester}
                onChange={(e) => updateField("semester", e.target.value)}
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((sem) => (
                  <option key={sem} value={sem}>
                    Semester {sem}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="course-credits">Credits</label>
              <select
                id="course-credits"
                className="select"
                value={form.credits}
                onChange={(e) => updateField("credits", e.target.value)}
              >
                {[1, 2, 3, 4, 5, 6].map((cr) => (
                  <option key={cr} value={cr}>
                    {cr} {cr === 1 ? "Credit" : "Credits"}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Color Marker</label>
            <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
              {COLOR_OPTIONS.map((option) => (
                <button
                  key={option.hex}
                  type="button"
                  title={option.label}
                  onClick={() => updateField("colorTag", option.hex)}
                  style={{
                    width: "28px",
                    height: "28px",
                    borderRadius: "6px",
                    background: option.hex,
                    border:
                      form.colorTag === option.hex
                        ? "3px solid var(--ink-primary)"
                        : "2px solid transparent",
                  }}
                />
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="course-syllabus">Syllabus Summary</label>
            <textarea
              id="course-syllabus"
              className="textarea"
              placeholder="Core units, textbooks, or lab focus..."
              value={form.syllabusSummary}
              onChange={(e) => updateField("syllabusSummary", e.target.value)}
            />
          </div>

          {isAdmin && (
            <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "13.5px" }}>
              <input
                type="checkbox"
                checked={form.isSharedCatalog}
                onChange={(e) => updateField("isSharedCatalog", e.target.checked)}
              />
              Publish to shared campus catalog (visible to all students)
            </label>
          )}

          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px", marginTop: "6px" }}>
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : isEditing ? "Save Changes" : "Create Course"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
