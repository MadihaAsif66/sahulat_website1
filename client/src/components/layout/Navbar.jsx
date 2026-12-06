import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Menu,
  X,
  Globe,
  Wallet,
  CalendarCheck,
  User,
  LayoutDashboard,
  LogOut,
  ChevronDown,
  Coins,
} from 'lucide-react';
import Logo from '../common/Logo';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useCurrency } from '../../context/CurrencyContext';
import { getInitials } from '../../utils/formatters';

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  const { language, toggleLanguage, t } = useLanguage();
  const { currency, setCurrency, currencies, formatPrice } = useCurrency();
  const navigate = useNavigate();

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    navigate('/');
  };

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-[#087A50] font-semibold' : 'text-[#52605A] hover:text-[#064B36]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#064B36]/10 bg-[#FAF9F5]/95 backdrop-blur-md">
      <div className="sahulat-container flex h-18 items-center justify-between gap-4 py-3.5">
        <Logo />

        <nav className="hidden lg:flex items-center gap-7">
          <NavLink to="/" end className={navLinkClass}>
            {t.nav.home}
          </NavLink>
          <NavLink to="/services" className={navLinkClass}>
            {t.nav.services}
          </NavLink>
          <a
            href="/#how-it-works"
            className="text-sm font-medium text-[#52605A] transition-colors hover:text-[#064B36]"
          >
            {t.nav.howItWorks}
          </a>
          <NavLink
            to={user?.role === 'provider' ? '/provider/dashboard' : '/register?role=provider'}
            className={navLinkClass}
          >
            {user?.role === 'provider' ? t.nav.dashboard : t.nav.becomeProvider}
          </NavLink>
        </nav>

        <div className="hidden lg:flex items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-[#064B36]/15 bg-white px-2.5 py-2 text-xs font-semibold text-[#064B36] transition hover:border-[#087A50]">
            <Coins className="h-3.5 w-3.5 text-[#087A50]" />
            <select
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              aria-label="Select Display Currency"
              className="bg-transparent text-xs font-bold text-[#064B36] focus:outline-none cursor-pointer"
            >
              {currencies.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} ({c.symbol})
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => toggleLanguage()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#064B36]/15 bg-white px-3 py-2 text-xs font-semibold text-[#064B36] transition hover:border-[#087A50]"
            title="Switch Language"
          >
            <Globe className="h-3.5 w-3.5 text-[#087A50]" />
            <span>{language === 'en' ? 'English / اردو' : 'اردو / English'}</span>
          </button>

          {!isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-[#064B36] transition hover:bg-[#E8F3EE]"
              >
                {t.nav.login}
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-[#087A50] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#064B36]"
              >
                {t.nav.getStarted}
              </Link>
            </>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex items-center gap-2.5 rounded-xl border border-[#064B36]/15 bg-white px-3 py-1.5 text-left transition hover:border-[#087A50]"
              >
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#087A50] text-xs font-bold text-white">
                  {getInitials(user.name)}
                </span>
                <span className="hidden xl:block">
                  <span className="block text-xs font-bold text-[#111815] leading-tight">
                    {user.name}
                  </span>
                  <span className="block text-[11px] text-[#087A50] font-semibold">
                    {formatPrice(user.walletBalance)}
                  </span>
                </span>
                <ChevronDown className="h-4 w-4 text-[#52605A]" />
              </button>

              {menuOpen && (
                <div
                  onMouseLeave={() => setMenuOpen(false)}
                  className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#064B36]/10 bg-white p-2 shadow-elevated"
                >
                  <div className="border-b border-[#F2F3F0] px-3 py-2 mb-1">
                    <p className="text-xs font-bold text-[#111815] truncate">{user.name}</p>
                    <p className="text-[11px] text-[#52605A] capitalize">{user.role} Account</p>
                  </div>
                  {user.role === 'provider' && (
                    <Link
                      to="/provider/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#111815] hover:bg-[#E8F3EE]"
                    >
                      <LayoutDashboard className="h-4 w-4 text-[#087A50]" />
                      {t.nav.dashboard}
                    </Link>
                  )}
                  <Link
                    to="/bookings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#111815] hover:bg-[#E8F3EE]"
                  >
                    <CalendarCheck className="h-4 w-4 text-[#087A50]" />
                    {t.nav.myBookings}
                  </Link>
                  <Link
                    to="/wallet"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#111815] hover:bg-[#E8F3EE]"
                  >
                    <Wallet className="h-4 w-4 text-[#087A50]" />
                    {t.nav.wallet}
                  </Link>
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-[#111815] hover:bg-[#E8F3EE]"
                  >
                    <User className="h-4 w-4 text-[#087A50]" />
                    {t.nav.profile}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-4 w-4" />
                    {t.nav.logout}
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#064B36]/15 bg-white text-[#064B36] lg:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#064B36]/10 bg-white px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-2">
            <Link
              to="/"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-semibold text-[#111815] hover:bg-[#FAF9F5]"
            >
              {t.nav.home}
            </Link>
            <Link
              to="/services"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-semibold text-[#111815] hover:bg-[#FAF9F5]"
            >
              {t.nav.services}
            </Link>
            <a
              href="/#how-it-works"
              onClick={() => setMobileOpen(false)}
              className="rounded-xl px-3 py-2 text-sm font-semibold text-[#111815] hover:bg-[#FAF9F5]"
            >
              {t.nav.howItWorks}
            </a>
            <div className="flex items-center justify-between rounded-xl border border-[#064B36]/15 px-3 py-2 text-sm font-semibold text-[#064B36]">
              <span>Currency</span>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                aria-label="Select Display Currency"
                className="bg-transparent text-sm font-bold text-[#064B36] focus:outline-none"
              >
                {currencies.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={() => toggleLanguage()}
              className="flex items-center justify-between rounded-xl border border-[#064B36]/15 px-3 py-2 text-sm font-semibold text-[#064B36]"
            >
              <span>Language</span>
              <span>{language === 'en' ? 'English / اردو' : 'اردو / English'}</span>
            </button>

            {isAuthenticated ? (
              <>
                {user.role === 'provider' && (
                  <Link
                    to="/provider/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm font-semibold text-[#087A50] hover:bg-[#E8F3EE]"
                  >
                    {t.nav.dashboard}
                  </Link>
                )}
                <Link
                  to="/bookings"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-semibold text-[#111815] hover:bg-[#FAF9F5]"
                >
                  {t.nav.myBookings}
                </Link>
                <Link
                  to="/wallet"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-semibold text-[#111815] hover:bg-[#FAF9F5]"
                >
                  {t.nav.wallet} ({formatPrice(user.walletBalance)})
                </Link>
                <Link
                  to="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-semibold text-[#111815] hover:bg-[#FAF9F5]"
                >
                  {t.nav.profile}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"
                >
                  {t.nav.logout}
                </button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl border border-[#064B36]/20 py-2.5 text-center text-sm font-semibold text-[#064B36]"
                >
                  {t.nav.login}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl bg-[#087A50] py-2.5 text-center text-sm font-semibold text-white"
                >
                  {t.nav.getStarted}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
