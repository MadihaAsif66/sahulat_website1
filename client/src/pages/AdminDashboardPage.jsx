
import { useCallback, useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiClient } from '../api/client';

import {
  LayoutDashboard,
  Users,
  UserRoundCheck,
  BriefcaseBusiness,
  CalendarDays,
  Star,
  LogOut,
  Menu,
  ShieldCheck,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  Check,
  X,
} from 'lucide-react';

const sections = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'providers', label: 'Providers', icon: UserRoundCheck },
  { id: 'services', label: 'Services', icon: BriefcaseBusiness },
  { id: 'bookings', label: 'Bookings', icon: CalendarDays },
  { id: 'reviews', label: 'Reviews', icon: Star },
];

const initialStats = {
  totalCustomers: 0,
  totalProviders: 0,
  totalServices: 0,
  totalBookings: 0,
  totalReviews: 0,
  pendingVerifications: 0,
  approvedProviders: 0,
};

const endpoints = {
  customers: { url: '/admin/customers', key: 'customers' },
  providers: { url: '/admin/providers', key: 'providers' },
  services: { url: '/admin/services', key: 'services' },
  bookings: { url: '/admin/bookings', key: 'bookings' },
  reviews: { url: '/admin/reviews', key: 'reviews' },
};

function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString();
}

function formatMoney(value) {
  if (value === undefined || value === null) return '—';
  return `Rs. ${Number(value).toLocaleString()}`;
}

