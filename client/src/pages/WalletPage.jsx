import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDownLeft,
  ArrowUpRight,
  PlusCircle,
  Receipt,
  ShieldCheck,
  Wallet as WalletIcon,
  X,
} from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Button from '../components/common/Button';
import { ListRowSkeleton } from '../components/common/Skeleton';
import EmptyState from '../components/common/EmptyState';
import { bookingsApi, walletApi } from '../api/endpoints';
import { getApiErrorMessage } from '../api/client';
import { formatDateTime, formatPKR } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';

export default function WalletPage() {
  const { refreshUser } = useAuth();
  const { currency, formatPrice } = useCurrency();
  const [wallet, setWallet] = useState({
    balance: 0,
    totalSpent: 0,
    totalCredited: 0,
    transactions: [],
  });
  const [unpaidBookings, setUnpaidBookings] = useState([]);
  const [topUpAmount, setTopUpAmount] = useState('2000');
  const [loading, setLoading] = useState(true);
  const [submittingTopUp, setSubmittingTopUp] = useState(false);
  const [payingId, setPayingId] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [selectedReceipt, setSelectedReceipt] = useState(null);

  const loadWallet = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [walletRes, bookingsRes] = await Promise.all([
        walletApi.overview(),
        bookingsApi.myBookings(),
      ]);
      setWallet(walletRes.data);
      setUnpaidBookings(
        (bookingsRes.data.bookings || []).filter(
          (b) => b.paymentStatus === 'Unpaid' && b.status !== 'Cancelled'
        )
      );
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to load Sahulat Wallet.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWallet();
  }, [loadWallet]);

  const handleSandboxTopUp = async (e) => {
    e.preventDefault();
    setSubmittingTopUp(true);
    setError('');
    setNotice('');
    try {
      const idempotencyKey = `topup-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      const { data } = await walletApi.topUp({
        amount: Number(topUpAmount),
        idempotencyKey,
      });
      setNotice(
        `Sandbox wallet top-up successful: +${formatPrice(data.transaction.amount)} (Ref: ${data.transaction.referenceCode}).`
      );
      await Promise.all([loadWallet(), refreshUser()]);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Top-up failed.'));
    } finally {
      setSubmittingTopUp(false);
    }
  };

  const handlePayBooking = async (booking) => {
    setPayingId(booking._id);
    setError('');
    setNotice('');
    try {
      const { data } = await walletApi.payBooking({
        bookingId: booking._id,
        idempotencyKey: `wallet-pay-${booking._id}-${Date.now()}`,
      });
      setNotice(
        `Payment complete for ${booking.trackingNumber}. Receipt ref: ${data.transaction.referenceCode}`
      );
      await Promise.all([loadWallet(), refreshUser()]);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Payment could not be processed.'));
    } finally {
      setPayingId('');
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5]">
      <Navbar />

      <main className="flex-1 py-10 page-enter">
        <div className="sahulat-container">
          <div className="mb-7">
            <span className="text-xs font-bold uppercase tracking-widest text-[#087A50]">
              Idempotent Ledger ({currency})
            </span>
            <h1 className="mt-1 text-3xl font-extrabold text-[#064B36]">Sahulat Wallet</h1>
          </div>

          {error && (
            <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          {notice && (
            <div className="mb-5 rounded-xl border border-[#087A50]/25 bg-[#E8F3EE] px-4 py-3 text-sm font-medium text-[#064B36]">
              {notice}
            </div>
          )}

          {/* Top cards */}
          <div className="grid gap-6 lg:grid-cols-12">
            <div className="lg:col-span-7 rounded-3xl bg-[#064B36] p-7 text-white shadow-elevated">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#C6A66B]">
                  <WalletIcon className="h-4 w-4" />
                  Available Balance
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#C6A66B]" />
                  Idempotent Protection
                </span>
              </div>

              <p className="mt-4 text-4xl font-extrabold tracking-tight">
                {formatPrice(wallet.balance)}
              </p>
              {currency !== 'PKR' && (
                <p className="mt-1 text-xs text-white/75">
                  Ledger base balance: {formatPKR(wallet.balance)}
                </p>
              )}

              <div className="mt-6 grid grid-cols-2 gap-4 border-t border-white/15 pt-5 text-sm">
                <div>
                  <span className="text-xs text-white/70">Total Credited</span>
                  <p className="mt-0.5 font-bold">{formatPrice(wallet.totalCredited)}</p>
                </div>
                <div>
                  <span className="text-xs text-white/70">Total Spent</span>
                  <p className="mt-0.5 font-bold">{formatPrice(wallet.totalSpent)}</p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSandboxTopUp} className="lg:col-span-5 sahulat-card p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold text-[#064B36]">Add Funds (Test Mode)</h2>
                <span className="rounded-full bg-[#F6F0E3] px-2.5 py-0.5 text-[11px] font-bold text-[#7D5E23]">
                  Sandbox
                </span>
              </div>
              <p className="mt-1 text-xs text-[#52605A]">
                Credits your MongoDB wallet balance for hackathon testing. Live bank/card gateways
                are not connected.
              </p>

              <div className="mt-4">
                <label className="sahulat-label">Amount (PKR 100 – 100,000)</label>
                <input
                  type="number"
                  min={100}
                  max={100000}
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(e.target.value)}
                  className="sahulat-input"
                  required
                />
                {currency !== 'PKR' && Number(topUpAmount) > 0 && (
                  <p className="mt-1 text-[11px] text-[#087A50] font-semibold">
                    Display equivalent: ≈ {formatPrice(Number(topUpAmount))}
                  </p>
                )}
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {[1000, 2500, 5000].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTopUpAmount(String(preset))}
                    className="rounded-lg bg-[#F2F3F0] px-3 py-1 text-xs font-semibold text-[#064B36] hover:bg-[#E8F3EE]"
                  >
                    + {formatPrice(preset)}
                  </button>
                ))}
              </div>

              <Button type="submit" loading={submittingTopUp} className="mt-5 w-full">
                <PlusCircle className="h-4 w-4" />
                Add Sandbox Funds
              </Button>
            </form>
          </div>

          {/* Unpaid Bookings */}
          {unpaidBookings.length > 0 && (
            <div className="mt-8">
              <h2 className="text-lg font-extrabold text-[#064B36]">
                Pending Booking Payments
              </h2>
              <div className="mt-3 grid gap-4 md:grid-cols-2">
                {unpaidBookings.map((b) => (
                  <div
                    key={b._id}
                    className="sahulat-card p-5 flex items-center justify-between gap-4"
                  >
                    <div>
                      <span className="font-mono text-xs font-bold text-[#087A50]">
                        {b.trackingNumber}
                      </span>
                      <p className="text-sm font-bold text-[#111815]">{b.service?.title}</p>
                      <p className="text-xs text-[#52605A]">
                        Due: <strong className="text-[#064B36]">{formatPrice(b.totalAmount)}</strong>
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="gold"
                      loading={payingId === b._id}
                      onClick={() => handlePayBooking(b)}
                    >
                      Pay Now
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Transaction History */}
          <div className="mt-9">
            <h2 className="text-lg font-extrabold text-[#064B36]">Transaction History</h2>

            <div className="mt-4">
              {loading ? (
                <ListRowSkeleton rows={4} />
              ) : wallet.transactions?.length === 0 ? (
                <EmptyState
                  title="No wallet transactions yet"
                  description="Add sandbox funds or pay for a booking to see itemized ledger receipts here."
                />
              ) : (
                <div className="sahulat-card divide-y divide-[#F2F3F0]">
                  {wallet.transactions.map((tx) => {
                    const isDebit = tx.type === 'debit';
                    return (
                      <div
                        key={tx._id}
                        className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="flex items-start gap-3.5">
                          <div
                            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                              isDebit
                                ? 'bg-rose-50 text-rose-600'
                                : 'bg-[#E8F3EE] text-[#087A50]'
                            }`}
                          >
                            {isDebit ? (
                              <ArrowUpRight className="h-5 w-5" />
                            ) : (
                              <ArrowDownLeft className="h-5 w-5" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-[#111815]">{tx.description}</p>
                            <p className="mt-0.5 text-xs text-[#52605A]">
                              Ref: <span className="font-mono">{tx.referenceCode}</span> •{' '}
                              {tx.paymentChannel} • {formatDateTime(tx.createdAt)}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-4 sm:justify-end">
                          <div className="text-left sm:text-right">
                            <p
                              className={`text-base font-extrabold ${
                                isDebit ? 'text-rose-600' : 'text-[#087A50]'
                              }`}
                            >
                              {isDebit ? '-' : '+'} {formatPrice(tx.amount)}
                            </p>
                            <p className="text-[11px] text-[#52605A]">
                              Balance: {formatPrice(tx.balanceAfter)}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedReceipt(tx)}
                          >
                            <Receipt className="h-3.5 w-3.5" />
                            Receipt
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-elevated">
            <div className="flex items-center justify-between border-b border-[#F2F3F0] pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-widest text-[#C6A66B]">
                  Payment Receipt
                </span>
                <h3 className="font-mono text-base font-extrabold text-[#064B36]">
                  {selectedReceipt.referenceCode}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedReceipt(null)}
                className="rounded-lg p-1.5 text-[#52605A] hover:bg-[#F2F3F0]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-[#52605A]">Description</span>
                <span className="font-semibold text-right">{selectedReceipt.description}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52605A]">Type</span>
                <span className="capitalize font-semibold">{selectedReceipt.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52605A]">Channel</span>
                <span className="font-semibold">{selectedReceipt.paymentChannel}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52605A]">Amount</span>
                <span className="font-extrabold text-[#064B36]">
                  {formatPrice(selectedReceipt.amount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52605A]">Balance After</span>
                <span className="font-semibold">{formatPrice(selectedReceipt.balanceAfter)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#52605A]">Timestamp</span>
                <span className="text-xs">{formatDateTime(selectedReceipt.createdAt)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
