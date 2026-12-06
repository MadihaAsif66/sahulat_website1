import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Plus, Trash2, User as UserIcon } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Button from '../components/common/Button';
import { StatusBadge } from '../components/common/Badge';
import { bookingsApi, userApi } from '../api/endpoints';
import { getApiErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useCurrency } from '../context/CurrencyContext';

export default function ProfilePage() {
  const { user, setUser, refreshUser } = useAuth();
  const { toggleLanguage } = useLanguage();
  const { formatPrice } = useCurrency();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [city, setCity] = useState(user?.city || 'Lahore');
  const [preferredLanguage, setPreferredLanguage] = useState(user?.preferredLanguage || 'en');

  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrArea, setAddrArea] = useState('');
  const [addrCity, setAddrCity] = useState(user?.city || 'Lahore');

  const [bookings, setBookings] = useState([]);
  const [saving, setSaving] = useState(false);
  const [addingAddr, setAddingAddr] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name || '');
      setPhone(user.phone || '');
      setCity(user.city || 'Lahore');
      setPreferredLanguage(user.preferredLanguage || 'en');
    }
  }, [user]);

  useEffect(() => {
    bookingsApi
      .myBookings()
      .then(({ data }) => setBookings((data.bookings || []).slice(0, 4)))
      .catch(() => {});
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const { data } = await userApi.updateProfile({
        name,
        phone,
        city,
        preferredLanguage,
      });
      setUser(data.user);
      toggleLanguage(preferredLanguage);
      setMessage('Profile settings updated.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not update profile.'));
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    setAddingAddr(true);
    setError('');
    setMessage('');
    try {
      await userApi.addAddress({
        label: addrLabel,
        street: addrStreet,
        area: addrArea,
        city: addrCity,
      });
      setAddrStreet('');
      setAddrArea('');
      await refreshUser();
      setMessage('Address saved to your profile.');
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not save address.'));
    } finally {
      setAddingAddr(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    setError('');
    try {
      await userApi.deleteAddress(addressId);
      await refreshUser();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not remove address.'));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5]">
      <Navbar />

      <main className="flex-1 py-10 page-enter">
        <div className="sahulat-container max-w-5xl space-y-8">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-[#087A50]">
              Account & Preferences
            </span>
            <h1 className="mt-1 text-3xl font-extrabold text-[#064B36]">User Profile</h1>
          </div>

          {message && (
            <div className="rounded-xl border border-[#087A50]/25 bg-[#E8F3EE] px-4 py-3 text-sm font-medium text-[#064B36]">
              {message}
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="grid gap-8 lg:grid-cols-12">
            {/* Personal Information */}
            <form onSubmit={handleSaveProfile} className="lg:col-span-6 sahulat-card p-6 space-y-4">
              <div className="flex items-center gap-2.5 border-b border-[#F2F3F0] pb-3">
                <UserIcon className="h-5 w-5 text-[#087A50]" />
                <h2 className="text-lg font-bold text-[#064B36]">Personal Information</h2>
              </div>

              <div>
                <label className="sahulat-label">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="sahulat-input"
                  required
                />
              </div>

              <div>
                <label className="sahulat-label">Email Address</label>
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="sahulat-input bg-[#F2F3F0] cursor-not-allowed"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="sahulat-label">Phone Number</label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+92 300 0000000"
                    className="sahulat-input"
                  />
                </div>
                <div>
                  <label className="sahulat-label">Primary City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="sahulat-input"
                  />
                </div>
              </div>

              <div>
                <label className="sahulat-label">Preferred Language</label>
                <select
                  value={preferredLanguage}
                  onChange={(e) => setPreferredLanguage(e.target.value)}
                  className="sahulat-input"
                >
                  <option value="en">English</option>
                  <option value="ur">اردو (Urdu)</option>
                </select>
              </div>

              <Button type="submit" loading={saving} className="w-full">
                Save Profile Changes
              </Button>
            </form>

            {/* Saved Addresses */}
            <div className="lg:col-span-6 space-y-6">
              <div className="sahulat-card p-6">
                <div className="flex items-center gap-2.5 border-b border-[#F2F3F0] pb-3">
                  <MapPin className="h-5 w-5 text-[#087A50]" />
                  <h2 className="text-lg font-bold text-[#064B36]">Saved Addresses</h2>
                </div>

                <div className="mt-4 space-y-2.5">
                  {!user?.savedAddresses?.length ? (
                    <p className="text-xs text-[#52605A]">No saved addresses yet.</p>
                  ) : (
                    user.savedAddresses.map((addr) => (
                      <div
                        key={addr._id}
                        className="flex items-center justify-between rounded-xl border border-[#064B36]/10 bg-[#FAF9F5] p-3.5"
                      >
                        <div>
                          <p className="text-xs font-bold text-[#064B36]">{addr.label}</p>
                          <p className="text-xs text-[#52605A]">
                            {addr.street}, {addr.area}, {addr.city}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteAddress(addr._id)}
                          className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                          title="Delete address"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleAddAddress} className="mt-5 space-y-3 border-t border-[#F2F3F0] pt-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#52605A]">
                    Add New Address
                  </p>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                      placeholder="Label (Home)"
                      className="sahulat-input"
                      required
                    />
                    <input
                      type="text"
                      value={addrCity}
                      onChange={(e) => setAddrCity(e.target.value)}
                      placeholder="City"
                      className="sahulat-input"
                      required
                    />
                  </div>
                  <input
                    type="text"
                    value={addrStreet}
                    onChange={(e) => setAddrStreet(e.target.value)}
                    placeholder="Street / House No."
                    className="sahulat-input"
                    required
                  />
                  <input
                    type="text"
                    value={addrArea}
                    onChange={(e) => setAddrArea(e.target.value)}
                    placeholder="Sector / Area (e.g. DHA Phase 5)"
                    className="sahulat-input"
                    required
                  />
                  <Button type="submit" variant="secondary" loading={addingAddr} className="w-full">
                    <Plus className="h-4 w-4" />
                    Add Address
                  </Button>
                </form>
              </div>
            </div>
          </div>

          {/* Recent Booking History */}
          <div className="sahulat-card p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#064B36]">Recent Booking History</h2>
              <Link to="/bookings" className="text-xs font-semibold text-[#087A50] hover:underline">
                View all
              </Link>
            </div>
            {bookings.length === 0 ? (
              <p className="mt-3 text-sm text-[#52605A]">No bookings recorded yet.</p>
            ) : (
              <div className="mt-4 divide-y divide-[#F2F3F0]">
                {bookings.map((b) => (
                  <div key={b._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <p className="text-sm font-bold text-[#111815]">{b.service?.title}</p>
                      <p className="text-xs text-[#52605A]">
                        {b.trackingNumber} • {b.scheduledDate}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-[#064B36]">
                        {formatPrice(b.totalAmount)}
                      </span>
                      <StatusBadge status={b.status} />
                    </div>
                  </div>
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
