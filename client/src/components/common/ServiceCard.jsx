import { Link } from 'react-router-dom';
import { Clock, MapPin, Star, ArrowUpRight } from 'lucide-react';
import { VerifiedBadge } from './Badge';
import { getInitials } from '../../utils/formatters';
import { useCurrency } from '../../context/CurrencyContext';

export default function ServiceCard({ service }) {
  const provider = service.provider || {};
  const { formatPrice } = useCurrency();

  return (
    <article className="sahulat-card group flex flex-col justify-between p-5 hover:-translate-y-0.5 hover:border-[#087A50]/35 hover:shadow-elevated">
      <div>
        <div className="flex items-center justify-between gap-2 mb-3.5">
          <span className="inline-flex items-center rounded-full bg-[#F2F3F0] px-3 py-1 text-xs font-semibold text-[#064B36]">
            {service.category}
          </span>
          <div className="flex items-center gap-1 text-xs font-semibold text-[#111815]">
            <Star className="h-3.5 w-3.5 fill-[#C6A66B] text-[#C6A66B]" />
            <span>{Number(service.ratingAverage || 0).toFixed(1)}</span>
            <span className="text-[#52605A]">({service.reviewCount || 0})</span>
          </div>
        </div>

        <Link to={`/services/${service._id}`} className="block">
          <h3 className="text-base font-bold text-[#111815] transition-colors group-hover:text-[#087A50] line-clamp-2">
            {service.title}
          </h3>
        </Link>

        <p className="mt-2 text-sm leading-relaxed text-[#52605A] line-clamp-2">
          {service.shortDescription}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[#52605A]">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5 text-[#087A50]" />
            {service.city}
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5 text-[#087A50]" />
            {service.durationMinutes || 90} mins
          </span>
        </div>

        {provider.fullName && (
          <div className="mt-4 flex items-center justify-between rounded-xl bg-[#FAF9F5] px-3 py-2.5 border border-[#064B36]/5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#064B36] text-xs font-bold text-white">
                {getInitials(provider.fullName)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-[#111815]">
                  {provider.fullName}
                </p>
                <p className="truncate text-[11px] text-[#52605A]">
                  {provider.completedJobs || 0} jobs completed
                </p>
              </div>
            </div>
            <VerifiedBadge verified={provider.isVerified} compact />
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between border-t border-[#F2F3F0] pt-4">
        <div>
          <span className="block text-[11px] font-medium uppercase tracking-wider text-[#52605A]">
            Starting at
          </span>
          <span className="text-lg font-extrabold text-[#064B36]">
            {formatPrice(service.price)}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to={`/services/${service._id}`}
            className="inline-flex items-center gap-1 rounded-xl border border-[#064B36]/15 px-3 py-2 text-xs font-semibold text-[#064B36] transition hover:border-[#087A50] hover:bg-[#E8F3EE]"
          >
            Details
          </Link>
          <Link
            to={`/book/${service._id}`}
            className="inline-flex items-center gap-1 rounded-xl bg-[#087A50] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#064B36]"
          >
            Book Now
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
