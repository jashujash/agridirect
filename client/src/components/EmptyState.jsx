export default function EmptyState({ icon = '🌱', title, children }) {
  return (
    <div className="empty">
      <div className="empty-icon">{icon}</div>
      {title && <h3>{title}</h3>}
      {children && <p className="muted">{children}</p>}
    </div>
  );
}
