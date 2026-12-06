export function ServiceCardSkeleton() {
  return (
    <div className="sahulat-card p-5 animate-pulse">
      <div className="flex items-center justify-between mb-4">
        <div className="h-5 w-24 rounded-full bg-[#F2F3F0]" />
        <div className="h-5 w-16 rounded-full bg-[#F2F3F0]" />
      </div>
      <div className="h-5 w-4/5 rounded bg-[#F2F3F0] mb-2" />
      <div className="h-4 w-full rounded bg-[#F2F3F0] mb-1.5" />
      <div className="h-4 w-2/3 rounded bg-[#F2F3F0] mb-5" />
      <div className="flex items-center justify-between border-t border-[#F2F3F0] pt-4">
        <div className="h-6 w-24 rounded bg-[#F2F3F0]" />
        <div className="h-9 w-24 rounded-xl bg-[#F2F3F0]" />
      </div>
    </div>
  );
}

export function ProviderCardSkeleton() {
  return (
    <div className="sahulat-card p-6 animate-pulse">
      <div className="flex items-center gap-4 mb-4">
        <div className="h-14 w-14 rounded-2xl bg-[#F2F3F0]" />
        <div className="flex-1">
          <div className="h-4 w-32 rounded bg-[#F2F3F0] mb-2" />
          <div className="h-3.5 w-24 rounded bg-[#F2F3F0]" />
        </div>
      </div>
      <div className="h-4 w-full rounded bg-[#F2F3F0] mb-2" />
      <div className="h-4 w-3/4 rounded bg-[#F2F3F0] mb-5" />
      <div className="h-10 w-full rounded-xl bg-[#F2F3F0]" />
    </div>
  );
}

export function ListRowSkeleton({ rows = 3 }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="sahulat-card p-5 animate-pulse">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-2 flex-1">
              <div className="h-4 w-44 rounded bg-[#F2F3F0]" />
              <div className="h-3.5 w-72 rounded bg-[#F2F3F0]" />
            </div>
            <div className="h-8 w-24 rounded-full bg-[#F2F3F0]" />
          </div>
        </div>
      ))}
    </div>
  );
}
