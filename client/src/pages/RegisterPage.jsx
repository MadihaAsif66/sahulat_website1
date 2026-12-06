import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Briefcase, Eye, EyeOff, Lock, Mail, Phone, User } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../api/client';
import { SERVICE_CATEGORIES } from '../utils/i18n';

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const initialRole = searchParams.get('role') === 'provider' ? 'provider' : 'customer';

  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      role: initialRole,
      name: '',
      email: '',
      phone: '',
      city: 'Lahore',
      category: 'Home Cleaning',
      password: '',
    },
  });

  const selectedRole = watch('role');

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const data = await registerAccount(values);
      if (data.user.role === 'provider') {
        navigate('/provider/dashboard', { replace: true });
      } else {
        navigate('/services', { replace: true });
      }
    } catch (err) {
      setServerError(getApiErrorMessage(err, 'Registration failed. Please check your details.'));
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 px-4 page-enter">
        <div className="w-full max-w-lg sahulat-card p-7 sm:p-9">
          <span className="text-xs font-bold uppercase tracking-widest text-[#087A50]">
            Join SAHULAT
          </span>
          <h1 className="mt-1.5 text-2xl font-extrabold text-[#064B36]">
            Create your Sahulat account
          </h1>
          <p className="mt-1 text-sm text-[#52605A]">
            Choose whether you want to book everyday services or earn as a verified provider.
          </p>

          {/* Role Toggle */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setValue('role', 'customer')}
              className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-bold transition ${
                selectedRole === 'customer'
                  ? 'border-[#087A50] bg-[#E8F3EE] text-[#064B36]'
                  : 'border-[#064B36]/15 bg-white text-[#52605A]'
              }`}
            >
              <User className="h-4 w-4" />
              Customer
            </button>
            <button
              type="button"
              onClick={() => setValue('role', 'provider')}
              className={`flex items-center justify-center gap-2 rounded-xl border py-3 text-sm font-bold transition ${
                selectedRole === 'provider'
                  ? 'border-[#087A50] bg-[#E8F3EE] text-[#064B36]'
                  : 'border-[#064B36]/15 bg-white text-[#52605A]'
              }`}
            >
              <Briefcase className="h-4 w-4" />
              Service Provider
            </button>
          </div>

          {serverError && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="sahulat-label">Full Name</label>
              <input
                type="text"
                placeholder="e.g. Ayesha Siddiqui"
                {...register('name', {
                  required: 'Full name is required',
                  minLength: { value: 2, message: 'Enter at least 2 characters' },
                })}
                className="sahulat-input"
              />
              {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="sahulat-label">Email Address</label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#087A50]" />
                  <input
                    type="email"
                    placeholder="name@example.com"
                    {...register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Enter a valid email',
                      },
                    })}
                    className="sahulat-input pl-10"
                  />
                </div>
                {errors.email && (
                  <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="sahulat-label">Phone Number</label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#087A50]" />
                  <input
                    type="text"
                    placeholder="+92 300 1234567"
                    {...register('phone', { required: 'Phone number is required' })}
                    className="sahulat-input pl-10"
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-xs text-rose-600">{errors.phone.message}</p>
                )}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="sahulat-label">City</label>
                <select {...register('city')} className="sahulat-input">
                  <option value="Lahore">Lahore</option>
                  <option value="Karachi">Karachi</option>
                  <option value="Islamabad">Islamabad</option>
                  <option value="Rawalpindi">Rawalpindi</option>
                </select>
              </div>

              {selectedRole === 'provider' && (
                <div>
                  <label className="sahulat-label">Primary Skill Category</label>
                  <select {...register('category')} className="sahulat-input">
                    {SERVICE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              )}
            </div>

            <div>
              <label className="sahulat-label">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#087A50]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Minimum 6 characters"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Password must be at least 6 characters' },
                  })}
                  className="sahulat-input pl-10 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-3 top-2.5 text-[#52605A] hover:text-[#064B36]"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>
              )}
            </div>

            <Button type="submit" loading={isSubmitting} size="lg" className="w-full">
              {selectedRole === 'provider'
                ? 'Create Provider Account'
                : 'Create Customer Account'}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#52605A]">
            Already have an account?{' '}
            <Link to="/login" className="font-bold text-[#087A50] hover:underline">
              Sign in
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
