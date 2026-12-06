import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  CircleDot,
  Clock,
  MapPin,
  Radio,
  Wallet,
  XCircle,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { StatusBadge } from '../components/common/Badge';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import { bookingsApi, walletApi } from '../api/endpoints';
import { getApiErrorMessage } from '../api/client';
import { formatDateTime, formatPKR } from '../utils/formatters';
import { useSocket } from '../hooks/useSocket';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';

const LIFECYCLE_STEPS = [
  { key: 'Requested', desc: 'Booking request received and sent to your provider.' },
  { key: 'Accepted', desc: 'Provider confirmed availability for your time slot.' },
  { key: 'On the way', desc: 'Specialist is heading toward your address.' },
  { key: 'In Progress', desc: 'Service is actively underway.' },
  { key: 'Completed', desc: 'Service finished and verified.' },
];

export default function LiveTrackingPage() {
  const { id } = useParams();
  const { refreshUser } = useAuth();
  const { currency, formatPrice } = useCurrency();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [paying, setPaying] = useState(false);

  const loadBooking = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await bookingsApi.getOne(id);
      setBooking(data.booking);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not load booking tracking details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  const { connected } = useSocket({
    bookingId: booking?._id,
    onBookingUpdate: (payload) => {
      if (payload.bookingId === booking?._id || payload.trackingNumber === booking?.trackingNumber) {
        setBooking((prev) =>
          prev
            ? {
                ...prev,
                status: payload.status,
                paymentStatus: payload.paymentStatus || prev.paymentStatus,
                statusHistory: payload.statusHistory || prev.statusHistory,
              }
            : prev
        );
      }
    },
  });

  const handlePayNow = async () => {
    if (!booking) return;
    setPaying(true);
    setError('');
    try {
      await walletApi.payBooking({
        bookingId: booking._id,
        idempotencyKey: `track-pay-${booking._id}-${Date.now()}`,
      });
      await Promise.all([loadBooking(), refreshUser()]);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Wallet payment failed.'));
    } finally {
      setPaying(false);
    }
  };

  const currentStepIndex = booking
    ? LIFECYCLE_STEPS.findIndex((s) => s.key === booking.status)
    : -1;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5]">
      <Navbar />

      <main className="flex-1 py-10 page-enter">
        <div className="sahulat-container max-w-4xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              to="/bookings"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#064B36] hover:text-[#087A50]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to My Bookings
            </Link>

            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                connected
                  ? 'bg-[#E8F3EE] text-[#087A50]'
                  : 'bg-[#F2F3F0] text-[#52605A]'
              }`}
            >
              <Radio className={`h-3.5 w-3.5 ${connected ? 'animate-pulse' : ''}`} />
              {connected ? 'Socket.IO Live Connected' : 'Connecting Live Updates...'}
            </span>
          </div>

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          {loading ? (
            <div className="mt-6 sahulat-card p-8 animate-pulse space-y-4">
              <div className="h-6 w-44 rounded bg-[#F2F3F0]" />
              <div className="h-40 w-full rounded bg-[#F2F3F0]" />
            </div>
          ) : !booking ? (
            <div className="mt-6">
              <EmptyState
                variant="error"
                title="Booking not found"
                description={error || 'Unable to locate this booking.'}
              />
            </div>
          ) : (
            <div className="mt-6 space-y-6">
              <div className="sahulat-card p-6 sm:p-8">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#F2F3F0] pb-5">
                  <div>
                    <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#087A50]">
                      Tracking {booking.trackingNumber}
                    </span>
                    <h1 className="mt-1 text-2xl font-extrabold text-[#064B36]">
                      {booking.service?.title}
                    </h1>
                    <p className="mt-1 text-sm text-[#52605A]">
                      Specialist: <strong>{booking.provider?.fullName}</strong> •{' '}
                      {booking.scheduledDate} ({booking.timeSlot})
                    </p>
                  </div>
                  <StatusBadge status={booking.status} />
                </div>

                {/* Lifecycle Stepper */}
                {booking.status === 'Cancelled' ? (
                  <div className="mt-6 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-5">
                    <XCircle className="mt-0.5 h-6 w-6 text-rose-600 shrink-0" />
                    <div>
                      <h2 className="text-base font-bold text-rose-800">Booking Cancelled</h2>
                      <p className="mt-1 text-sm text-rose-700">
                        {booking.cancellationReason || 'This booking was cancelled.'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="mt-7 space-y-5">
                    {LIFECYCLE_STEPS.map((step, idx) => {
                      const done = idx < currentStepIndex || booking.status === 'Completed';
                      const active = idx === currentStepIndex && booking.status !== 'Completed';
                      const historyItem = (booking.statusHistory || [])
                        .slice()
                        .reverse()
                        .find((h) => h.status === step.key);

                      return (
                        <div key={step.key} className="flex items-start gap-4">
                          <div className="flex flex-col items-center">
                            <div
                              className={`flex h-9 w-9 items-center justify-center rounded-full border-2 ${
                                done
                                  ? 'border-[#087A50] bg-[#087A50] text-white'
                                  : active
                                  ? 'border-[#087A50] bg-[#E8F3EE] text-[#087A50]'
                                  : 'border-[#064B36]/15 bg-white text-[#52605A]'
                              }`}
                            >
                              {done ? (
                                <CheckCircle2 className="h-5 w-5" />
                              ) : (
                                <CircleDot className="h-4 w-4" />
                              )}
                            </div>
                            {idx < LIFECYCLE_STEPS.length - 1 && (
                              <div
                                className={`mt-1 h-7 w-0.5 ${
                                  done ? 'bg-[#087A50]' : 'bg-[#064B36]/15'
                                }`}
                              />
                            )}
                          </div>

                          <div className="flex-1 pb-2">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h3
                                className={`text-sm font-bold ${
                                  done || active ? 'text-[#064B36]' : 'text-[#52605A]'
                                }`}
                              >
                                {step.key}
                              </h3>
                              {historyItem?.updatedAt && (
                                <span className="text-xs text-[#52605A]">
                                  {formatDateTime(historyItem.updatedAt)}
                                </span>
                              )}
                            </div>
                            <p className="mt-0.5 text-xs text-[#52605A]">
                              {historyItem?.note || step.desc}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="sahulat-card p-6">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-[#52605A]">
                    Appointment Location
                  </h2>
                  <p className="mt-3 flex items-start gap-2 text-sm font-medium text-[#111815]">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#087A50]" />
                    <span>
                      {booking.address?.street}, {booking.address?.area}, {booking.address?.city}
                    </span>
                  </p>
                  {booking.instructions && (
                    <p className="mt-3 rounded-xl bg-[#FAF9F5] p-3 text-xs text-[#52605A]">
                      Note: {booking.instructions}
                    </p>
                  )}
                </div>

                <div className="sahulat-card p-6 flex flex-col justify-between">
                  <div>
                    <h2 className="text-sm font-bold uppercase tracking-wider text-[#52605A]">
                      Payment Summary
                    </h2>
                    <div className="mt-3 flex items-baseline justify-between">
                      <span className="text-2xl font-extrabold text-[#064B36]">
                        {formatPrice(booking.totalAmount)}
                      </span>
                      <span className="text-xs font-semibold text-[#52605A]">
                        {booking.paymentMethod} • {booking.paymentStatus}
                      </span>
                    </div>
                    {currency !== 'PKR' && (
                      <p className="mt-1 text-[11px] text-[#52605A]">
                        Base amount: {formatPKR(booking.totalAmount)}
                      </p>
                    )}
                  </div>

                  {booking.paymentStatus === 'Unpaid' && booking.status !== 'Cancelled' && (
                    <Button
                      onClick={handlePayNow}
                      loading={paying}
                      variant="gold"
                      className="mt-4 w-full"
                    >
                      <Wallet className="h-4 w-4" />
                      Pay Now via Sahulat Wallet
                    </Button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
