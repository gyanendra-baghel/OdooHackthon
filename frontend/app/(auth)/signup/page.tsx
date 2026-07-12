'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, apiError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Building2, Mail, Lock, User, Truck } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ companyName: '', adminName: '', adminEmail: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (key: keyof typeof form, value: string) => setForm((current) => ({ ...current, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    try {
      await api.post('/companies/signup', {
        companyName: form.companyName,
        adminName: form.adminName,
        adminEmail: form.adminEmail,
        password: form.password,
      });
      router.push('/login');
    } catch (e) {
      setError(apiError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 bg-slate-50 dark:bg-slate-950 font-sans">
      <div className="hidden lg:flex lg:col-span-5 bg-slate-950 flex-col justify-between p-12 xl:p-16 text-white">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-600 text-white shadow-sm"><Truck size={20} /></div>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-white">TransitOps</h1>
            <p className="text-[10px] text-slate-400 font-medium tracking-wide">Smart Transport Operations Platform</p>
          </div>
        </div>
        <div className="my-auto max-w-sm space-y-3">
          <h2 className="text-lg font-bold tracking-tight text-white">Create a company workspace</h2>
          <p className="text-xs text-slate-400">The first account becomes the company admin and can create custom roles and permissions.</p>
        </div>
        <div className="text-[10px] text-slate-500 uppercase tracking-widest font-semibold">TransitOps &copy; 2026</div>
      </div>

      <div className="col-span-12 lg:col-span-7 flex flex-col justify-center items-center p-6 sm:p-12 md:p-16 bg-slate-50 dark:bg-slate-950 lg:bg-white lg:dark:bg-slate-900">
        <div className="w-full max-w-[400px] flex flex-col gap-6">
          <div className="space-y-1">
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Register company admin</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Create a company and the first admin user.</p>
          </div>

          <form className="flex flex-col gap-4" onSubmit={submit}>
            <Field icon={Building2} id="company" label="Company" value={form.companyName} onChange={(v) => update('companyName', v)} />
            <Field icon={User} id="admin" label="Admin name" value={form.adminName} onChange={(v) => update('adminName', v)} />
            <Field icon={Mail} id="email" label="Admin email" type="email" value={form.adminEmail} onChange={(v) => update('adminEmail', v)} />
            <Field icon={Lock} id="password" label="Password" type="password" value={form.password} onChange={(v) => update('password', v)} />
            <Field icon={Lock} id="confirmPassword" label="Confirm password" type="password" value={form.confirmPassword} onChange={(v) => update('confirmPassword', v)} />

            {error && <div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-100 dark:border-red-900/50 rounded-lg text-xs font-medium text-red-600 dark:text-red-400">{error}</div>}
            <Button type="submit" disabled={loading} className="w-full h-10 bg-blue-600 text-white hover:bg-blue-700 font-semibold rounded-lg">
              {loading ? 'Creating...' : 'Create company'}
            </Button>
          </form>
          <p className="text-xs text-slate-500">Already have an account? <Link className="text-blue-600 font-semibold" href="/login">Sign in</Link></p>
        </div>
      </div>
    </div>
  );
}

function Field({ icon: Icon, id, label, value, onChange, type = 'text' }: { icon: typeof Building2; id: string; label: string; value: string; onChange: (value: string) => void; type?: string }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id} className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</Label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
        <Input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} className="pl-9 h-10" required />
      </div>
    </div>
  );
}
