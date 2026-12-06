import { Link } from 'react-router-dom';
import { ShieldCheck, PhoneCall, MapPin } from 'lucide-react';
import Logo from '../common/Logo';

export default function Footer() {
  return (
    <footer className="border-t border-[#064B36]/10 bg-[#064B36] text-white">
      <div className="sahulat-container py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo dark />
            <p className="mt-4 text-sm leading-relaxed text-white/75">
              Everything You Need. One Simple Platform. Trusted Pakistani household, wellness,
              maintenance, and academic professionals at your doorstep.
            </p>
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#C6A66B]/40 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#C6A66B]">
              <ShieldCheck className="h-4 w-4" />
              CNIC-Verified Professionals
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#C6A66B]">
              Popular Services
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/services?category=Home+Cleaning" className="hover:text-white">
                  Home Cleaning
                </Link>
              </li>
              <li>
                <Link to="/services?category=Electrician" className="hover:text-white">
                  Electrician
                </Link>
              </li>
              <li>
                <Link to="/services?category=AC+Repair" className="hover:text-white">
                  AC Repair
                </Link>
              </li>
              <li>
                <Link to="/services?category=Healthcare" className="hover:text-white">
                  Home Healthcare
                </Link>
              </li>
              <li>
                <Link to="/services?category=Beauty+%26+Wellness" className="hover:text-white">
                  Beauty & Wellness
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#C6A66B]">
              Platform
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-white/80">
              <li>
                <Link to="/services" className="hover:text-white">
                  Browse Marketplace
                </Link>
              </li>
              <li>
                <Link to="/bookings" className="hover:text-white">
                  My Bookings & Live Tracking
                </Link>
              </li>
              <li>
                <Link to="/wallet" className="hover:text-white">
                  Sahulat Wallet
                </Link>
              </li>
              <li>
                <Link to="/register?role=provider" className="hover:text-white">
                  Become a Verified Provider
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-[#C6A66B]">
              Cities & Support
            </h4>
            <ul className="mt-4 space-y-3 text-sm text-white/80">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A66B]" />
                <span>Lahore, Karachi, Islamabad & Rawalpindi</span>
              </li>
              <li className="flex items-center gap-2.5">
                <PhoneCall className="h-4 w-4 shrink-0 text-[#C6A66B]" />
                <span>0800-SAHULAT (Support Desk)</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row">
          <p>© {new Date().getFullYear()} SAHULAT Pakistan. Built for FemHack 2026.</p>
          <p>Deep Emerald & Warm Ivory Design System</p>
        </div>
      </div>
    </footer>
  );
}
