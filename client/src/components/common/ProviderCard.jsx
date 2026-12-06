import { Link } from 'react-router-dom';
import { MapPin, Star, Briefcase } from 'lucide-react';
import { VerifiedBadge } from './Badge';
import { getInitials } from '../../utils/formatters';
import { useCurrency } from '../../context/CurrencyContext';

export default function ProviderCard({ provider }) {
  const { formatPrice } = useCurrency();
  return (
    <article className="sahulat-card group flex flex-col justify-between p-6 hover:-translate-y-0.5 hover:border-[#087A50]/35 hover:shadow-elevated">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            {provider.profilePhotoUrl ? (
              <img
                src={provider.profilePhotoUrl}
                alt={provider.fullName}
                className="h-14 w-14 rounded-2xl object-cover border border-[#064B36]/10"
              />
            ) : (
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#064B36] text-base font-bold text-white">
                {getInitials(provider.fullName)}
              </div>
            )}
            <div className="min-w-0">
              <h3 className="truncate text-base font-bold text-[#111815]">
                {provider.fullName}
              </h3>
              <p className="text-xs font-semibold text-[#087A50]">{provider.category}</p>
            </div>
          </div>
          <VerifiedBadge verified={provider.isVerified} />
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#52605A] line-clamp-2">
          {provider.headline}
        </p>

        <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#FAF9F5] p-3 text-center border border-[#064B36]/5">
          <div>
            <div className="flex items-center justify-center gap-1 text-xs font-bold text-[#111815]">
              <Star className="h-3.5 w-3.5 fill-[#C6A66B] text-[#C6A66B]" />
              {Number(provider.ratingAverage || 0).toFixed(1)}
            </div>
            <span className="text-[11px] text-[#52605A]">Rating</span>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-xs font-bold text-[#111815]">
              <Briefcase className="h-3.5 w-3.5 text-[#087A50]" />
              {provider.completedJobs || 0}
            </div>
            <span className="text-[11px] text-[#52605A]">Jobs</span>
          </div>
          <div>
            <div className="flex items-center justify-center gap-1 text-xs font-bold text-[#111815]">
              <MapPin className="h-3.5 w-3.5 text-[#087A50]" />
              {provider.city}
            </div>
            <span className="text-[11px] text-[#52605A]">City</span>
          </div>
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#F2F3F0] pt-4">
        <div>
          <span className="block text-[11px] uppercase tracking-wider text-[#52605A]">
            From
          </span>
          <span className="text-sm font-extrabold text-[#064B36]">
            {formatPrice(provider.startingPrice)}
          </span>
        </div>
        <Link
          to={`/providers/${provider._id}`}
          className="inline-flex items-center justify-center rounded-xl bg-[#E8F3EE] px-4 py-2 text-xs font-semibold text-[#064B36] transition hover:bg-[#087A50] hover:text-white"
        >
          View Profile
        </Link>
      </div>
    </article>
  );
}
