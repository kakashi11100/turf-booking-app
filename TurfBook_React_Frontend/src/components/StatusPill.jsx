export default function StatusPill({ status }) {
  const normalized = String(status || 'unknown').toLowerCase();
  return <span className={`status-pill status-${normalized.replaceAll(' ', '-')}`}>{status || 'Unknown'}</span>;
}
