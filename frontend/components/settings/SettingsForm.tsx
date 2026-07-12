'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import SectionCard from '@/components/shared/SectionCard';
import type { CompanySettingsPayload } from '@/lib/types';

interface Props {
  data: CompanySettingsPayload | null;
  onSave: (values: { name: string; email: string }) => Promise<void>;
}

export default function SettingsForm({ data, onSave }: Props) {
  const [name, setName] = useState(data?.settings?.name || data?.company.name || '');
  const [email, setEmail] = useState(data?.settings?.email || data?.company.email || '');
  const [saving, setSaving] = useState(false);


  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onSave({ name, email });
    setSaving(false);
  };

  return (
    <SectionCard title="General settings">
      <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="companyName" className="text-xs font-semibold uppercase text-slate-500">Company</Label>
          <Input id="companyName" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="companyEmail" className="text-xs font-semibold uppercase text-slate-500">Email</Label>
          <Input id="companyEmail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="md:col-span-2 flex justify-end">
          <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save settings'}</Button>
        </div>
      </form>
    </SectionCard>
  );
}
