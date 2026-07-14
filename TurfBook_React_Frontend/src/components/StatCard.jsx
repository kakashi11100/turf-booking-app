export default function StatCard({ icon: Icon, label, value, hint }) {
  return (
    <article className="stat-card">
      <span className="stat-icon"><Icon size={22} /></span>
      <div>
        <span className="stat-label">{label}</span>
        <strong>{value}</strong>
        {hint && <small>{hint}</small>}
      </div>
    </article>
  );
}
