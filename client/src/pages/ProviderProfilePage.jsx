import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, MapPin, Star, Award } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ServiceCard from '../components/common/ServiceCard';
import { VerifiedBadge } from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import { providersApi } from '../api/endpoints';
import { getApiErrorMessage } from '../api/client';
import { formatDate, getInitials } from '../utils/formatters';

export default function ProviderProfilePage() {
  const { id } = useParams();
  const [provider, setProvider] = useState(null);
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await providersApi.getById(id);
        if (!active) return;
        setProvider(data.provider);
        setServices(data.services || []);
        setReviews(data.reviews || []);
      } catch (err) {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Could not load provider profile.'));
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
            Back to marketplace
          </Link>

          {loading ? (
            <div className="mt-6 sahulat-card p-8 animate-pulse space-y-4">
              <div className="h-16 w-16 rounded-2xl bg-[#F2F3F0]" />
              <div className="h-6 w-56 rounded bg-[#F2F3F0]" />
              <div className="h-4 w-full rounded bg-[#F2F3F0]" />
            </div>
          ) : error || !provider ? (
            <div className="mt-6">
              <EmptyState
                variant="error"
                title="Provider unavailable"
                description={error || 'Provider profile not found.'}
              />
            </div>
          ) : (
            <div className="mt-6 space-y-8">
              <div className="sahulat-card p-6 sm:p-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div className="flex h-18 w-18 shrink-0 items-center justify-center rounded-2xl bg-[#064B36] px-5 py-5 text-xl font-bold text-white">
                      {getInitials(provider.fullName)}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-2xl font-extrabold text-[#064B36]">
                          {provider.fullName}
                        </h1>
                        <VerifiedBadge verified={provider.isVerified} />
                      </div>
                      <p className="mt-1 text-sm font-semibold text-[#087A50]">
                        {provider.category} • {provider.headline}
                      </p>
                      <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#52605A]">
                        {provider.bio || 'Dedicated Sahulat specialist serving Pakistani homes.'}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 border-t border-[#F2F3F0] pt-6 sm:grid-cols-4">
                  <div className="rounded-xl bg-[#FAF9F5] p-3.5">
                    <span className="text-xs text-[#52605A]">Rating</span>
                    <p className="mt-1 flex items-center gap-1 text-base font-bold text-[#111815]">
                      <Star className="h-4 w-4 fill-[#C6A66B] text-[#C6A66B]" />
                      {Number(provider.ratingAverage || 0).toFixed(1)} ({provider.reviewCount})
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FAF9F5] p-3.5">
                    <span className="text-xs text-[#52605A]">Completed Jobs</span>
                    <p className="mt-1 flex items-center gap-1.5 text-base font-bold text-[#111815]">
                      <Briefcase className="h-4 w-4 text-[#087A50]" />
                      {provider.completedJobs}
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FAF9F5] p-3.5">
                    <span className="text-xs text-[#52605A]">Experience</span>
                    <p className="mt-1 flex items-center gap-1.5 text-base font-bold text-[#111815]">
                      <Award className="h-4 w-4 text-[#087A50]" />
                      {provider.experienceYears} years
                    </p>
                  </div>
                  <div className="rounded-xl bg-[#FAF9F5] p-3.5">
                    <span className="text-xs text-[#52605A]">Service City</span>
                    <p className="mt-1 flex items-center gap-1.5 text-base font-bold text-[#111815]">
                      <MapPin className="h-4 w-4 text-[#087A50]" />
                      {provider.city}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h2 className="text-xl font-extrabold text-[#064B36]">
                  Services by {provider.fullName}
                </h2>
                {services.length === 0 ? (
                  <p className="mt-3 text-sm text-[#52605A]">No active services listed yet.</p>
                ) : (
                  <div className="mt-4 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {services.map((s) => (
                      <ServiceCard key={s._id} service={{ ...s, provider }} />
                    ))}
                  </div>
                )}
              </div>

              <div className="sahulat-card p-6 sm:p-8">
                <h2 className="text-lg font-bold text-[#064B36]">Recent Reviews</h2>
                {reviews.length === 0 ? (
                  <p className="mt-3 text-sm text-[#52605A]">No reviews posted yet.</p>
                ) : (
                  <div className="mt-4 grid gap-4 md:grid-cols-2">
                    {reviews.map((rev) => (
                      <div
                        key={rev._id}
                        className="rounded-xl border border-[#064B36]/10 bg-[#FAF9F5] p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-bold text-[#111815]">
                            {rev.customer?.name || 'Customer'}
                          </span>
                          <span className="text-xs font-bold text-[#087A50]">
                            ★ {rev.rating}.0
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-[#52605A]">{rev.comment}</p>
                        <p className="mt-2 text-[11px] text-[#52605A]">
                          {formatDate(rev.createdAt)}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
