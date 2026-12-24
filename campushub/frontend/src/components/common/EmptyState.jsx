export default function EmptyState({ icon, title, description, action }) {
  return (
    <div className="empty-state">
      {icon && <div className="empty-state-icon">{icon}</div>}
      <h3 style={{ fontSize: "16px", color: "var(--ink-primary)" }}>{title}</h3>
      {description && (
        <p style={{ maxWidth: "380px", fontSize: "13.5px" }}>{description}</p>
      )}
      {action && <div style={{ marginTop: "6px" }}>{action}</div>}
    </div>
  );
}
