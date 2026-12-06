import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, MapPin, SlidersHorizontal, X } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ServiceCard from '../components/common/ServiceCard';
import { ServiceCardSkeleton } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import { servicesApi } from '../api/endpoints';
import { getApiErrorMessage } from '../api/client';
import { PAKISTAN_CITIES, SERVICE_CATEGORIES } from '../utils/i18n';
import { useCurrency } from '../context/CurrencyContext';

export default function ServicesPage() {
  const { currency } = useCurrency();
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [city, setCity] = useState(searchParams.get('city') || 'All Cities');
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await servicesApi.list({
        search: search.trim() || undefined,
        category: category !== 'All' ? category : undefined,
        city: city !== 'All Cities' ? city : undefined,
        sort,
      });
      setServices(data.services || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to fetch services.'));
    } finally {
      setLoading(false);
    }
  }, [search, category, city, sort]);

  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

  useEffect(() => {
    const next = new URLSearchParams();
    if (search.trim()) next.set('search', search.trim());
    if (category !== 'All') next.set('category', category);
    if (city !== 'All Cities') next.set('city', city);
    if (sort !== 'featured') next.set('sort', sort);
    setSearchParams(next, { replace: true });
  }, [search, category, city, sort, setSearchParams]);

  const clearFilters = () => {
    setSearch('');
    setCategory('All');
    setCity('All Cities');
    setSort('featured');
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5]">
      <Navbar />

      <main className="flex-1 py-10 page-enter">
        <div className="sahulat-container">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#087A50]">
                SAHULAT Marketplace
              </span>
              <h1 className="mt-1 text-3xl font-extrabold text-[#064B36]">
                Browse Everyday Services
              </h1>
              <p className="mt-1 text-sm text-[#52605A]">
                Transparent pricing in <strong>{currency}</strong> from CNIC-verified Pakistani professionals.
              </p>
            </div>
            <p className="text-xs font-semibold text-[#52605A]">
              Showing <span className="text-[#064B36]">{services.length}</span> services
            </p>
          </div>

          {/* Search & Filter Bar */}
          <div className="mt-7 sahulat-card p-4 sm:p-5">
            <div className="grid gap-3 md:grid-cols-12">
              <div className="relative md:col-span-5">
                <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#087A50]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search service, neighborhood, or keyword..."
                  className="sahulat-input pl-10"
                />
              </div>

              <div className="relative md:col-span-3">
                <MapPin className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#087A50]" />
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="sahulat-input pl-10"
                >
                  {PAKISTAN_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="relative md:col-span-3">
                <SlidersHorizontal className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#087A50]" />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  className="sahulat-input pl-10"
                >
                  <option value="featured">Sort: Featured</option>
                  <option value="rating">Sort: Highest Rated</option>
                  <option value="price_asc">Sort: Price Low to High</option>
                  <option value="price_desc">Sort: Price High to Low</option>
                </select>
              </div>

              <div className="md:col-span-1 flex items-center justify-end">
                <button
                  type="button"
                  onClick={clearFilters}
                  title="Reset filters"
                  className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-[#064B36]/15 bg-[#FAF9F5] text-xs font-semibold text-[#52605A] transition hover:text-[#064B36]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {['All', ...SERVICE_CATEGORIES].map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#087A50] text-white'
                        : 'bg-[#F2F3F0] text-[#52605A] hover:bg-[#E8F3EE] hover:text-[#064B36]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Results */}
          <div className="mt-8">
            {loading ? (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <ServiceCardSkeleton key={n} />
                ))}
              </div>
            ) : error ? (
              <EmptyState
                variant="error"
                title="Unable to load services"
                description={error}
                actionLabel="Retry"
                onAction={fetchServices}
              />
            ) : services.length === 0 ? (
              <EmptyState
                title="No matching services found"
                description="Try clearing your city filter or searching a broader category."
                actionLabel="Reset Filters"
                onAction={clearFilters}
              />
            ) : (
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {services.map((service) => (
                  <ServiceCard key={service._id} service={service} />
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
