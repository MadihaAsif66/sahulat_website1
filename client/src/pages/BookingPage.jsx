import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Calendar, Clock, MapPin, ShieldCheck, Wallet, Banknote } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Button from '../components/common/Button';
import EmptyState from '../components/common/EmptyState';
import { bookingsApi, servicesApi } from '../api/endpoints';
import { getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCurrency } from '../context/CurrencyContext';
import { formatPKR } from '../utils/formatters';

const DEFAULT_SLOTS = [
  '09:00 AM - 11:00 AM',
  '11:30 AM - 01:30 PM',
  '02:30 PM - 04:30 PM',
  '05:00 PM - 07:00 PM',
];

export default function BookingPage() {
  const { serviceId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { currency, formatPrice } = useCurrency();

  const [services, setServices] = useState([]);
  const [selectedService, setSelectedService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const defaultAddr =
    user?.savedAddresses?.find((a) => a.isDefault) || user?.savedAddresses?.[0];

  const todayISO = new Date().toISOString().split('T')[0];

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      serviceId: serviceId || '',
      scheduledDate: todayISO,
      timeSlot: DEFAULT_SLOTS[0],
      addressLabel: defaultAddr?.label || 'Home',
      street: defaultAddr?.street || '',
      area: defaultAddr?.area || '',
      city: defaultAddr?.city || user?.city || 'Lahore',
      instructions: '',
      paymentMethod: 'Wallet',
    },
  });

  const watchedServiceId = watch('serviceId');
  const watchedSlot = watch('timeSlot');
  const watchedPaymentMethod = watch('paymentMethod');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      setError('');
      try {
        const { data } = await servicesApi.list();
        if (!active) return;
        const list = data.services || [];
        setServices(list);
        const match =
          list.find((s) => s._id === serviceId) || list[0] || null;
        if (match) {
          setSelectedService(match);
          setValue('serviceId', match._id);
          if (match.availableSlots?.length) {
            setValue('timeSlot', match.availableSlots[0]);
          }
        }
      } catch (err) {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load booking options.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    load();
    return () => {
      active = false;
    };
  }, [serviceId, setValue]);

  useEffect(() => {
    const match = services.find((s) => s._id === watchedServiceId);
    if (match) setSelectedService(match);
  }, [watchedServiceId, services]);

  const applySavedAddress = (addr) => {
    setValue('addressLabel', addr.label);
    setValue('street', addr.street);
    setValue('area', addr.area);
    setValue('city', addr.city);
  };

  const onSubmit = async (formValues) => {
    setSubmitting(true);
    setError('');
    try {
      const payload = {
        serviceId: formValues.serviceId,
        providerId: selectedService?.provider?._id,
        scheduledDate: formValues.scheduledDate,
        timeSlot: formValues.timeSlot,
        address: {
          label: formValues.addressLabel,
          street: formValues.street,
          area: formValues.area,
          city: formValues.city,
        },
        instructions: formValues.instructions,
        paymentMethod: formValues.paymentMethod,
      };
      const { data } = await bookingsApi.create(payload);
      navigate(`/bookings/${data.booking._id}/track`);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not confirm booking.'));
    } finally {
      setSubmitting(false);
    }
  };

  const servicePrice = selectedService?.price || 0;
  const platformFee = 150;
  const totalAmount = servicePrice + platformFee;
  const slots = selectedService?.availableSlots?.length
    ? selectedService.availableSlots
    : DEFAULT_SLOTS;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5]">
      <Navbar />

      <main className="flex-1 py-10 page-enter">
        <div className="sahulat-container">
          <div className="mb-7">
            <span className="text-xs font-bold uppercase tracking-widest text-[#087A50]">
              Schedule Appointment
            </span>
            <h1 className="mt-1 text-3xl font-extrabold text-[#064B36]">
              Confirm Your Sahulat Booking
            </h1>
          </div>

          {loading ? (
            <div className="sahulat-card p-8 animate-pulse space-y-4">
              <div className="h-6 w-48 rounded bg-[#F2F3F0]" />
              <div className="h-32 w-full rounded bg-[#F2F3F0]" />
            </div>
          ) : services.length === 0 ? (
            <EmptyState
              variant={error ? 'error' : 'empty'}
              title="No bookable services available"
              description={error || 'Please add or seed services first.'}
              actionLabel="Browse Services"
              onAction={() => navigate('/services')}
            />
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-8 space-y-6">
                {error && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
                    {error}
                  </div>
                )}

                {/* 1. Service & Provider */}
                <div className="sahulat-card p-6">
                  <h2 className="text-base font-bold text-[#064B36]">
                    1. Service & Verified Provider
                  </h2>
                  <div className="mt-4">
                    <label className="sahulat-label">Select Service</label>
                    <select
                      {...register('serviceId', { required: 'Please select a service' })}
                      className="sahulat-input"
                    >
                      {services.map((s) => (
                        <option key={s._id} value={s._id}>
                          {s.title} — {formatPrice(s.price)} ({s.city})
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedService?.provider && (
                    <div className="mt-4 flex items-center justify-between rounded-xl bg-[#FAF9F5] px-4 py-3 border border-[#064B36]/10">
                      <div>
                        <p className="text-xs text-[#52605A]">Assigned Specialist</p>
                        <p className="text-sm font-bold text-[#111815]">
                          {selectedService.provider.fullName}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F3EE] px-3 py-1 text-xs font-semibold text-[#064B36]">
                        <ShieldCheck className="h-3.5 w-3.5 text-[#087A50]" />
                        {selectedService.provider.category}
                      </span>
                    </div>
                  )}
                </div>

                {/* 2. Date & Time Slot */}
                <div className="sahulat-card p-6">
                  <h2 className="text-base font-bold text-[#064B36]">
                    2. Date & Preferred Time Slot
                  </h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="sahulat-label">Appointment Date</label>
                      <div className="relative">
                        <Calendar className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#087A50]" />
                        <input
                          type="date"
                          min={todayISO}
                          {...register('scheduledDate', { required: 'Date is required' })}
                          className="sahulat-input pl-10"
                        />
                      </div>
                      {errors.scheduledDate && (
                        <p className="mt-1 text-xs text-rose-600">{errors.scheduledDate.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4">
                    <label className="sahulat-label">Available Time Slots</label>
                    <div className="grid gap-2.5 sm:grid-cols-2">
                      {slots.map((slot) => {
                        const active = watchedSlot === slot;
                        return (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setValue('timeSlot', slot)}
                            className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-xs font-semibold transition ${
                              active
                                ? 'border-[#087A50] bg-[#E8F3EE] text-[#064B36]'
                                : 'border-[#064B36]/15 bg-white text-[#52605A] hover:border-[#087A50]/50'
                            }`}
                          >
                            <Clock className="h-4 w-4 text-[#087A50]" />
                            {slot}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 3. Service Address */}
                <div className="sahulat-card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-bold text-[#064B36]">3. Service Address</h2>
                    {user?.savedAddresses?.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {user.savedAddresses.map((addr) => (
                          <button
                            key={addr._id}
                            type="button"
                            onClick={() => applySavedAddress(addr)}
                            className="rounded-full border border-[#087A50]/30 bg-[#E8F3EE] px-3 py-1 text-xs font-semibold text-[#064B36] hover:bg-[#087A50] hover:text-white"
                          >
                            Use {addr.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label className="sahulat-label">Label</label>
                      <input
                        type="text"
                        placeholder="Home / Office"
                        {...register('addressLabel')}
                        className="sahulat-input"
                      />
                    </div>
                    <div>
                      <label className="sahulat-label">City</label>
                      <input
                        type="text"
                        placeholder="Lahore"
                        {...register('city', { required: 'City is required' })}
                        className="sahulat-input"
                      />
                      {errors.city && (
                        <p className="mt-1 text-xs text-rose-600">{errors.city.message}</p>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="sahulat-label">Street / House / Apartment</label>
                      <div className="relative">
                        <MapPin className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#087A50]" />
                        <input
                          type="text"
                          placeholder="House 42-B, Street 9, Sector Z"
                          {...register('street', { required: 'Street address is required' })}
                          className="sahulat-input pl-10"
                        />
                      </div>
                      {errors.street && (
                        <p className="mt-1 text-xs text-rose-600">{errors.street.message}</p>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="sahulat-label">Neighborhood / Sector</label>
                      <input
                        type="text"
                        placeholder="DHA Phase 5"
                        {...register('area', { required: 'Area / sector is required' })}
                        className="sahulat-input"
                      />
                      {errors.area && (
                        <p className="mt-1 text-xs text-rose-600">{errors.area.message}</p>
                      )}
                    </div>
                    <div className="sm:col-span-2">
                      <label className="sahulat-label">Optional Instructions</label>
                      <textarea
                        rows={3}
                        placeholder="Gate landmark, parking notes, or specific appliance details..."
                        {...register('instructions')}
                        className="sahulat-input"
                      />
                    </div>
                  </div>
                </div>

                {/* 4. Payment Preference */}
                <div className="sahulat-card p-6">
                  <h2 className="text-base font-bold text-[#064B36]">4. Payment Preference</h2>
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {[
                      {
                        value: 'Wallet',
                        title: 'Sahulat Wallet',
                        sub: 'Pay directly after booking with instant receipt',
                        icon: Wallet,
                      },
                      {
                        value: 'Cash on Service',
                        title: 'Cash on Service',
                        sub: 'Pay in cash after service completion',
                        icon: Banknote,
                      },
                    ].map((opt) => {
                      const Icon = opt.icon;
                      const active = watchedPaymentMethod === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setValue('paymentMethod', opt.value)}
                          className={`flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                            active
                              ? 'border-[#087A50] bg-[#E8F3EE]'
                              : 'border-[#064B36]/15 bg-white hover:border-[#087A50]/40'
                          }`}
                        >
                          <Icon className="mt-0.5 h-5 w-5 text-[#087A50]" />
                          <div>
                            <p className="text-sm font-bold text-[#111815]">{opt.title}</p>
                            <p className="text-xs text-[#52605A]">{opt.sub}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Booking Summary */}
              <aside className="lg:col-span-4">
                <div className="sahulat-card p-6 sticky top-24">
                  <h2 className="text-lg font-extrabold text-[#064B36]">Booking Summary</h2>

                  {selectedService && (
                    <div className="mt-4 space-y-3 border-b border-[#F2F3F0] pb-4 text-sm">
                      <div>
                        <p className="font-bold text-[#111815]">{selectedService.title}</p>
                        <p className="text-xs text-[#52605A]">
                          {selectedService.provider?.fullName} • {selectedService.city}
                        </p>
                      </div>
                      <div className="flex justify-between text-xs text-[#52605A]">
                        <span>Date</span>
                        <span className="font-semibold text-[#111815]">
                          {watch('scheduledDate')}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-[#52605A]">
                        <span>Time Slot</span>
                        <span className="font-semibold text-[#111815]">{watchedSlot}</span>
                      </div>
                    </div>
                  )}

                  <div className="mt-4 space-y-2.5 text-sm">
                    <div className="flex justify-between text-[#52605A]">
                      <span>Service Charge</span>
                      <span className="font-semibold text-[#111815]">
                        {formatPrice(servicePrice)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#52605A]">
                      <span>Platform Care Fee</span>
                      <span className="font-semibold text-[#111815]">
                        {formatPrice(platformFee)}
                      </span>
                    </div>
                    <div className="flex justify-between border-t border-[#F2F3F0] pt-3 text-base font-extrabold text-[#064B36]">
                      <span>Total ({currency})</span>
                      <span>{formatPrice(totalAmount)}</span>
                    </div>
                    {currency !== 'PKR' && (
                      <p className="text-[11px] text-[#52605A]">
                        Approximate display in {currency}. Billed in PKR ({formatPKR(totalAmount)}).
                      </p>
                    )}
                  </div>

                  <Button
                    type="submit"
                    loading={submitting}
                    size="lg"
                    className="mt-6 w-full"
                  >
                    Confirm Booking
                  </Button>
                </div>
              </aside>
            </form>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
}
