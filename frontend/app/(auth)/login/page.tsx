'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { signIn } from '@/lib/auth-client';

const DEMO = [
  { label: 'Fleet Manager', email: 'manager@transitops.dev' },
  { label: 'Dispatcher', email: 'dispatcher@transitops.dev' },
  { label: 'Safety Officer', email: 'safety@transitops.dev' },
  { label: 'Financial Analyst', email: 'finance@transitops.dev' },
];
const DEMO_PASSWORD = 'Password123!';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('manager@transitops.dev');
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

  return (
    <div className="auth-shell">
      <form className="auth-card" onSubmit={handleSubmit}>
        <div>
          <h1 className="text-lg font-bold text-slate-800">TransitOps</h1>
          <p className="text-sm text-slate-500">Sign in to your operations console.</p>
        </div>

        <div className="entity-form">
          <div>
            <label>Email</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div>
            <label>Password</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
        </div>

        {error && <p className="entity-form__error">{error}</p>}

        <button type="submit" className="btn-primary justify-center" disabled={loading}>
          {loading ? 'Signing in…' : 'Sign in'}
        </button>

        <div className="border-t border-slate-200 pt-4">
          <p className="text-xs text-slate-400 mb-2">Demo accounts (password: {DEMO_PASSWORD})</p>
          <div className="grid grid-cols-2 gap-2">
            {DEMO.map((d) => (
              <button
                key={d.email}
                type="button"
                className="btn-secondary justify-center text-xs"
                onClick={() => {
                  setEmail(d.email);
                  setPassword(DEMO_PASSWORD);
                }}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
