import { ShieldCheck } from 'lucide-react';
import { getStatusBadgeStyle } from '../../utils/formatters';

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getStatusBadgeStyle(
        status
      )}`}
    >
      {status}
    </span>
  );
}

export function VerifiedBadge({ verified = true, compact = false }) {
  if (!verified) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-[#087A50]/20 bg-[#E8F3EE] px-2.5 py-0.5 text-xs font-semibold text-[#064B36]">
      <ShieldCheck className="h-3.5 w-3.5 text-[#087A50]" />
      {!compact && <span>Verified</span>}
    </span>
  );
}
