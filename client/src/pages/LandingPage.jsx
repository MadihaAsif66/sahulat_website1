import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  MapPin,
  Sparkles,
  Zap,
  Droplets,
  Wind,
  Stethoscope,
  Scissors,
  GraduationCap,
  Wrench,
  ShieldCheck,
  Clock,
  Wallet,
  Radio,
  CheckCircle2,
  ChevronDown,
  ArrowRight,
  Star,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import ProviderCard from '../components/common/ProviderCard';
import { ProviderCardSkeleton } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import Button from '../components/common/Button';
import { providersApi } from '../api/endpoints';
import { getApiErrorMessage } from '../api/client';
import { PAKISTAN_CITIES } from '../utils/i18n';
import { useLanguage } from '../context/LanguageContext';
import { useCurrency } from '../context/CurrencyContext';

const CATEGORY_CARDS = [
  { name: 'Home Cleaning', icon: Sparkles, desc: 'Deep sanitization & maid teams' },
  { name: 'Electrician', icon: Zap, desc: 'UPS, DB box & smart wiring' },
  { name: 'Plumbing', icon: Droplets, desc: 'Leaks, motors & bathroom fittings' },
  { name: 'AC Repair', icon: Wind, desc: 'Inverter jet wash & gas refill' },
  { name: 'Healthcare', icon: Stethoscope, desc: 'Home doctor visits & vitals' },
  { name: 'Beauty & Wellness', icon: Scissors, desc: 'Hygienic salon rituals at home' },
  { name: 'Tutoring', icon: GraduationCap, desc: 'O/A Level & FSc 1-on-1 coaching' },
  { name: 'Home Maintenance', icon: Wrench, desc: 'Carpentry, locks & handyman' },
];

const TESTIMONIALS = [
  {
    name: 'Mariam Zafar',
    city: 'DHA Phase 5, Lahore',
    service: 'Home Cleaning',
    quote:
      'Booking Ayesha’s team took less than two minutes. Seeing the live "On the way" status and paying cleanly through Sahulat Wallet made the entire experience effortless.',
  },
  {
    name: 'Fawad Alvi',
    city: 'Clifton, Karachi',
    service: 'AC Repair',
    quote:
      'No last-minute haggling. Upfront pricing, punctual arrival, and a proper digital receipt right inside my bookings history.',
  },
  {
    name: 'Nadia Hussain',
    city: 'F-7, Islamabad',
    service: 'Healthcare',
    quote:
      'Having a PMDC-verified physician visit my elderly mother at home gave our whole family peace of mind.',
  },
];

const FAQS = [
  {
    q: 'How does Sahulat verify service providers?',
    a: 'Every provider completes CNIC document onboarding and profile review before receiving the Verified badge on the marketplace.',
  },
  {
    q: 'Can I track my booking after confirming?',
    a: 'Yes. Every booking generates a unique tracking number (e.g. SHL-26A91F) with real-time Socket.IO status updates from Requested to Completed.',
  },
  {
    q: 'How does Sahulat Wallet work?',
    a: 'You can hold funds in your Sahulat Wallet (settled in PKR, viewable in your preferred currency), pay for bookings with idempotent duplicate-protection, and download itemized payment receipts.',
  },
  {
    q: 'Which Pakistani cities are currently supported?',
    a: 'Sahulat currently covers major neighborhoods in Lahore, Karachi, Islamabad, and Rawalpindi.',
  },
];