function StatusLabel({ value }) {
  const status = String(value || 'Unknown');
  const normalized = status.toLowerCase();

  let style = 'bg-gray-100 text-gray-700';

  if (['approved', 'completed', 'accepted', 'active'].includes(normalized)) {
    style = 'bg-green-100 text-green-700';
  } else if (['pending', 'requested', 'in progress', 'on the way'].includes(normalized)) {
    style = 'bg-amber-100 text-amber-700';
  } else if (['rejected', 'cancelled', 'inactive'].includes(normalized)) {
    style = 'bg-red-100 text-red-700';
  }

  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${style}`}>
      {status}
    </span>
  );
}

export default function AdminDashboardPage() {
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('overview');
  const [menuOpen, setMenuOpen] = useState(false);

  const [stats, setStats] = useState(initialStats);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState('');

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');

  const [actionLoading, setActionLoading] = useState('');

  const activeSection = sections.find((item) => item.id === activeTab);
  const ActiveIcon = activeSection?.icon || LayoutDashboard;

  const loadStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      setStatsError('');

      const { data } = await apiClient.get('/admin/stats');

      if (!data.success || !data.stats) {
        throw new Error('Invalid statistics response.');
      }

      setStats({ ...initialStats, ...data.stats });
    } catch (err) {
      setStatsError(
        err.response?.data?.message ||
        err.message ||
        'Unable to load dashboard statistics.'
      );
    } finally {
      setStatsLoading(false);
    }
  }, []);

  const loadSection = useCallback(async () => {
    const config = endpoints[activeTab];
    if (!config) return;

    try {
      setLoading(true);
      setError('');

      const params = {
        page,
        limit: 10,
      };

      if (search && ['customers', 'providers', 'services'].includes(activeTab)) {
        params.search = search;
      }

      if (filter && activeTab === 'providers') {
        params.status = filter;
      }

      if (filter && activeTab === 'bookings') {
        params.status = filter;
      }

      if (filter && activeTab === 'reviews') {
        params.rating = filter;
      }

      const { data } = await apiClient.get(config.url, { params });

      if (!data.success || !Array.isArray(data[config.key])) {
        throw new Error(`Invalid ${activeTab} response.`);
      }

      setRows(data[config.key]);
      setTotal(data.pagination?.total || 0);
      setTotalPages(Math.max(1, data.pagination?.totalPages || 1));
    } catch (err) {
      setRows([]);
      setTotal(0);
      setTotalPages(1);
      setError(
        err.response?.data?.message ||
        err.message ||
        `Unable to load ${activeTab}.`
      );
    } finally {
      setLoading(false);
    }
  }, [activeTab, page, search, filter]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    if (activeTab !== 'overview') {
      loadSection();
    }
  }, [activeTab, loadSection]);

  const openSection = (id) => {
    setActiveTab(id);
    setPage(1);
    setSearch('');
    setSearchInput('');
    setFilter('');
    setRows([]);
    setError('');
    setMenuOpen(false);
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const handleProviderVerification = async (providerId, status) => {
    const action = status === 'approved' ? 'approve' : 'reject';

    if (!window.confirm(`Are you sure you want to ${action} this provider?`)) {
      return;
    }

    try {
      setActionLoading(providerId);

      await apiClient.patch(
        `/admin/providers/${providerId}/verification`,
        { status }
      );

      await loadSection();
      await loadStats();
    } catch (err) {
      window.alert(
        err.response?.data?.message || 'Unable to update provider verification.'
      );
    } finally {
      setActionLoading('');
    }
  };

  const handleServiceStatus = async (service) => {
    const nextStatus = !service.isActive;

    if (!window.confirm(
      `Are you sure you want to ${nextStatus ? 'activate' : 'deactivate'} this service?`
    )) {
      return;
    }

    try {
      setActionLoading(service._id);

      await apiClient.patch(`/admin/services/${service._id}/status`, {
        isActive: nextStatus,
      });

      await loadSection();
      await loadStats();
    } catch (err) {
      window.alert(
        err.response?.data?.message || 'Unable to update service status.'
      );
    } finally {
      setActionLoading('');
    }
  };

  const statCards = [
    { label: 'Total Customers', value: stats.totalCustomers, icon: Users },
    { label: 'Total Providers', value: stats.totalProviders, icon: UserRoundCheck },
    { label: 'Total Services', value: stats.totalServices, icon: BriefcaseBusiness },
    { label: 'Total Bookings', value: stats.totalBookings, icon: CalendarDays },
    { label: 'Total Reviews', value: stats.totalReviews, icon: Star },
  ];

  const showSearch = ['customers', 'providers', 'services'].includes(activeTab);

  const filterOptions = {
    providers: [
      { value: '', label: 'All verification statuses' },
      { value: 'pending', label: 'Pending' },
      { value: 'approved', label: 'Approved' },
      { value: 'rejected', label: 'Rejected' },
      { value: 'not_submitted', label: 'Not submitted' },
    ],
    bookings: [
      { value: '', label: 'All booking statuses' },
      { value: 'Requested', label: 'Requested' },
      { value: 'Accepted', label: 'Accepted' },
      { value: 'On the way', label: 'On the way' },
      { value: 'In Progress', label: 'In Progress' },
      { value: 'Completed', label: 'Completed' },
      { value: 'Cancelled', label: 'Cancelled' },
    ],
    reviews: [
      { value: '', label: 'All ratings' },
      { value: '5', label: '5 stars' },
      { value: '4', label: '4 stars' },
      { value: '3', label: '3 stars' },
      { value: '2', label: '2 stars' },
      { value: '1', label: '1 star' },
    ],
  };

  return (
    <div className="min-h-screen bg-[#FAF9F5] lg:flex">
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 bg-[#064B36] text-white transition-transform lg:static lg:translate-x-0 ${
        menuOpen ? 'translate-x-0' : '-translate-x-full'
      }`}>
        <div className="border-b border-white/10 px-6 py-6">
          <h1 className="text-2xl font-extrabold tracking-wide">SAHULAT</h1>
          <p className="mt-1 text-xs text-white/60">Administration Panel</p>
        </div>

        <div className="m-4 rounded-2xl bg-white/10 p-4">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-[#C6A66B] p-2 text-[#064B36]">
              <ShieldCheck size={22} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold">{user?.name || 'Admin'}</p>
              <p className="text-xs text-white/60">Administrator</p>
            </div>
          </div>
        </div>

        <nav className="space-y-1 px-3 py-3">
          {sections.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => openSection(item.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  active
                    ? 'bg-white text-[#064B36]'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-white/10 p-4 lg:mt-8">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-white/80 hover:bg-white/10"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {menuOpen && (
        <button
          aria-label="Close menu"
          onClick={() => setMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
        />
      )}

      <main className="min-w-0 flex-1">
        <header className="flex items-center justify-between border-b border-[#064B36]/10 bg-white px-5 py-5 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              className="rounded-lg p-2 hover:bg-gray-100 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-[#087A50]">
                Sahulat Administration
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#173D30]">
                {activeSection?.label || 'Dashboard'}
              </h2>
            </div>
          </div>

          <span className="rounded-full bg-[#E7F3EC] px-3 py-1.5 text-xs font-semibold text-[#087A50]">
            Admin Account
          </span>
        </header>

        <div className="p-5 lg:p-8">
          {activeTab === 'overview' && (
            <>
              <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-bold text-[#173D30]">
                    Welcome, {user?.name || 'Admin'}!
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Manage your Sahulat platform from one place.
                  </p>
                </div>

                <button
                  onClick={loadStats}
                  disabled={statsLoading}
                  className="flex items-center gap-2 rounded-xl border border-[#064B36]/15 bg-white px-4 py-2.5 text-sm font-semibold text-[#064B36] hover:bg-[#E7F3EC] disabled:opacity-50"
                >
                  <RefreshCw size={16} className={statsLoading ? 'animate-spin' : ''} />
                  Refresh
                </button>
              </div>

              {statsError && (
                <p className="mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                  {statsError}
                </p>
              )}

              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {statCards.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.label} className="rounded-2xl border border-[#064B36]/10 bg-white p-5 shadow-sm">
                      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[#E7F3EC] text-[#087A50]">
                        <Icon size={22} />
                      </div>
                      <p className="text-sm text-gray-500">{item.label}</p>
                      <p className="mt-2 text-3xl font-bold text-[#173D30]">
                        {statsLoading ? '...' : statsError ? '—' : item.value.toLocaleString()}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="mt-7 grid gap-5 md:grid-cols-2">
                <div className="rounded-2xl border border-[#064B36]/10 bg-white p-6">
                  <h3 className="font-bold text-[#173D30]">Provider Verification</h3>
                  <div className="mt-5 flex justify-between border-b border-gray-100 py-3 text-sm">
                    <span className="text-gray-500">Pending Verification</span>
                    <strong className="text-amber-600">
                      {statsLoading ? '...' : statsError ? '—' : stats.pendingVerifications}
                    </strong>
                  </div>
                  <div className="flex justify-between py-3 text-sm">
                    <span className="text-gray-500">Approved Providers</span>
                    <strong className="text-green-700">
                      {statsLoading ? '...' : statsError ? '—' : stats.approvedProviders}
                    </strong>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#064B36]/10 bg-white p-6">
                  <h3 className="font-bold text-[#173D30]">Platform Management</h3>
                  <p className="mt-2 text-sm leading-6 text-gray-500">
                    Manage customers, providers, services, bookings and reviews from the sidebar.
                  </p>
                </div>
              </div>
            </>
          )}

          {activeTab !== 'overview' && (
            <>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-2xl font-bold text-[#173D30]">{activeSection?.label}</h3>
                  <p className="mt-1 text-sm text-gray-500">
                    Manage Sahulat {activeSection?.label.toLowerCase()}.
                  </p>
                </div>

                <span className="rounded-full bg-[#E7F3EC] px-4 py-2 text-sm font-semibold text-[#087A50]">
                  {total} {activeSection?.label}
                </span>
              </div>

              <div className="mb-5 flex flex-col gap-3 lg:flex-row">
                {showSearch && (
                  <form onSubmit={handleSearch} className="flex flex-1 gap-2">
                    <div className="relative flex-1">
                      <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        value={searchInput}
                        onChange={(event) => setSearchInput(event.target.value)}
                        placeholder={`Search ${activeTab}...`}
                        className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-[#087A50]"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-xl bg-[#064B36] px-5 py-3 text-sm font-semibold text-white hover:bg-[#087A50]"
                    >
                      Search
                    </button>
                  </form>
                )}

                {filterOptions[activeTab] && (
                  <select
                    value={filter}
                    onChange={(event) => {
                      setFilter(event.target.value);
                      setPage(1);
                    }}
                    className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#087A50]"
                  >
                    {filterOptions[activeTab].map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                )}

                <button
                  onClick={() => {
                    loadSection();
                    if (activeTab === 'customers' || activeTab === 'providers' ||
                        activeTab === 'services') {
                      setSearchInput('');
                      setSearch('');
                    }
                  }}
                  disabled={loading}
                  className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                >
                  <RefreshCw size={16} className={loading ? 'animate-spin' : ''} />
                  Refresh
                </button>
              </div>

              {error && (
                <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                  {error}
                  <button
                    onClick={loadSection}
                    className="ml-2 font-bold underline"
                  >
                    Retry
                  </button>
                </div>
              )}

              <div className="overflow-hidden rounded-2xl border border-[#064B36]/10 bg-white shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[750px] text-left text-sm">
                    <thead className="bg-[#F1F6F2] text-xs uppercase tracking-wide text-[#52605A]">
                      {activeTab === 'customers' && (
                        <tr>
                          <th className="px-5 py-4">Customer</th>
                          <th className="px-5 py-4">Email</th>
                          <th className="px-5 py-4">Phone</th>
                          <th className="px-5 py-4">City</th>
                          <th className="px-5 py-4">Joined</th>
                        </tr>
                      )}

                      {activeTab === 'providers' && (
                        <tr>
                          <th className="px-5 py-4">Provider</th>
                          <th className="px-5 py-4">Category</th>
                          <th className="px-5 py-4">City</th>
                          <th className="px-5 py-4">Verification</th>
                          <th className="px-5 py-4">Actions</th>
                        </tr>
                      )}

                      {activeTab === 'services' && (
                        <tr>
                          <th className="px-5 py-4">Service</th>
                          <th className="px-5 py-4">Provider</th>
                          <th className="px-5 py-4">Category</th>
                          <th className="px-5 py-4">Price</th>
                          <th className="px-5 py-4">Status</th>
                          <th className="px-5 py-4">Action</th>
                        </tr>
                      )}

                      {activeTab === 'bookings' && (
                        <tr>
                          <th className="px-5 py-4">Tracking</th>
                          <th className="px-5 py-4">Customer</th>
                          <th className="px-5 py-4">Provider</th>
                          <th className="px-5 py-4">Service</th>
                          <th className="px-5 py-4">Amount</th>
                          <th className="px-5 py-4">Status</th>
                          <th className="px-5 py-4">Created</th>
                        </tr>
                      )}

                      {activeTab === 'reviews' && (
                        <tr>
                          <th className="px-5 py-4">Customer</th>
                          <th className="px-5 py-4">Service</th>
                          <th className="px-5 py-4">Provider</th>
                          <th className="px-5 py-4">Rating</th>
                          <th className="px-5 py-4">Comment</th>
                          <th className="px-5 py-4">Date</th>
                        </tr>
                      )}
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {loading ? (
                        <tr>
                          <td colSpan="7" className="px-5 py-12 text-center text-gray-500">
                            Loading {activeTab}...
                          </td>
                        </tr>
                      ) : rows.length === 0 ? (
                        <tr>
                          <td colSpan="7" className="px-5 py-12 text-center text-gray-500">
                            No {activeTab} found.
                          </td>
                        </tr>
                      ) : (
                        rows.map((item) => (
                          <tr key={item._id} className="hover:bg-[#FAFCFA]">
                            {activeTab === 'customers' && (
                              <>
                                <td className="px-5 py-4 font-semibold text-[#173D30]">{item.name}</td>
                                <td className="px-5 py-4 text-gray-600">{item.email}</td>
                                <td className="px-5 py-4 text-gray-600">{item.phone || '—'}</td>
                                <td className="px-5 py-4 text-gray-600">{item.city || '—'}</td>
                                <td className="px-5 py-4 text-gray-600">{formatDate(item.createdAt)}</td>
                              </>
                            )}

                            {activeTab === 'providers' && (
                              <>
                                <td className="px-5 py-4">
                                  <p className="font-semibold text-[#173D30]">{item.fullName || item.user?.name || '—'}</p>
                                  <p className="mt-1 text-xs text-gray-500">{item.user?.email || '—'}</p>
                                </td>
                                <td className="px-5 py-4 text-gray-600">{item.category || '—'}</td>
                                <td className="px-5 py-4 text-gray-600">{item.city || '—'}</td>
                                <td className="px-5 py-4"><StatusLabel value={item.verificationStatus} /></td>
                                <td className="px-5 py-4">
                                  {item.verificationStatus === 'approved' ? (
                                    <span className="text-xs font-semibold text-green-700">Verified</span>
                                  ) : (
                                    <div className="flex gap-2">
                                      <button
                                        disabled={actionLoading === item._id}
                                        onClick={() => handleProviderVerification(item._id, 'approved')}
                                        className="rounded-lg bg-green-600 p-2 text-white hover:bg-green-700 disabled:opacity-50"
                                        title="Approve provider"
                                      >
                                        <Check size={16} />
                                      </button>
                                      <button
                                        disabled={actionLoading === item._id}
                                        onClick={() => handleProviderVerification(item._id, 'rejected')}
                                        className="rounded-lg bg-red-600 p-2 text-white hover:bg-red-700 disabled:opacity-50"
                                        title="Reject provider"
                                      >
                                        <X size={16} />
                                      </button>
                                    </div>
                                  )}
                                </td>
                              </>
                            )}

                            {activeTab === 'services' && (
                              <>
                                <td className="px-5 py-4">
                                  <p className="font-semibold text-[#173D30]">{item.title}</p>
                                  <p className="mt-1 text-xs text-gray-500">{item.city || '—'}</p>
                                </td>
                                <td className="px-5 py-4 text-gray-600">{item.provider?.fullName || '—'}</td>
                                <td className="px-5 py-4 text-gray-600">{item.category || '—'}</td>
                                <td className="px-5 py-4 text-gray-600">{formatMoney(item.price)}</td>
                                <td className="px-5 py-4">
                                  <StatusLabel value={item.isActive ? 'Active' : 'Inactive'} />
                                </td>
                                <td className="px-5 py-4">
                                  <button
                                    disabled={actionLoading === item._id}
                                    onClick={() => handleServiceStatus(item)}
                                    className={`rounded-lg px-3 py-2 text-xs font-semibold text-white disabled:opacity-50 ${
                                      item.isActive ? 'bg-red-600 hover:bg-red-700' : 'bg-green-600 hover:bg-green-700'
                                    }`}
                                  >
                                    {item.isActive ? 'Deactivate' : 'Activate'}
                                  </button>
                                </td>
                              </>
                            )}

                            {activeTab === 'bookings' && (
                              <>
                                <td className="px-5 py-4 font-semibold text-[#173D30]">{item.tracking || '—'}</td>
                                <td className="px-5 py-4 text-gray-600">{item.customer?.name || '—'}</td>
                                <td className="px-5 py-4 text-gray-600">
                                  {item.provider?.fullName || item.provider?.user?.name || '—'}
                                </td>
                                <td className="px-5 py-4 text-gray-600">{item.service?.title || '—'}</td>
                                <td className="px-5 py-4 text-gray-600">{formatMoney(item.totalAmount ?? item.price)}</td>
                                <td className="px-5 py-4"><StatusLabel value={item.status} /></td>
                                <td className="px-5 py-4 text-gray-600">{formatDate(item.createdAt)}</td>
                              </>
                            )}

                            {activeTab === 'reviews' && (
                              <>
                                <td className="px-5 py-4 font-semibold text-[#173D30]">{item.customer?.name || '—'}</td>
                                <td className="px-5 py-4 text-gray-600">{item.service?.title || '—'}</td>
                                <td className="px-5 py-4 text-gray-600">{item.provider?.fullName || '—'}</td>
                                <td className="px-5 py-4 whitespace-nowrap text-amber-600">
                                  {'★'.repeat(Math.max(0, Math.min(5, item.rating || 0)))}
                                  <span className="ml-1 text-gray-600">{item.rating}/5</span>
                                </td>
                                <td className="max-w-xs px-5 py-4 text-gray-600">
                                  <span className="line-clamp-2">{item.comment || 'No comment'}</span>
                                </td>
                                <td className="px-5 py-4 text-gray-600">{formatDate(item.createdAt)}</td>
                              </>
                            )}
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 px-5 py-4">
                  <p className="text-sm text-gray-500">
                    Page {page} of {totalPages} · {total} total
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      disabled={page <= 1 || loading}
                      onClick={() => setPage((current) => current - 1)}
                      className="rounded-lg border border-gray-200 p-2 disabled:opacity-40"
                      aria-label="Previous page"
                    >
                      <ChevronLeft size={18} />
                    </button>

                    <button
                      disabled={page >= totalPages || loading}
                      onClick={() => setPage((current) => current + 1)}
                      className="rounded-lg border border-gray-200 p-2 disabled:opacity-40"
                      aria-label="Next page"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
