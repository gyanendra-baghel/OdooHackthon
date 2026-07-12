'use client';

import { useEffect, useState } from 'react';
import { api, apiError } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import SectionCard from '@/components/shared/SectionCard';
import type { SmtpSettings } from '@/lib/types';

/**
 * SMTP credential editor. Rendered only for platform ADMINs (Settings page gates
 * it) — the reminder feature reads these server-side to send mail.
 */
export default function SmtpSettingsForm() {
  const [host, setHost] = useState('');
  const [port, setPort] = useState(587);
  const [secure, setSecure] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [fromEmail, setFromEmail] = useState('');
  const [fromName, setFromName] = useState('');
  const [hasPassword, setHasPassword] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let alive = true;
    api
      .get<{ smtp: SmtpSettings | null }>('/settings/smtp')
      .then(({ data }) => {
        if (!alive || !data.smtp) return;
        const s = data.smtp;
        setHost(s.host);
        setPort(s.port);
        setSecure(s.secure);
        setUsername(s.username);
        setFromEmail(s.fromEmail);
        setFromName(s.fromName || '');
        setHasPassword(s.hasPassword);
      })
      .catch((e) => { if (alive) setError(apiError(e)); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const { data } = await api.put<{ smtp: SmtpSettings }>('/settings/smtp', {
        host,
        port,
        secure,
        username,
        fromEmail,
        fromName: fromName || null,
        // Only send password when the admin typed a new one; blank keeps the stored value.
        ...(password ? { password } : {}),
      });
      setHasPassword(data.smtp.hasPassword);
      setPassword('');
      setSaved(true);
    } catch (err) {
      setError(apiError(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <SectionCard title="Email (SMTP)"><p className="text-sm text-slate-500">Loading…</p></SectionCard>;

  return (
    <SectionCard title="Email (SMTP)">
      <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
        Outgoing mail server used for reminders. Only admins can view or change these credentials.
      </p>
      {error && <p className="entity-form__error mb-3">{error}</p>}
      {saved && <p className="mb-3 text-sm text-green-600">SMTP settings saved.</p>}
      <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5 md:col-span-2">
          <Label htmlFor="smtpHost" className="text-xs font-semibold uppercase text-slate-500">Host</Label>
          <Input id="smtpHost" value={host} onChange={(e) => setHost(e.target.value)} placeholder="smtp.example.com" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="smtpPort" className="text-xs font-semibold uppercase text-slate-500">Port</Label>
          <Input id="smtpPort" type="number" value={port} onChange={(e) => setPort(Number(e.target.value))} required />
        </div>
        <div className="flex items-end gap-2 pb-1.5">
          <input id="smtpSecure" type="checkbox" checked={secure} onChange={(e) => setSecure(e.target.checked)} className="accent-blue-600 h-4 w-4" />
          <Label htmlFor="smtpSecure" className="text-sm text-slate-600 dark:text-slate-300">Use TLS/SSL (secure)</Label>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="smtpUser" className="text-xs font-semibold uppercase text-slate-500">Username</Label>
          <Input id="smtpUser" value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="off" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="smtpPass" className="text-xs font-semibold uppercase text-slate-500">Password</Label>
          <Input
            id="smtpPass"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={hasPassword ? '•••••••• (unchanged)' : ''}
            autoComplete="new-password"
            required={!hasPassword}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="smtpFromEmail" className="text-xs font-semibold uppercase text-slate-500">From email</Label>
          <Input id="smtpFromEmail" type="email" value={fromEmail} onChange={(e) => setFromEmail(e.target.value)} placeholder="fleet@example.com" required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="smtpFromName" className="text-xs font-semibold uppercase text-slate-500">From name</Label>
          <Input id="smtpFromName" value={fromName} onChange={(e) => setFromName(e.target.value)} placeholder="Fleet Operations" />
        </div>
        <div className="md:col-span-2 flex justify-end">
          <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save SMTP settings'}</Button>
        </div>
      </form>
    </SectionCard>
  );
}
