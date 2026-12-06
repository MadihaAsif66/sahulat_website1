import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Calendar,
  MapPin,
  Radio,
  Receipt,
  Star,
  XCircle,
  Wallet,
  X,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import { StatusBadge } from '../components/common/Badge';
import Button from '../components/common/Button';
import { ListRowSkeleton } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import { bookingsApi, walletApi } from '../api/endpoints';
import { getApiErrorMessage } from '../api/client';
import { formatDateTime, formatPKR } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { useSocket } from '../hooks/useSocket';

const STATUS_TABS = [
  'All',
  'Requested',
  'Accepted',
  'On the way',
  'In Progress',
  'Completed',
  'Cancelled',
];

export default function MyBookingsPage() {
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const { currency, formatPrice } = useCurrency();
  const [statusFilter, setStatusFilter] = useState('All');
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMsg, setActionMsg] = useState('');
  const [busyId, setBusyId] = useState('');
  const [receiptBooking, setReceiptBooking] = useState(null);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await bookingsApi.myBookings({
        status: statusFilter !== 'All' ? statusFilter : undefined,
      });
      setBookings(data.bookings || []);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load your bookings.'));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useSocket({
    onBookingUpdate: (payload) => {
      setBookings((prev) =>
        prev.map((b) =>
          b._id === payload.bookingId
            ? {
                ...b,
                status: payload.status,
                paymentStatus: payload.paymentStatus || b.paymentStatus,
                statusHistory: payload.statusHistory || b.statusHistory,
              }
            : b
        )
      );
    },
  });

  const handleCancel = async (booking) => {
    setBusyId(booking._id);
    setActionMsg('');
    try {
      await bookingsApi.updateStatus(booking._id, {
        status: 'Cancelled',
        cancellationReason: 'Cancelled by customer',
      });
      setActionMsg(`Booking ${booking.trackingNumber} has been cancelled.`);
      await Promise.all([fetchBookings(), refreshUser()]);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to cancel booking.'));
    } finally {
      setBusyId('');
    }
  };

  const handlePayWallet = async (booking) => {
    setBusyId(booking._id);
    setError('');
    setActionMsg('');
    try {
      const idempotencyKey = `pay-${booking._id}-${Date.now()}`;
      const { data } = await walletApi.payBooking({
        bookingId: booking._id,
        idempotencyKey,
      });
      setActionMsg(
        `Paid ${formatPrice(booking.totalAmount)} for ${booking.trackingNumber} (Ref: ${data.transaction.referenceCode}).`
      );
      await Promise.all([fetchBookings(), refreshUser()]);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Wallet payment could not be completed.'));
    } finally {
      setBusyId('');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewTarget) return;
    setBusyId(reviewTarget._id);
    setError('');
    try {
      await bookingsApi.submitReview(reviewTarget._id, {
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviewTarget(null);
      setReviewComment('');
      setActionMsg('Thank you! Your verified review has been recorded.');
      fetchBookings();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to submit review.'));
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5]">
      <Navbar />

      <main className="flex-1 py-10 page-enter">
        <div className="sahulat-container">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#087A50]">
                Appointments & History
              </span>
              <h1 className="mt-1 text-3xl font-extrabold text-[#064B36]">My Bookings</h1>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center justify-center rounded-xl bg-[#087A50] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#064B36]"
            >
              Book Another Service
            </Link>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            {STATUS_TABS.map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  statusFilter === tab
                    ? 'bg-[#087A50] text-white'
                    : 'bg-white border border-[#064B36]/10 text-[#52605A] hover:text-[#064B36]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {actionMsg && (
            <div className="mt-4 rounded-xl border border-[#087A50]/25 bg-[#E8F3EE] px-4 py-3 text-sm font-medium text-[#064B36]">
              {actionMsg}
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="mt-6">
            {loading ? (
              <ListRowSkeleton rows={3} />
            ) : bookings.length === 0 ? (
              <EmptyState
                title="No bookings found"
                description={
                  statusFilter === 'All'
                    ? 'You have not booked a service yet. Explore verified professionals in your city.'
                    : `No bookings currently in "${statusFilter}" state.`
                }
                actionLabel="Browse Services"
                onAction={() => navigate('/services')}
              />
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => {
                  const canCancel = ['Requested', 'Accepted'].includes(booking.status);
                  const canPay =
                    booking.paymentStatus === 'Unpaid' && booking.status !== 'Cancelled';
                  const canReview =
                    booking.status === 'Completed' && !booking.reviewSubmitted;

                  return (
                    <article
                      key={booking._id}
                      className="sahulat-card p-5 sm:p-6 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <span className="rounded-lg bg-[#FAF9F5] border border-[#064B36]/15 px-2.5 py-1 font-mono text-xs font-bold text-[#064B36]">
                            {booking.trackingNumber}
                          </span>
                          <StatusBadge status={booking.status} />
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                              booking.paymentStatus === 'Paid'
                                ? 'bg-[#E8F3EE] text-[#087A50]'
                                : booking.paymentStatus === 'Refunded'
                                ? 'bg-sky-50 text-sky-700'
                                : 'bg-[#F6F0E3] text-[#7D5E23]'
                            }`}
                          >
                            {booking.paymentStatus}
                          </span>
                        </div>

                        <h2 className="text-lg font-bold text-[#111815]">
                          {booking.service?.title || 'Sahulat Service'}
                        </h2>

                        <div className="flex flex-wrap gap-4 text-xs text-[#52605A]">
                          <span>
                            Provider:{' '}
                            <strong className="text-[#111815]">
                              {booking.provider?.fullName || 'Assigned Specialist'}
                            </strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3.5 w-3.5 text-[#087A50]" />
                            {booking.scheduledDate} • {booking.timeSlot}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-[#087A50]" />
                            {booking.address?.area}, {booking.address?.city}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-start gap-3 lg:items-end">
                        <div className="text-left lg:text-right">
                          <span className="text-[11px] uppercase tracking-wider text-[#52605A]">
                            Total Amount
                          </span>
                          <p className="text-xl font-extrabold text-[#064B36]">
                            {formatPrice(booking.totalAmount)}
                          </p>
                          {currency !== 'PKR' && (
                            <p className="text-[11px] text-[#52605A]">
                              Base: {formatPKR(booking.totalAmount)}
                            </p>
                          )}
                        </div>

                        <div className="flex flex-wrap gap-2">
                          <Link
                            to={`/bookings/${booking._id}/track`}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-[#087A50] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#064B36]"
                          >
                            <Radio className="h-3.5 w-3.5" />
                            Live Track
                          </Link>

                          {canPay && (
                            <Button
                              size="sm"
                              variant="gold"
                              loading={busyId === booking._id}
                              onClick={() => handlePayWallet(booking)}
                            >
                              <Wallet className="h-3.5 w-3.5" />
                              Pay with Wallet
                            </Button>
                          )}

                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setReceiptBooking(booking)}
                          >
                            <Receipt className="h-3.5 w-3.5" />
                            Receipt
                          </Button>

                          {canReview && (
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={() => {
                                setReviewTarget(booking);
                                setReviewRating(5);
                              }}
                            >
                              <Star className="h-3.5 w-3.5" />
                              Review
                            </Button>
                          )}

                          {canCancel && (
                            <Button
                              size="sm"
                              variant="ghost"
                              loading={busyId === booking._id}
                              onClick={() => handleCancel(booking)}
                              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                            >
                              <XCircle className="h-3.5 w-3.5" />
                              Cancel
                            </Button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Receipt Modal */}
      {receiptBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-[#F2F3F0] pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#C6A66B]">
                  Digital Receipt
                </span>
                <h3 className="text-lg font-extrabold text-[#064B36]">
                  {receiptBooking.trackingNumber}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setReceiptBooking(null)}
                className="rounded-lg p-1.5 text-[#52605A] hover:bg-[#F2F3F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#52605A]">Service</span>
                <span className="font-semibold text-[#111815] text-right">
                  {receiptBooking.service?.title}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52605A]">Provider</span>
                <span className="font-semibold text-[#111815]">
                  {receiptBooking.provider?.fullName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52605A]">Appointment</span>
                <span className="font-semibold text-[#111815]">
                  {receiptBooking.scheduledDate} ({receiptBooking.timeSlot})
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52605A]">Payment Method</span>
                <span className="font-semibold text-[#111815]">
                  {receiptBooking.paymentMethod} ({receiptBooking.paymentStatus})
                </span>
              </div>
              <div className="border-t border-[#F2F3F0] pt-2.5 flex justify-between">
                <span className="text-[#52605A]">Service Price</span>
                <span>{formatPrice(receiptBooking.price)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52605A]">Platform Fee</span>
                <span>{formatPrice(receiptBooking.platformFee)}</span>
              </div>
              <div className="flex justify-between border-t border-[#F2F3F0] pt-2.5 text-base font-extrabold text-[#064B36]">
                <span>Total ({currency})</span>
                <span>{formatPrice(receiptBooking.totalAmount)}</span>
              </div>
              {currency !== 'PKR' && (
                <p className="text-[11px] text-[#52605A]">
                  Settled in PKR: {formatPKR(receiptBooking.totalAmount)}
                </p>
              )}
              <p className="pt-2 text-[11px] text-[#52605A]">
                Issued: {formatDateTime(receiptBooking.createdAt)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleReviewSubmit}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-elevated"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#064B36]">Rate Your Service</h3>
              <button
                type="button"
                onClick={() => setReviewTarget(null)}
                className="rounded-lg p-1.5 text-[#52605A] hover:bg-[#F2F3F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <p className="mt-1 text-xs text-[#52605A]">{reviewTarget.service?.title}</p>

            <div className="mt-4 flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setReviewRating(num)}
                  className={`rounded-xl border px-3 py-2 text-sm font-bold transition ${
                    reviewRating >= num
                      ? 'border-[#C6A66B] bg-[#F6F0E3] text-[#7D5E23]'
                      : 'border-[#064B36]/15 text-[#52605A]'
                  }`}
                >
                  ★ {num}
                </button>
              ))}
            </div>

            <div className="mt-4">
              <label className="sahulat-label">Your Review</label>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share punctuality, quality, and professionalism..."
                className="sahulat-input"
              />
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setReviewTarget(null)}>
                Close
              </Button>
              <Button type="submit" loading={busyId === reviewTarget._id}>
                Submit Review
              </Button>
            </div>
          </form>
        </div>
      )}

      <Footer />
    </div>
  );
}
