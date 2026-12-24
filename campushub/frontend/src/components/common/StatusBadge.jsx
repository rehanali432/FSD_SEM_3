const STATUS_MAP = {
  overdue: { label: "Overdue", className: "badge-danger" },
  due_soon: { label: "Due Soon", className: "badge-amber" },
  pending: { label: "Pending", className: "badge-neutral" },
  submitted: { label: "Submitted", className: "badge-teal" },
  late: { label: "Submitted Late", className: "badge-amber" },
  graded: { label: "Graded", className: "badge-success" },
  high: { label: "High", className: "badge-danger" },
  medium: { label: "Medium", className: "badge-amber" },
  low: { label: "Low", className: "badge-neutral" },
  admin: { label: "Admin", className: "badge-info" },
  student: { label: "Student", className: "badge-neutral" },
  note: { label: "Lecture Note", className: "badge-teal" },
  cheatsheet: { label: "Cheat Sheet", className: "badge-info" },
  link: { label: "Reference Link", className: "badge-amber" },
  paper: { label: "Past Paper", className: "badge-neutral" },
};

export default function StatusBadge({ status, label }) {
  const entry = STATUS_MAP[status] || { label: status || "Unknown", className: "badge-neutral" };
  return <span className={`badge ${entry.className}`}>{label || entry.label}</span>;
}
