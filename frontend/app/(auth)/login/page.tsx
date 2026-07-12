'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from '@/lib/auth-client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Truck,
  MapPin,
  Shield,
  CircleDollarSign,
  Mail,
  Lock,
} from 'lucide-react';

const DEMO = [
  { label: 'Company Admin', email: 'admin@transitops.dev' },
  { label: 'Fleet Manager', email: 'manager@transitops.dev' },
  { label: 'Dispatcher', email: 'dispatcher@transitops.dev' },
  { label: 'Safety Officer', email: 'safety@transitops.dev' },
  { label: 'Financial Analyst', email: 'finance@transitops.dev' },
];
const DEMO_PASSWORD = 'Password123!';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@transitops.dev');
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const { error } = await signIn.email({ email, password });
    setLoading(false);
    if (error) {
      setError(error.message || 'Sign-in failed');
      return;
    }
    router.push('/dashboard');
  };

  const getRoleIcon = (label: string) => {
    switch (label) {
      case 'Company Admin':
      case 'Fleet Manager':
        return Truck;
      case 'Dispatcher':
        return MapPin;
      case 'Safety Officer':
        return Shield;
      case 'Financial Analyst':
        return CircleDollarSign;
      default:
        return Truck;
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-slate-100 dark:bg-slate-950 lg:bg-white lg:dark:bg-slate-900 font-sans">
      {/* Left Column - Desktop Side Panel */}
      <div className="hidden lg:flex lg:col-span-5 bg-slate-950 flex-col justify-between p-12 xl:p-16 text-white relative overflow-hidden">
        {/* Background Looping YouTube Video */}
        <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
          <iframe
            src="https://www.youtube.com/embed/9lLGv6cAw0s?autoplay=1&mute=1&loop=1&playlist=9lLGv6cAw0s&controls=0&showinfo=0&rel=0&modestbranding=1&playsinline=1"
            title="Background Video"
            className="absolute top-1/2 left-1/2 w-[350%] h-[350%] -translate-x-1/2 -translate-y-1/2 object-cover pointer-events-none border-0"
            allow="autoplay; encrypted-media"
            tabIndex={-1}
          />
        </div>

        {/* Dark Blue Overlay with Blur */}
        <div className="absolute inset-0 z-10 bg-blue-950/75 backdrop-blur-sm pointer-events-none" />

        {/* Logo Header */}
        <div className="relative z-20 flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-600 text-white shadow-sm">
            <Truck size={20} />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white animate-fade-in">TransitOps</h1>
            <p className="text-[10px] text-slate-400 font-medium tracking-wide">Smart Transport Operations Platform</p>
          </div>
        </div>

        {/* Informational Center Section */}
        <div className="relative z-20 my-auto flex flex-col gap-5 max-w-sm">
          <div className="space-y-1">
            <h2 className="text-lg font-bold tracking-tight text-white">
              One login, dynamic roles
            </h2>
            <p className="text-xs text-slate-400 font-light">
              This system supports company-scoped role-based access control.
            </p>
          </div>

          <div className="flex flex-col gap-3">
            {DEMO.map((role) => {
              const RoleIcon = getRoleIcon(role.label);
              return (
                <div
                  key={role.label}
                  className="flex items-center gap-3 text-slate-300 py-1"
                >
                  <div className="flex items-center justify-center w-8 h-8 rounded bg-slate-900 text-slate-400">
                    <RoleIcon size={16} />
                  </div>
                  <span className="text-xs font-medium">{role.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="relative z-20 text-[10px] text-slate-500 uppercase tracking-widest font-semibold">
          TransitOps &copy; 2026 &middot; RBAC Enabled
        </div>
      </div>

      {/* Right Column - Login Form */}
      <div className="col-span-12 lg:col-span-7 flex flex-col justify-center items-center p-6 sm:p-12 md:p-16 bg-slate-50 dark:bg-slate-950 lg:bg-white lg:dark:bg-slate-900">
        <div className="w-full max-w-[360px] flex flex-col gap-6">
          {/* Mobile Branding Header */}
          <div className="flex lg:hidden items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-600 text-white shadow-sm">
              <Truck size={20} />
            </div>
            <div>
              <h1 className="text-lg font-bold text-slate-900 dark:text-slate-100">TransitOps</h1>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">Smart Transport Operations Platform</p>
            </div>
          </div>

          {/* Form Header */}
          <div className="space-y-1">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Sign in to your account</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Enter your credentials to continue</p>
            <a href="/signup" className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400">Create company admin account</a>
          </div>

          {/* Login Form */}
          <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
            <div className="space-y-3">
              {/* Email Field */}
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Email
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={16} />
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@transitops.dev"
                    className="pl-9 h-10 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus-visible:border-blue-500 focus-visible:ring-blue-100"
                    required
                  />
                </div>
              </div>

              {/* Password Field */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <Label htmlFor="password" className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Password
                  </Label>
                  <a href="#" className="text-xs font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                    Forgot password?
                  </a>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500" size={16} />
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-9 h-10 border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus-visible:border-blue-500 focus-visible:ring-blue-100"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Remember Me checkbox */}
            <div className="flex items-center space-x-2 py-0.5">
              <input
                type="checkbox"
                id="remember"
                className="h-4 w-4 rounded border-slate-300 dark:border-slate-800 text-blue-600 focus:ring-blue-500 accent-blue-600 cursor-pointer"
                defaultChecked
              />
              <label htmlFor="remember" className="text-xs font-medium text-slate-600 dark:text-slate-400 select-none cursor-pointer">
                Remember me
              </label>
            </div>

            {/* Error Message */}
            {error && (
              <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/50 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-red-600 dark:bg-red-400 rounded-full shrink-0" />
                {error}
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              disabled={loading}
              className="w-full h-10 bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-700 font-semibold tracking-wide rounded-lg shadow-sm transition-colors cursor-pointer"
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}
            </Button>
          </form>

          {/* Quick Connect / Demo Accounts Panel */}
          <div className="border-t border-slate-100 dark:border-slate-800 pt-5 mt-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-2.5 text-center lg:text-left">
              Quick Connect (Demo Accounts)
            </p>
            <div className="grid grid-cols-2 gap-2">
              {DEMO.map((role) => {
                const isSelected = email === role.email;
                const RoleIcon = getRoleIcon(role.label);
                return (
                  <button
                    key={role.email}
                    type="button"
                    onClick={() => {
                      setEmail(role.email);
                      setPassword(DEMO_PASSWORD);
                    }}
                    className={`flex items-center gap-2 p-2 rounded border text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-blue-50 dark:bg-blue-950/30 border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-400 font-medium'
                        : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-850'
                    }`}
                  >
                    <RoleIcon size={14} className={isSelected ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500'} />
                    <span className="text-[11px] truncate">{role.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
