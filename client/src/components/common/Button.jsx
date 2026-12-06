import { Loader2 } from 'lucide-react';

const VARIANTS = {
  primary:
    'bg-[#087A50] text-white hover:bg-[#064B36] shadow-sm focus:ring-[#087A50]/30',
  secondary:
    'bg-[#E8F3EE] text-[#064B36] hover:bg-[#d7ebe2] focus:ring-[#087A50]/20',
  outline:
    'border border-[#064B36]/20 bg-white text-[#064B36] hover:border-[#087A50] hover:bg-[#FAF9F5] focus:ring-[#087A50]/20',
  gold:
    'bg-[#C6A66B] text-[#111815] hover:bg-[#b89557] shadow-sm focus:ring-[#C6A66B]/30',
  ghost:
    'bg-transparent text-[#52605A] hover:bg-[#F2F3F0] hover:text-[#111815] focus:ring-[#087A50]/20',
  danger:
    'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500/30',
};

const SIZES = {
  sm: 'px-3.5 py-2 text-xs rounded-lg',
  md: 'px-5 py-2.5 text-sm rounded-xl',
  lg: 'px-6 py-3.5 text-base rounded-xl',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  className = '',
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:opacity-60 ${
        VARIANTS[variant] || VARIANTS.primary
      } ${SIZES[size] || SIZES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}
