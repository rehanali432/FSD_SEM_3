export function formatShortDate(dateValue) {
  if (!dateValue) return "No date";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "Invalid date";

  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

export function formatDeadlineCountdown(dateValue) {
  if (!dateValue) return "";
  const due = new Date(dateValue);
  const diffMs = due.getTime() - Date.now();
  const diffHours = Math.round(diffMs / (1000 * 60 * 60));

  if (diffHours < -24) {
    return `${Math.abs(Math.round(diffHours / 24))}d overdue`;
  }
  if (diffHours < 0) {
    return `${Math.abs(diffHours)}h overdue`;
  }
  if (diffHours < 24) {
    return diffHours <= 1 ? "Due within 1h" : `Due in ${diffHours}h`;
  }
  const diffDays = Math.round(diffHours / 24);
  return diffDays === 1 ? "Due tomorrow" : `Due in ${diffDays}d`;
}

export function toDateInputValue(dateValue) {
  if (!dateValue) return "";
  const date = new Date(dateValue);
  if (Number.isNaN(date.getTime())) return "";
  return date.toISOString().slice(0, 10);
}

export function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "ST";
}
