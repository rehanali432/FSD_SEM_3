import { useState } from "react";
import { CheckCircle2, ExternalLink, Send, X } from "lucide-react";
import { assignmentApi } from "../../api/services";
import { getApiErrorMessage } from "../../api/client";
import { useToast } from "../../context/ToastContext";
import StatusBadge from "../common/StatusBadge";
import { formatDeadlineCountdown, formatShortDate } from "../../utils/formatters";

export default function AssignmentDrawer({ assignment, onClose, onSubmitted }) {
  const { showToast } = useToast();
  const submission = assignment.mySubmission;
  const isGraded = submission?.status === "graded";

  const [submissionText, setSubmissionText] = useState(submission?.submissionText || "");
  const [attachmentUrl, setAttachmentUrl] = useState(submission?.attachmentUrl || "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!submissionText.trim()) {
      setError("Please describe your work or enter your submission response.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await assignmentApi.submit(assignment._id, {
        submissionText: submissionText.trim(),
        attachmentUrl: attachmentUrl.trim(),
      });
      showToast(res.message || "Submission saved", "success");
      await onSubmitted();
    } catch (err) {
      setError(getApiErrorMessage(err, "Unable to submit assignment."));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="drawer-panel"
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px" }}>
          <div>
            {assignment.course && (
              <span
                className="font-mono"
                style={{
                  fontSize: "12px",
                  fontWeight: 700,
                  color: assignment.course.colorTag || "var(--accent-primary)",
                }}
              >
                {assignment.course.code} · {assignment.course.title}
              </span>
            )}
            <h2 className="font-serif" style={{ fontSize: "23px", marginTop: "4px", lineHeight: 1.25 }}>
              {assignment.title}
            </h2>
          </div>
          <button type="button" className="btn-ghost" onClick={onClose} aria-label="Close drawer">
            <X size={18} />
          </button>
        </div>

        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "8px",
            paddingBottom: "14px",
            borderBottom: "1px solid var(--border-hairline)",
          }}
        >
          <StatusBadge status={assignment.computedStatus} />
          <StatusBadge status={assignment.priority} label={`${assignment.priority} priority`} />
          <span className="badge badge-neutral font-mono">
            Due {formatShortDate(assignment.dueDate)} ({formatDeadlineCountdown(assignment.dueDate)})
          </span>
          <span className="badge badge-neutral font-mono">{assignment.maxMarks} Marks</span>
        </div>

        <div>
          <h3 style={{ fontSize: "13px", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--ink-muted)", marginBottom: "8px" }}>
            Assignment Brief
          </h3>
          <p style={{ fontSize: "14.5px", whiteSpace: "pre-wrap", color: "var(--ink-primary)" }}>
            {assignment.description}
          </p>

          {assignment.resourceUrl && (
            <a
              href={assignment.resourceUrl}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-sm"
              style={{ marginTop: "12px" }}
            >
              <ExternalLink size={14} /> Open Reference Prompt
            </a>
          )}
        </div>

        <div
          style={{
            borderTop: "1px solid var(--border-hairline)",
            paddingTop: "18px",
          }}
        >
          <h3 style={{ fontSize: "13px", textTransform: "uppercase", letterSpacing: "0.05em", color: "var(--ink-muted)", marginBottom: "12px" }}>
            Your Submission
          </h3>

          {isGraded ? (
            <div
              style={{
                background: "var(--accent-success-bg)",
                border: "1px solid #bbf7d0",
                borderRadius: "var(--radius-md)",
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <span style={{ display: "inline-flex", alignItems: "center", gap: "6px", fontWeight: 700, color: "var(--accent-success)" }}>
                  <CheckCircle2 size={17} /> Graded Submission
                </span>
                <span className="font-mono" style={{ fontWeight: 700, fontSize: "16px", color: "var(--accent-success)" }}>
                  {submission.score} / {assignment.maxMarks}
                </span>
              </div>

              {submission.feedback && (
                <div style={{ fontSize: "13.5px", color: "var(--ink-primary)" }}>
                  <strong>Instructor Feedback:</strong> {submission.feedback}
                </div>
              )}

              <div style={{ fontSize: "13.5px", color: "var(--ink-secondary)", borderTop: "1px solid rgba(22, 101, 52, 0.2)", paddingTop: "10px" }}>
                <strong>Submitted Answer:</strong>
                <p style={{ marginTop: "4px", whiteSpace: "pre-wrap" }}>{submission.submissionText}</p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              {submission && (
                <div
                  style={{
                    background: "var(--accent-tint)",
                    padding: "10px 12px",
                    borderRadius: "var(--radius-sm)",
                    fontSize: "13px",
                    color: "var(--accent-primary)",
                  }}
                >
                  Submitted on {formatShortDate(submission.submittedAt)}. You may revise your submission until it is graded.
                </div>
              )}

              {error && (
                <div className="form-error" role="alert">
                  {error}
                </div>
              )}

              <div className="form-group">
                <label htmlFor="sub-text">Work Summary / Solution Notes</label>
                <textarea
                  id="sub-text"
                  className="textarea"
                  rows={5}
                  placeholder="Summarize your implementation, test results, or written response..."
                  value={submissionText}
                  onChange={(e) => setSubmissionText(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="sub-url">Repository or Document Link (optional)</label>
                <input
                  id="sub-url"
                  type="url"
                  className="input"
                  placeholder="https://github.com/..."
                  value={attachmentUrl}
                  onChange={(e) => setAttachmentUrl(e.target.value)}
                />
              </div>

              <button type="submit" className="btn btn-primary" disabled={submitting}>
                <Send size={15} />
                {submitting
                  ? "Submitting..."
                  : submission
                  ? "Update Submission"
                  : "Submit Assignment"}
              </button>
            </form>
          )}
        </div>
      </aside>
    </div>
  );
}
