import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileCheck2,
  LayoutDashboard,
  LogOut,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  Upload,
  User,
  Wallet,
} from 'lucide-react';
import Logo from '../components/common/Logo';
import Button from '../components/common/Button';
import { StatusBadge, VerifiedBadge } from '../components/common/Badge';
import EmptyState from '../components/common/EmptyState';
import { bookingsApi, providersApi, servicesApi, userApi } from '../api/endpoints';
import { getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useSocket } from '../hooks/useSocket';
import { formatDateTime, formatPKR } from '../utils/formatters';
import { SERVICE_CATEGORIES } from '../utils/i18n';

const SIDEBAR_ITEMS = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'jobs', label: 'My Jobs', icon: Briefcase },
  { id: 'applications', label: 'Applications', icon: FileCheck2 },
  { id: 'availability', label: 'Availability', icon: CalendarClock },
  { id: 'earnings', label: 'Earnings', icon: Wallet },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'profile', label: 'Profile', icon: User },
];

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const ALL_SLOTS = [
  '09:00 AM - 11:00 AM',
  '11:30 AM - 01:30 PM',
  '02:30 PM - 04:30 PM',
  '05:00 PM - 07:00 PM',
];

export default function ProviderDashboardPage() {
  const { user, logout, refreshUser } = useAuth();
  const { currency, formatPrice } = useCurrency();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyBookingId, setBusyBookingId] = useState('');

  // Onboarding form state
  const [onboardName, setOnboardName] = useState(user?.name || '');
  const [onboardEmail, setOnboardEmail] = useState(user?.email || '');
  const [onboardPhone, setOnboardPhone] = useState(user?.phone || '');
  const [cnicNumber, setCnicNumber] = useState('');
  const [cnicFront, setCnicFront] = useState(null);
  const [cnicBack, setCnicBack] = useState(null);
  const [certificate, setCertificate] = useState(null);
  const [submittingOnboard, setSubmittingOnboard] = useState(false);

  // Availability & Profile state
  const [availDays, setAvailDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
  const [availSlots, setAvailSlots] = useState(ALL_SLOTS);
  const [isAvailable, setIsAvailable] = useState(true);
  const [headline, setHeadline] = useState('');
  const [bio, setBio] = useState('');
  const [city, setCity] = useState('Lahore');
  const [startingPrice, setStartingPrice] = useState(1500);
  const [savingProfile, setSavingProfile] = useState(false);

  // New Service state
  const [svcTitle, setSvcTitle] = useState('');
  const [svcCategory, setSvcCategory] = useState('Home Cleaning');
  const [svcPrice, setSvcPrice] = useState('2500');
  const [svcShort, setSvcShort] = useState('');
  const [svcDesc, setSvcDesc] = useState('');
  const [creatingSvc, setCreatingSvc] = useState(false);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await providersApi.myDashboard();
      setDashboard(data);
      const p = data.provider;
      if (p) {
        setOnboardName(p.fullName || user?.name || '');
        setCnicNumber(p.cnicNumber || '');
        setHeadline(p.headline || '');
        setBio(p.bio || '');
        setCity(p.city || 'Lahore');
        setStartingPrice(p.startingPrice || 1500);
        setSvcCategory(p.category || 'Home Cleaning');
        if (p.availability) {
          setAvailDays(p.availability.days || WEEKDAYS);
          setAvailSlots(p.availability.slots || ALL_SLOTS);
          setIsAvailable(p.availability.isAvailable !== false);
        }
      }
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load provider dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [user?.name]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  useSocket({
    providerId: dashboard?.provider?._id,
    onBookingUpdate: () => {
      loadDashboard();
    },
    onNotification: () => {
      loadDashboard();
    },
  });

  const handleStatusChange = async (bookingId, nextStatus) => {
    setBusyBookingId(bookingId);
    setError('');
    setNotice('');
    try {
      await bookingsApi.updateStatus(bookingId, { status: nextStatus });
      setNotice(`Job updated to "${nextStatus}". Live update broadcast to customer.`);
      await loadDashboard();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update booking status.'));
    } finally {
      setBusyBookingId('');
    }
  };

  const handleOnboardingSubmit = async (e) => {
    e.preventDefault();
    setSubmittingOnboard(true);
    setError('');
    setNotice('');
    try {
      const formData = new FormData();
      formData.append('fullName', onboardName);
      formData.append('email', onboardEmail);
      formData.append('phone', onboardPhone);
      formData.append('cnicNumber', cnicNumber);
      if (cnicFront) formData.append('cnicFront', cnicFront);
      if (cnicBack) formData.append('cnicBack', cnicBack);
      if (certificate) formData.append('certificate', certificate);

      const { data } = await providersApi.submitOnboarding(formData);
      setNotice(data.message);
      await Promise.all([loadDashboard(), refreshUser()]);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to submit verification documents.'));
    } finally {
      setSubmittingOnboard(false);
    }
  };

  const handleSaveAvailabilityAndProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setError('');
    setNotice('');
    try {
      await providersApi.updateMyProfile({
        headline,
        bio,
        city,
        startingPrice: Number(startingPrice),
        availability: {
          isAvailable,
          days: availDays,
          slots: availSlots,
        },
      });
      setNotice('Provider settings and availability saved.');
      await loadDashboard();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not save settings.'));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCreateService = async (e) => {
    e.preventDefault();
    setCreatingSvc(true);
    setError('');
    setNotice('');
    try {
      await servicesApi.create({
        title: svcTitle,
        category: svcCategory,
        price: Number(svcPrice),
        city,
        shortDescription: svcShort,
        description: svcDesc,
        availableSlots: availSlots,
      });
      setSvcTitle('');
      setSvcShort('');
      setSvcDesc('');
      setNotice('New service published to the SAHULAT marketplace.');
      await loadDashboard();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not publish service.'));
    } finally {
      setCreatingSvc(false);
    }
  };

  const handleMarkNotificationsRead = async () => {
    try {
      await userApi.markNotificationRead('all');
      await loadDashboard();
    } catch {
      // non-fatal
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const toggleDay = (day) => {
    setAvailDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]
    );
  };

  const toggleSlot = (slot) => {
    setAvailSlots((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  const getNextAction = (status) => {
    switch (status) {
      case 'Requested':
        return { label: 'Accept Job', status: 'Accepted' };
      case 'Accepted':
        return { label: 'Mark On the Way', status: 'On the way' };
      case 'On the way':
        return { label: 'Start Work', status: 'In Progress' };
      case 'In Progress':
        return { label: 'Mark Completed', status: 'Completed' };
      default:
        return null;
    }
  };

  const stats = dashboard?.stats || {};
  const provider = dashboard?.provider;
  const bookings = dashboard?.bookings || [];
  const notifications = dashboard?.notifications || [];
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="min-h-screen bg-[#FAF9F5] lg:flex">
      {/* Sidebar */}
      <aside className="border-b border-[#064B36]/10 bg-[#064B36] text-white lg:w-68 lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <Logo dark to="/" />
        </div>

        <div className="p-4">
          <div className="mb-4 rounded-2xl bg-white/10 p-3.5">
            <p className="text-xs text-white/70">Provider Workspace</p>
            <p className="mt-0.5 truncate text-sm font-bold">{user?.name}</p>
            <div className="mt-2">
              {provider?.isVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#087A50] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  <ShieldCheck className="h-3 w-3 text-[#C6A66B]" />
                  Verified Provider
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#C6A66B]/20 px-2.5 py-0.5 text-[11px] font-semibold text-[#C6A66B]">
                  <ShieldAlert className="h-3 w-3" />
                  {provider?.verificationStatus || 'pending'}
                </span>
              )}
            </div>
          </div>

          <nav className="flex gap-1 overflow-x-auto lg:flex-col">
            {SIDEBAR_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                    active
                      ? 'bg-[#087A50] text-white font-semibold'
                      : 'text-white/80 hover:bg-white/10 hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </span>
                  {item.id === 'notifications' && unreadCount > 0 && (
                    <span className="ml-2 rounded-full bg-[#C6A66B] px-2 py-0.5 text-[10px] font-bold text-[#111815]">
                      {unreadCount}
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={handleLogout}
              className="mt-2 flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-200 transition hover:bg-rose-500/20"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </nav>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 p-5 sm:p-8 lg:p-10 page-enter">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#087A50]">
                SAHULAT Partner Console
              </span>
              <h1 className="mt-1 text-2xl font-extrabold text-[#064B36] capitalize">
                {activeTab === 'applications' ? 'CNIC & Verification Onboarding' : activeTab}
              </h1>
            </div>
            <Link
              to="/services"
              className="rounded-xl border border-[#064B36]/20 bg-white px-4 py-2 text-xs font-semibold text-[#064B36] hover:bg-[#E8F3EE]"
            >
              View Public Marketplace
            </Link>
          </div>

          {notice && (
            <div className="rounded-xl border border-[#087A50]/25 bg-[#E8F3EE] px-4 py-3 text-sm font-medium text-[#064B36]">
              {notice}
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="sahulat-card p-8 animate-pulse space-y-4">
              <div className="h-8 w-52 rounded bg-[#F2F3F0]" />
              <div className="h-32 w-full rounded bg-[#F2F3F0]" />
            </div>
          ) : (
            <>
              {/* OVERVIEW */}
              {activeTab === 'overview' && (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {[
                      { label: 'Total Jobs', value: stats.totalJobs ?? 0, icon: Briefcase },
                      { label: 'Pending Jobs', value: stats.pendingJobs ?? 0, icon: Clock },
                      {
                        label: 'Completed Jobs',
                        value: stats.completedJobs ?? 0,
                        icon: CheckCircle2,
                      },
                      {
                        label: 'Earnings Summary',
                        value: formatPrice(stats.totalEarnings ?? 0),
                        icon: Wallet,
                      },
                    ].map((kpi) => {
                      const Icon = kpi.icon;
                      return (
                        <div key={kpi.label} className="sahulat-card p-5">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-[#52605A]">
                              {kpi.label}
                            </span>
                            <Icon className="h-4 w-4 text-[#087A50]" />
                          </div>
                          <p className="mt-2 text-2xl font-extrabold text-[#064B36]">
                            {kpi.value}
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  <div className="grid gap-6 lg:grid-cols-12">
                    <div className="lg:col-span-7 sahulat-card p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-bold text-[#064B36]">Recent Bookings</h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab('jobs')}
                          className="text-xs font-semibold text-[#087A50] hover:underline"
                        >
                          Manage all
                        </button>
                      </div>
                      {bookings.length === 0 ? (
                        <p className="text-sm text-[#52605A]">
                          No booking requests yet. Publish a service or complete onboarding.
                        </p>
                      ) : (
                        <div className="divide-y divide-[#F2F3F0]">
                          {bookings.slice(0, 5).map((b) => (
                            <div
                              key={b._id}
                              className="flex flex-wrap items-center justify-between gap-3 py-3"
                            >
                              <div>
                                <p className="text-sm font-bold text-[#111815]">
                                  {b.service?.title}
                                </p>
                                <p className="text-xs text-[#52605A]">
                                  {b.customer?.name} • {b.scheduledDate} • {b.trackingNumber}
                                </p>
                              </div>
                              <StatusBadge status={b.status} />
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="lg:col-span-5 sahulat-card p-6">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-base font-bold text-[#064B36]">Job Notifications</h2>
                        <button
                          type="button"
                          onClick={() => setActiveTab('notifications')}
                          className="text-xs font-semibold text-[#087A50] hover:underline"
                        >
                          View all
                        </button>
                      </div>
                      {notifications.length === 0 ? (
                        <p className="text-sm text-[#52605A]">All caught up.</p>
                      ) : (
                        <div className="space-y-3">
                          {notifications.slice(0, 4).map((n) => (
                            <div
                              key={n._id}
                              className="rounded-xl border border-[#064B36]/10 bg-[#FAF9F5] p-3"
                            >
                              <p className="text-xs font-bold text-[#064B36]">{n.title}</p>
                              <p className="mt-0.5 text-xs text-[#52605A]">{n.message}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* MY JOBS */}
              {activeTab === 'jobs' && (
                <div className="space-y-4">
                  {bookings.length === 0 ? (
                    <EmptyState
                      title="No jobs assigned yet"
                      description="Once customers book your services, incoming requests appear here with real-time lifecycle controls."
                    />
                  ) : (
                    bookings.map((b) => {
                      const nextAction = getNextAction(b.status);
                      return (
                        <div
                          key={b._id}
                          className="sahulat-card p-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold text-[#087A50]">
                                {b.trackingNumber}
                              </span>
                              <StatusBadge status={b.status} />
                            </div>
                            <h3 className="mt-1.5 text-base font-bold text-[#111815]">
                              {b.service?.title}
                            </h3>
                            <p className="mt-1 text-xs text-[#52605A]">
                              Customer: <strong>{b.customer?.name}</strong> ({b.customer?.phone})
                              • {b.address?.street}, {b.address?.area}, {b.address?.city}
                            </p>
                            <p className="mt-1 text-xs text-[#52605A]">
                              Slot: {b.scheduledDate} • {b.timeSlot} • Earnings:{' '}
                              <strong className="text-[#064B36]">{formatPrice(b.price)}</strong>
                            </p>
                          </div>

                          <div className="flex flex-wrap gap-2">
                            {nextAction && (
                              <Button
                                size="sm"
                                loading={busyBookingId === b._id}
                                onClick={() => handleStatusChange(b._id, nextAction.status)}
                              >
                                {nextAction.label}
                              </Button>
                            )}
                            {['Requested', 'Accepted'].includes(b.status) && (
                              <Button
                                size="sm"
                                variant="outline"
                                loading={busyBookingId === b._id}
                                onClick={() => handleStatusChange(b._id, 'Cancelled')}
                                className="text-rose-600"
                              >
                                Decline
                              </Button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              )}

              {/* APPLICATIONS / ONBOARDING */}
              {activeTab === 'applications' && (
                <div className="grid gap-6 lg:grid-cols-12">
                  <form
                    onSubmit={handleOnboardingSubmit}
                    className="lg:col-span-7 sahulat-card p-6 space-y-4"
                  >
                    <div className="flex items-center justify-between border-b border-[#F2F3F0] pb-3">
                      <h2 className="text-base font-bold text-[#064B36]">
                        CNIC & Verification Submission
                      </h2>
                      <VerifiedBadge verified={provider?.isVerified} />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="sahulat-label">Full Name (As on CNIC)</label>
                        <input
                          type="text"
                          value={onboardName}
                          onChange={(e) => setOnboardName(e.target.value)}
                          className="sahulat-input"
                          required
                        />
                      </div>
                      <div>
                        <label className="sahulat-label">Email Address</label>
                        <input
                          type="email"
                          value={onboardEmail}
                          onChange={(e) => setOnboardEmail(e.target.value)}
                          className="sahulat-input"
                          required
                        />
                      </div>
                      <div>
                        <label className="sahulat-label">Phone Number</label>
                        <input
                          type="text"
                          value={onboardPhone}
                          onChange={(e) => setOnboardPhone(e.target.value)}
                          placeholder="+92 300 1234567"
                          className="sahulat-input"
                          required
                        />
                      </div>
                      <div>
                        <label className="sahulat-label">CNIC Number</label>
                        <input
                          type="text"
                          value={cnicNumber}
                          onChange={(e) => setCnicNumber(e.target.value)}
                          placeholder="35202-1234567-1"
                          className="sahulat-input"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-3">
                      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#087A50]/40 bg-[#FAF9F5] p-4 text-center hover:bg-[#E8F3EE]">
                        <Upload className="h-5 w-5 text-[#087A50]" />
                        <span className="mt-2 text-xs font-bold text-[#064B36]">CNIC Front</span>
                        <span className="mt-0.5 text-[11px] text-[#52605A] truncate max-w-full">
                          {cnicFront ? cnicFront.name : 'JPG/PNG/PDF'}
                        </span>
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          onChange={(e) => setCnicFront(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                      </label>

                      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#087A50]/40 bg-[#FAF9F5] p-4 text-center hover:bg-[#E8F3EE]">
                        <Upload className="h-5 w-5 text-[#087A50]" />
                        <span className="mt-2 text-xs font-bold text-[#064B36]">CNIC Back</span>
                        <span className="mt-0.5 text-[11px] text-[#52605A] truncate max-w-full">
                          {cnicBack ? cnicBack.name : 'JPG/PNG/PDF'}
                        </span>
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          onChange={(e) => setCnicBack(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                      </label>

                      <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-[#087A50]/40 bg-[#FAF9F5] p-4 text-center hover:bg-[#E8F3EE]">
                        <Upload className="h-5 w-5 text-[#087A50]" />
                        <span className="mt-2 text-xs font-bold text-[#064B36]">Certificate</span>
                        <span className="mt-0.5 text-[11px] text-[#52605A] truncate max-w-full">
                          {certificate ? certificate.name : 'Optional'}
                        </span>
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          onChange={(e) => setCertificate(e.target.files?.[0] || null)}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <Button type="submit" loading={submittingOnboard} className="w-full">
                      Submit Verification Documents
                    </Button>
                  </form>

                  <form
                    onSubmit={handleCreateService}
                    className="lg:col-span-5 sahulat-card p-6 space-y-4"
                  >
                    <div className="flex items-center gap-2 border-b border-[#F2F3F0] pb-3">
                      <PlusCircle className="h-5 w-5 text-[#087A50]" />
                      <h2 className="text-base font-bold text-[#064B36]">Publish New Service</h2>
                    </div>

                    <div>
                      <label className="sahulat-label">Service Title</label>
                      <input
                        type="text"
                        value={svcTitle}
                        onChange={(e) => setSvcTitle(e.target.value)}
                        placeholder="e.g. Split AC Master Jet Wash"
                        className="sahulat-input"
                        required
                      />
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="sahulat-label">Category</label>
                        <select
                          value={svcCategory}
                          onChange={(e) => setSvcCategory(e.target.value)}
                          className="sahulat-input"
                        >
                          {SERVICE_CATEGORIES.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="sahulat-label">Price (PKR)</label>
                        <input
                          type="number"
                          min={100}
                          value={svcPrice}
                          onChange={(e) => setSvcPrice(e.target.value)}
                          className="sahulat-input"
                          required
                        />
                        {currency !== 'PKR' && Number(svcPrice) > 0 && (
                          <p className="mt-1 text-[11px] text-[#087A50]">
                            ≈ {formatPrice(Number(svcPrice))}
                          </p>
                        )}
                      </div>
                    </div>
                    <div>
                      <label className="sahulat-label">Short Summary</label>
                      <input
                        type="text"
                        value={svcShort}
                        onChange={(e) => setSvcShort(e.target.value)}
                        placeholder="One-line overview for marketplace card"
                        className="sahulat-input"
                        required
                      />
                    </div>
                    <div>
                      <label className="sahulat-label">Detailed Description</label>
                      <textarea
                        rows={3}
                        value={svcDesc}
                        onChange={(e) => setSvcDesc(e.target.value)}
                        placeholder="Explain scope, tools, and guarantee..."
                        className="sahulat-input"
                        required
                      />
                    </div>
                    <Button type="submit" loading={creatingSvc} className="w-full">
                      Publish Service
                    </Button>
                  </form>
                </div>
              )}

              {/* AVAILABILITY */}
              {activeTab === 'availability' && (
                <form
                  onSubmit={handleSaveAvailabilityAndProfile}
                  className="sahulat-card p-6 space-y-6 max-w-3xl"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-bold text-[#064B36]">
                        Accepting New Bookings
                      </h2>
                      <p className="text-xs text-[#52605A]">
                        Toggle your live availability across Sahulat search results.
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={isAvailable}
                      onChange={(e) => setIsAvailable(e.target.checked)}
                      className="h-5 w-5 accent-[#087A50]"
                    />
                  </div>

                  <div>
                    <label className="sahulat-label">Working Days</label>
                    <div className="flex flex-wrap gap-2">
                      {WEEKDAYS.map((day) => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => toggleDay(day)}
                          className={`rounded-xl px-4 py-2 text-xs font-bold transition ${
                            availDays.includes(day)
                              ? 'bg-[#087A50] text-white'
                              : 'bg-[#F2F3F0] text-[#52605A]'
                          }`}
                        >
                          {day}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="sahulat-label">Preferred Time Slots</label>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {ALL_SLOTS.map((slot) => (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => toggleSlot(slot)}
                          className={`rounded-xl border px-4 py-2.5 text-xs font-semibold text-left transition ${
                            availSlots.includes(slot)
                              ? 'border-[#087A50] bg-[#E8F3EE] text-[#064B36]'
                              : 'border-[#064B36]/15 bg-white text-[#52605A]'
                          }`}
                        >
                          {slot}
                        </button>
                      ))}
                    </div>
                  </div>

                  <Button type="submit" loading={savingProfile}>
                    Save Availability
                  </Button>
                </form>
              )}

              {/* EARNINGS */}
              {activeTab === 'earnings' && (
                <div className="space-y-6">
                  <div className="grid gap-4 sm:grid-cols-3">
                    <div className="sahulat-card p-6">
                      <span className="text-xs text-[#52605A]">Completed Job Revenue</span>
                      <p className="mt-2 text-3xl font-extrabold text-[#064B36]">
                        {formatPrice(stats.totalEarnings ?? 0)}
                      </p>
                    </div>
                    <div className="sahulat-card p-6">
                      <span className="text-xs text-[#52605A]">Completed Jobs</span>
                      <p className="mt-2 text-3xl font-extrabold text-[#064B36]">
                        {stats.completedJobs ?? 0}
                      </p>
                    </div>
                    <div className="sahulat-card p-6">
                      <span className="text-xs text-[#52605A]">Wallet Payout Balance</span>
                      <p className="mt-2 text-3xl font-extrabold text-[#087A50]">
                        {formatPrice(user?.walletBalance ?? 0)}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* NOTIFICATIONS */}
              {activeTab === 'notifications' && (
                <div className="sahulat-card p-6">
                  <div className="flex items-center justify-between border-b border-[#F2F3F0] pb-4">
                    <h2 className="text-base font-bold text-[#064B36]">Notifications</h2>
                    {unreadCount > 0 && (
                      <Button size="sm" variant="secondary" onClick={handleMarkNotificationsRead}>
                        Mark all as read
                      </Button>
                    )}
                  </div>
                  {notifications.length === 0 ? (
                    <p className="mt-4 text-sm text-[#52605A]">No notifications yet.</p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {notifications.map((n) => (
                        <div
                          key={n._id}
                          className={`rounded-xl border p-4 ${
                            n.isRead
                              ? 'border-[#064B36]/10 bg-white'
                              : 'border-[#087A50]/30 bg-[#E8F3EE]/50'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-bold text-[#064B36]">{n.title}</p>
                            <span className="text-[11px] text-[#52605A]">
                              {formatDateTime(n.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#52605A]">{n.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* PROVIDER PROFILE */}
              {activeTab === 'profile' && (
                <form
                  onSubmit={handleSaveAvailabilityAndProfile}
                  className="sahulat-card p-6 space-y-4 max-w-2xl"
                >
                  <h2 className="text-base font-bold text-[#064B36]">Public Provider Profile</h2>
                  <div>
                    <label className="sahulat-label">Professional Headline</label>
                    <input
                      type="text"
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      className="sahulat-input"
                    />
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="sahulat-label">Primary City</label>
                      <input
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="sahulat-input"
                      />
                    </div>
                    <div>
                      <label className="sahulat-label">Starting Price (PKR)</label>
                      <input
                        type="number"
                        min={100}
                        value={startingPrice}
                        onChange={(e) => setStartingPrice(e.target.value)}
                        className="sahulat-input"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="sahulat-label">Bio & Experience</label>
                    <textarea
                      rows={4}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="sahulat-input"
                    />
                  </div>
                  <Button type="submit" loading={savingProfile}>
                    Update Public Profile
                  </Button>
                </form>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
