import { AlertCircle, Inbox } from 'lucide-react';
import Button from './Button';

export default function EmptyState({
  title,
  description,
  icon: Icon = Inbox,
  variant = 'empty',
  actionLabel,
  onAction,
}) {
  const isError = variant === 'error';
  const DisplayIcon = isError ? AlertCircle : Icon;

  return (
    <div className="sahulat-card flex flex-col items-center justify-center px-6 py-14 text-center">
      <div
        className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl ${
          isError
            ? 'bg-rose-50 text-rose-600'
            : 'bg-[#E8F3EE] text-[#087A50]'
        }`}
      >
        <DisplayIcon className="h-7 w-7" />
      </div>
      <h3 className="text-lg font-bold text-[#111815]">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-[#52605A]">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} variant={isError ? 'outline' : 'primary'} className="mt-5">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