export default function LandingPage() {
  const { t } = useLanguage();
  const { formatPrice } = useCurrency();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [city, setCity] = useState('Lahore');
  const [providers, setProviders] = useState([]);
  const [loadingProviders, setLoadingProviders] = useState(true);
  const [providerError, setProviderError] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const loadFeaturedProviders = async () => {
    setLoadingProviders(true);
    setProviderError('');
    try {
      const { data } = await providersApi.list({ verified: 'true' });
      setProviders((data.providers || []).slice(0, 6));
    } catch (err) {
      setProviderError(getApiErrorMessage(err, 'Could not load verified providers.'));
    } finally {
      setLoadingProviders(false);
    }
  };

  useEffect(() => {
    loadFeaturedProviders();
  }, []);

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    if (city && city !== 'All Cities') params.set('city', city);
    navigate(`/services?${params.toString()}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5]">
      <Navbar />

      <main className="flex-1 page-enter">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-[#064B36]/10 bg-[#FAF9F5]">
          <div className="sahulat-container py-14 lg:py-20">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#087A50]/20 bg-[#E8F3EE] px-4 py-1.5 text-xs font-semibold text-[#064B36]">
                  <ShieldCheck className="h-4 w-4 text-[#087A50]" />
                  <span>{t.hero.badge}</span>
                </div>

                <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-[#064B36] sm:text-5xl lg:text-[3.5rem] lg:leading-[1.08]">
                  {t.hero.title}
                </h1>

                <p className="mt-5 max-w-xl text-base leading-relaxed text-[#52605A] sm:text-lg">
                  {t.hero.subtitle}
                </p>

                <form
                  onSubmit={handleHeroSearch}
                  className="mt-8 rounded-2xl border border-[#064B36]/15 bg-white p-2.5 shadow-card sm:flex sm:items-center sm:gap-2"
                >
                  <div className="flex flex-1 items-center gap-2.5 px-3 py-2">
                    <Search className="h-4 w-4 shrink-0 text-[#087A50]" />
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      placeholder={t.hero.searchPlaceholder}
                      className="w-full bg-transparent text-sm text-[#111815] placeholder:text-[#52605A]/70 focus:outline-none"
                    />
                  </div>

                  <div className="h-px bg-[#F2F3F0] sm:h-7 sm:w-px" />

                  <div className="flex items-center gap-2 px-3 py-2 sm:w-44">
                    <MapPin className="h-4 w-4 shrink-0 text-[#087A50]" />
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      aria-label={t.hero.locationPlaceholder}
                      className="w-full bg-transparent text-sm font-medium text-[#111815] focus:outline-none"
                    >
                      {PAKISTAN_CITIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Button type="submit" size="md" className="w-full sm:w-auto shrink-0">
                    {t.hero.searchBtn}
                  </Button>
                </form>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#064B36] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#087A50]"
                  >
                    {t.hero.ctaPrimary}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/register?role=provider"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#064B36]/20 bg-white px-5 py-3 text-sm font-semibold text-[#064B36] transition hover:border-[#087A50] hover:bg-[#E8F3EE]"
                  >
                    {t.hero.ctaSecondary}
                  </Link>
                </div>

                <div className="mt-8 flex flex-wrap items-center gap-6 text-xs font-semibold text-[#52605A]">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#087A50]" />
                    CNIC-Checked Specialists
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#087A50]" />
                    Upfront Multi-Currency Display
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#087A50]" />
                    Real-Time Job Tracking
                  </span>
                </div>
              </div>

              {/* Architectural visual composition */}
              <div className="lg:col-span-5">
                <div className="relative rounded-3xl border border-[#064B36]/15 bg-white p-6 shadow-elevated">
                  <div className="flex items-center justify-between border-b border-[#F2F3F0] pb-4">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-widest text-[#C6A66B]">
                        Live Booking Preview
                      </span>
                      <p className="mt-0.5 text-sm font-bold text-[#064B36]">
                        Tracking #SHL-26A91F
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8F3EE] px-3 py-1 text-xs font-semibold text-[#087A50]">
                      <span className="h-2 w-2 rounded-full bg-[#087A50] animate-pulse" />
                      On the way
                    </span>
                  </div>

                  <div className="mt-5 space-y-3.5">
                    <div className="flex items-center justify-between rounded-2xl bg-[#FAF9F5] p-4 border border-[#064B36]/5">
                      <div>
                        <p className="text-xs text-[#52605A]">Service</p>
                        <p className="text-sm font-bold text-[#111815]">
                          Complete Deep Home Cleaning
                        </p>
                        <p className="mt-0.5 text-xs text-[#52605A]">
                          DHA Phase 5, Lahore • 11:30 AM
                        </p>
                      </div>
                      <span className="text-sm font-extrabold text-[#064B36]">{formatPrice(3200)}</span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-2xl border border-[#064B36]/10 p-3.5">
                        <div className="flex items-center gap-1 text-xs font-semibold text-[#064B36]">
                          <Star className="h-3.5 w-3.5 fill-[#C6A66B] text-[#C6A66B]" />
                          4.9 Average Rating
                        </div>
                        <p className="mt-1 text-xs text-[#52605A]">Verified specialists</p>
                      </div>
                      <div className="rounded-2xl border border-[#064B36]/10 p-3.5">
                        <div className="flex items-center gap-1 text-xs font-semibold text-[#064B36]">
                          <Wallet className="h-3.5 w-3.5 text-[#087A50]" />
                          Sahulat Wallet
                        </div>
                        <p className="mt-1 text-xs text-[#52605A]">Idempotent receipts</p>
                      </div>
                    </div>

                    <div className="rounded-2xl bg-[#064B36] p-4 text-white">
                      <div className="flex items-center justify-between text-xs text-white/75">
                        <span>Everything You Need</span>
                        <span className="text-[#C6A66B] font-semibold">One Simple Platform</span>
                      </div>
                      <div className="mt-3 grid grid-cols-4 gap-2 text-center text-[11px] font-semibold">
                        <span className="rounded-lg bg-white/10 py-1.5">Requested</span>
                        <span className="rounded-lg bg-white/10 py-1.5">Accepted</span>
                        <span className="rounded-lg bg-[#087A50] py-1.5 ring-1 ring-[#C6A66B]">
                          On Way
                        </span>
                        <span className="rounded-lg bg-white/5 py-1.5 text-white/60">Done</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Popular Categories */}
        <section className="py-16 bg-white border-b border-[#064B36]/10">
          <div className="sahulat-container">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#087A50]">
                  8 Core Categories
                </span>
                <h2 className="mt-1.5 text-2xl font-extrabold text-[#064B36] sm:text-3xl">
                  {t.sections.categoriesTitle}
                </h2>
                <p className="mt-2 text-sm text-[#52605A]">{t.sections.categoriesSub}</p>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#087A50] hover:text-[#064B36]"
              >
                View all services
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {CATEGORY_CARDS.map((cat) => {
                const Icon = cat.icon;
                return (
                  <Link
                    key={cat.name}
                    to={`/services?category=${encodeURIComponent(cat.name)}`}
                    className="group rounded-2xl border border-[#064B36]/10 bg-[#FAF9F5] p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#087A50]/40 hover:bg-white hover:shadow-card"
                  >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F3EE] text-[#087A50] transition group-hover:bg-[#087A50] group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#111815]">{cat.name}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#52605A]">{cat.desc}</p>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Featured Verified Providers */}
        <section className="py-16 bg-[#FAF9F5]">
          <div className="sahulat-container">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="text-xs font-bold uppercase tracking-widest text-[#C6A66B]">
                  Trusted Professionals
                </span>
                <h2 className="mt-1.5 text-2xl font-extrabold text-[#064B36] sm:text-3xl">
                  {t.sections.providersTitle}
                </h2>
                <p className="mt-2 text-sm text-[#52605A]">{t.sections.providersSub}</p>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#087A50] hover:text-[#064B36]"
              >
                Explore all providers
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-9">
              {loadingProviders ? (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {[1, 2, 3].map((i) => (
                    <ProviderCardSkeleton key={i} />
                  ))}
                </div>
              ) : providerError ? (
                <EmptyState
                  variant="error"
                  title="Providers unavailable"
                  description={providerError}
                  actionLabel="Retry"
                  onAction={loadFeaturedProviders}
                />
              ) : providers.length === 0 ? (
                <EmptyState
                  title="No verified providers yet"
                  description="Run the database seed script or onboard new providers to feature them here."
                  actionLabel="Browse Services"
                  onAction={() => navigate('/services')}
                />
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {providers.map((provider) => (
                    <ProviderCard key={provider._id} provider={provider} />
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* How Sahulat Works */}
        <section id="how-it-works" className="py-16 bg-white border-y border-[#064B36]/10">
          <div className="sahulat-container">
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-[#087A50]">
                3 Simple Steps
              </span>
              <h2 className="mt-2 text-2xl font-extrabold text-[#064B36] sm:text-3xl">
                {t.sections.howTitle}
              </h2>
            </div>

            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  step: '01',
                  title: 'Choose a Verified Service',
                  desc: 'Compare transparent pricing in your preferred currency, service durations, and customer reviews by neighborhood.',
                },
                {
                  step: '02',
                  title: 'Pick Date, Slot & Address',
                  desc: 'Schedule at your convenience using saved household addresses and optional notes.',
                },
                {
                  step: '03',
                  title: 'Track Live & Pay Securely',
                  desc: 'Follow real-time progress via Socket.IO and pay cleanly through Sahulat Wallet or cash.',
                },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-2xl border border-[#064B36]/10 bg-[#FAF9F5] p-6"
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#087A50] text-sm font-extrabold text-white">
                    {item.step}
                  </span>
                  <h3 className="mt-4 text-lg font-bold text-[#111815]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#52605A]">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Why Choose Sahulat & App Features */}
        <section className="py-16 bg-[#FAF9F5]">
          <div className="sahulat-container">
            <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C6A66B]">
                  Designed For Pakistan
                </span>
                <h2 className="mt-2 text-2xl font-extrabold text-[#064B36] sm:text-3xl">
                  {t.sections.whyTitle}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#52605A]">
                  Built from the ground up with real-time transparency, clear multi-currency pricing display, and
                  accountability for both households and skilled professionals.
                </p>
                <div className="mt-6">
                  <Link
                    to="/services"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#087A50] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#064B36]"
                  >
                    Book Your First Service
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
                {[
                  {
                    icon: ShieldCheck,
                    title: 'CNIC & Skill Onboarding',
                    desc: 'Providers submit CNIC & trade documentation before receiving verification badges.',
                  },
                  {
                    icon: Radio,
                    title: 'Socket.IO Live Lifecycle',
                    desc: 'Watch bookings move in real time from Requested to Accepted, On the Way, and Completed.',
                  },
                  {
                    icon: Wallet,
                    title: 'Idempotent Wallet Ledger',
                    desc: 'Atomic balance deductions with unique idempotency keys and downloadable receipts.',
                  },
                  {
                    icon: Clock,
                    title: 'Saved Home Addresses',
                    desc: 'Save Lahore, Karachi, or Islamabad addresses once for one-tap repeat bookings.',
                  },
                ].map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <div key={feature.title} className="sahulat-card p-5">
                      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F3EE] text-[#087A50]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="mt-4 text-base font-bold text-[#111815]">{feature.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#52605A]">{feature.desc}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-16 bg-white border-y border-[#064B36]/10">
          <div className="sahulat-container">
            <h2 className="text-center text-2xl font-extrabold text-[#064B36] sm:text-3xl">
              {t.sections.testimonialsTitle}
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((item) => (
                <div
                  key={item.name}
                  className="rounded-2xl border border-[#064B36]/10 bg-[#FAF9F5] p-6"
                >
                  <div className="flex items-center gap-1 text-[#C6A66B]">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star key={n} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#111815]">“{item.quote}”</p>
                  <div className="mt-5 border-t border-[#064B36]/10 pt-3">
                    <p className="text-sm font-bold text-[#064B36]">{item.name}</p>
                    <p className="text-xs text-[#52605A]">
                      {item.city} • {item.service}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Become a Provider CTA */}
        <section className="py-16 bg-[#FAF9F5]">
          <div className="sahulat-container">
            <div className="rounded-3xl bg-[#064B36] px-6 py-12 text-white sm:px-12 lg:flex lg:items-center lg:justify-between">
              <div className="max-w-xl">
                <span className="text-xs font-bold uppercase tracking-widest text-[#C6A66B]">
                  Grow Your Income
                </span>
                <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">
                  Are you a skilled technician, tutor, beautician, or specialist?
                </h2>
                <p className="mt-3 text-sm text-white/80">
                  Join Sahulat’s verified provider network, manage incoming bookings, track your
                  earnings, and build lasting trust with families in your city.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3 lg:mt-0">
                <Link
                  to="/register?role=provider"
                  className="rounded-xl bg-[#C6A66B] px-6 py-3.5 text-sm font-bold text-[#111815] transition hover:bg-[#b59355]"
                >
                  Join as a Provider
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 bg-white border-t border-[#064B36]/10">
          <div className="sahulat-container max-w-3xl">
            <h2 className="text-center text-2xl font-extrabold text-[#064B36] sm:text-3xl">
              {t.sections.faqTitle}
            </h2>
            <div className="mt-8 space-y-3">
              {FAQS.map((faq, index) => {
                const isOpen = openFaq === index;
                return (
                  <div
                    key={faq.q}
                    className="rounded-2xl border border-[#064B36]/10 bg-[#FAF9F5] overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? -1 : index)}
                      className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-bold text-[#111815]"
                    >
                      <span>{faq.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 text-[#087A50] transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-[#064B36]/10 bg-white px-5 py-4 text-sm text-[#52605A]">
                        {faq.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
