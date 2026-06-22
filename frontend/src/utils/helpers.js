export function getRiskColor(level) {
  const map = { SAFE: '#22C55E', WARNING: '#FACC15', HIGH: '#FB923C', CRITICAL: '#EF4444' };
  return map[level] || '#64748B';
}

export function getRiskBadgeClass(level) {
  const map = { SAFE: 'badge-safe', WARNING: 'badge-warn', HIGH: 'badge-high', CRITICAL: 'badge-crit' };
  return map[level] || 'badge-info';
}

export function formatDateTime(iso) {
  if (!iso) return '--';
  const d = new Date(iso);
  return d.toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false,
  });
}
