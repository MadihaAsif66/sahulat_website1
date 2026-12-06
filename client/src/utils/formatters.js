export function formatPKR(amount) {
  const num = Number(amount || 0);
  return `PKR ${num.toLocaleString('en-PK')}`;
}

export function formatDate(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleDateString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateString) {
  if (!dateString) return '—';
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return date.toLocaleString('en-PK', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function getInitials(name = 'S') {
  return String(name)
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export function getStatusBadgeStyle(status) {
  switch (status) {
    case 'Requested':
      return 'bg-[#F6F0E3] text-[#7D5E23] border-[#C6A66B]/40';
    case 'Accepted':
      return 'bg-[#E8F3EE] text-[#064B36] border-[#087A50]/30';
    case 'On the way':
      return 'bg-sky-50 text-sky-800 border-sky-200';
    case 'In Progress':
      return 'bg-amber-50 text-amber-800 border-amber-200';
    case 'Completed':
      return 'bg-[#087A50] text-white border-[#087A50]';
    case 'Cancelled':
      return 'bg-rose-50 text-rose-700 border-rose-200';
    default:
      return 'bg-[#F2F3F0] text-[#52605A] border-[#064B36]/15';
  }
}
