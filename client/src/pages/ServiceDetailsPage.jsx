import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  Star,
  Calendar,
  ArrowRight,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { VerifiedBadge } from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import { servicesApi } from '../api/endpoints';
import { getApiErrorMessage } from '../api/client';
import { formatDate, formatPKR, getInitials } from '../utils/formatters';
import { useCurrency } from '../context/CurrencyContext';

export default function ServiceDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currency, formatPrice } = useCurrency();
  const [service, setService] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await servicesApi.getById(id);
        if (!active) return;
        setService(data.service);
        setReviews(data.reviews || []);
      } catch (err) {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Service details could not be loaded.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [id]);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5]">
      <Navbar />

      <main className="flex-1 py-10 page-enter">
        <div className="sahulat-container">
          <Link
            to="/services"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064B36] hover:text-[#087A50]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to all services
          </Link>

          {loading ? (
            <div className="mt-6 grid gap-8 lg:grid-cols-12 animate-pulse">
              <div className="lg:col-span-8 sahulat-card p-8 space-y-4">
                <div className="h-6 w-32 rounded-full bg-[#F2F3F0]" />
                <div className="h-8 w-3/4 rounded bg-[#F2F3F0]" />
                <div className="h-24 w-full rounded bg-[#F2F3F0]" />
              </div>
              <div className="lg:col-span-4 sahulat-card p-6 h-64 bg-white" />
            </div>
          ) : error || !service ? (
            <div className="mt-6">
              <EmptyState
                variant="error"
                title="Service not found"
                description={error || 'This service may no longer be available.'}
                actionLabel="Browse Services"
                onAction={() => navigate('/services')}
              />
            </div>
          ) : (
            <div className="mt-6 grid gap-8 lg:grid-cols-12">
              {/* Main Content */}
              <div className="lg:col-span-8 space-y-6">
                <div className="sahulat-card p-6 sm:p-8">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-[#E8F3EE] px-3.5 py-1 text-xs font-semibold text-[#064B36]">
                      {service.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#111815]">
                      <Star className="h-4 w-4 fill-[#C6A66B] text-[#C6A66B]" />
                      {Number(service.ratingAverage || 0).toFixed(1)} ({service.reviewCount || 0}{' '}
                      reviews)
                    </span>
                  </div>

                  <h1 className="mt-4 text-2xl font-extrabold text-[#064B36] sm:text-3xl">
                    {service.title}
                  </h1>
                  <p className="mt-3 text-base leading-relaxed text-[#52605A]">
                    {service.description}
                  </p>

                  <div className="mt-6 grid gap-3 sm:grid-cols-3">
                    <div className="rounded-xl bg-[#FAF9F5] p-3.5 border border-[#064B36]/5">
                      <span className="text-[11px] uppercase tracking-wider text-[#52605A]">
                        City
                      </span>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#111815]">
                        <MapPin className="h-4 w-4 text-[#087A50]" />
                        {service.city}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#FAF9F5] p-3.5 border border-[#064B36]/5">
                      <span className="text-[11px] uppercase tracking-wider text-[#52605A]">
                        Estimated Duration
                      </span>
                      <p className="mt-1 flex items-center gap-1.5 text-sm font-bold text-[#111815]">
                        <Clock className="h-4 w-4 text-[#087A50]" />
                        {service.durationMinutes} minutes
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#FAF9F5] p-3.5 border border-[#064B36]/5">
                      <span className="text-[11px] uppercase tracking-wider text-[#52605A]">
                        Areas Covered
                      </span>
                      <p className="mt-1 text-sm font-bold text-[#111815] truncate">
                        {(service.areas || []).join(', ') || service.city}
                      </p>
                    </div>
                  </div>

                  {service.includedItems?.length > 0 && (
                    <div className="mt-7 border-t border-[#F2F3F0] pt-6">
                      <h2 className="text-base font-bold text-[#111815]">What is included</h2>
                      <ul className="mt-3 space-y-2.5">
                        {service.includedItems.map((item) => (
                          <li
                            key={item}
                            className="flex items-start gap-2.5 text-sm text-[#52605A]"
                          >
                            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#087A50]" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  <div className="mt-7 border-t border-[#F2F3F0] pt-6">
                    <h2 className="text-base font-bold text-[#111815]">Available Time Slots</h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {(service.availableSlots || []).map((slot) => (
                        <span
                          key={slot}
                          className="inline-flex items-center gap-1.5 rounded-xl border border-[#064B36]/15 bg-[#FAF9F5] px-3.5 py-2 text-xs font-semibold text-[#064B36]"
                        >
                          <Calendar className="h-3.5 w-3.5 text-[#087A50]" />
                          {slot}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Reviews */}
                <div className="sahulat-card p-6 sm:p-8">
                  <h2 className="text-lg font-bold text-[#064B36]">
                    Customer Reviews ({reviews.length})
                  </h2>
                  {reviews.length === 0 ? (
                    <p className="mt-3 text-sm text-[#52605A]">
                      No customer reviews yet for this service. Book and leave the first verified
                      review after completion.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-4">
                      {reviews.map((rev) => (
                        <div
                          key={rev._id}
                          className="rounded-xl border border-[#064B36]/10 bg-[#FAF9F5] p-4"
                        >
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-bold text-[#111815]">
                              {rev.customer?.name || 'Verified Customer'}
                            </p>
                            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#064B36]">
                              <Star className="h-3.5 w-3.5 fill-[#C6A66B] text-[#C6A66B]" />
                              {rev.rating}.0
                            </span>
                          </div>
                          {rev.comment && (
                            <p className="mt-2 text-sm text-[#52605A]">{rev.comment}</p>
                          )}
                          <p className="mt-2 text-[11px] text-[#52605A]">
                            {formatDate(rev.createdAt)}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar Booking Box & Provider */}
              <aside className="lg:col-span-4 space-y-6">
                <div className="sahulat-card p-6 sticky top-24">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#52605A]">
                    Service Rate
                  </span>
                  <div className="mt-1 flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-[#064B36]">
                      {formatPrice(service.price)}
                    </span>
                    <span className="text-xs text-[#52605A]">
                      + {formatPrice(150)} platform fee
                    </span>
                  </div>
                  {currency !== 'PKR' && (
                    <p className="mt-1 text-[11px] text-[#52605A]">
                      Base rate: {formatPKR(service.price)} + {formatPKR(150)} fee (settled in PKR)
                    </p>
                  )}

                  <Link
                    to={`/book/${service._id}`}
                    className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#087A50] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#064B36]"
                  >
                    Book Now
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  {service.provider && (
                    <div className="mt-6 border-t border-[#F2F3F0] pt-5">
                      <p className="text-xs font-bold uppercase tracking-wider text-[#52605A]">
                        Assigned Provider
                      </p>
                      <div className="mt-3 flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#064B36] text-sm font-bold text-white">
                          {getInitials(service.provider.fullName)}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-bold text-[#111815]">
                              {service.provider.fullName}
                            </p>
                            <VerifiedBadge verified={service.provider.isVerified} compact />
                          </div>
                          <p className="text-xs text-[#52605A] truncate">
                            {service.provider.experienceYears} yrs exp •{' '}
                            {service.provider.completedJobs} jobs
                          </p>
                        </div>
                      </div>
                      <Link
                        to={`/providers/${service.provider._id}`}
                        className="mt-4 block w-full rounded-xl border border-[#064B36]/15 py-2.5 text-center text-xs font-semibold text-[#064B36] transition hover:bg-[#E8F3EE]"
                      >
                        View Provider Profile
                      </Link>
                    </div>
                  )}
                </div>
              </aside>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
