import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { Eye, EyeOff, Lock, Mail } from 'lucide-react';
import Navbar from '../components/layout/Navbar';
import Footer from '../components/layout/Footer';
import Button from '../components/common/Button';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage } from '../api/client';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  
const onSubmit = async (values) => {
  setServerError('');

  try {
    const data = await login(values);
    const fromPath = location.state?.from?.pathname;

    if (fromPath) {
      navigate(fromPath, { replace: true });
    } else if (data.user.role === 'admin') {
      navigate('/admin/dashboard', { replace: true });
    } else if (data.user.role === 'provider') {
      navigate('/provider/dashboard', { replace: true });
    } else {
      navigate('/services', { replace: true });
    }
  } catch (err) {
    setServerError(
      getApiErrorMessage(err, 'Login failed. Please check your credentials.')
    );
  }
};


  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F5]">
      <Navbar />

      <main className="flex-1 flex items-center justify-center py-12 px-4 page-enter">
        <div className="w-full max-w-md sahulat-card p-7 sm:p-9">
          <span className="text-xs font-bold uppercase tracking-widest text-[#087A50]">
            Welcome Back
          </span>
          <h1 className="mt-1.5 text-2xl font-extrabold text-[#064B36]">Sign in to SAHULAT</h1>
          <p className="mt-1 text-sm text-[#52605A]">
            Access your bookings, Sahulat Wallet, or provider workspace.
          </p>

          {serverError && (
            <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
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
                      message: 'Enter a valid email address',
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
              <label className="sahulat-label">Password</label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#087A50]" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  {...register('password', {
                    required: 'Password is required',
                    minLength: { value: 6, message: 'Minimum 6 characters required' },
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
              Sign In
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#52605A]">
            New to Sahulat?{' '}
            <Link to="/register" className="font-bold text-[#087A50] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
