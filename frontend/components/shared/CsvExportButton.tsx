'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { api, apiError } from '@/lib/api';
import { Button } from '@/components/ui/button';

interface Props {
  endpoint: string;
  filename: string;
  params?: Record<string, string | number | undefined>;
  label?: string;
}

export default function CsvExportButton({ endpoint, filename, params, label = 'Export CSV' }: Props) {
  const [loading, setLoading] = useState(false);

  const download = async () => {
    setLoading(true);
    try {
      const res = await api.get(endpoint, { params, responseType: 'blob' });
      const url = URL.createObjectURL(res.data as Blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert(apiError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button type="button" variant="outline" onClick={download} disabled={loading}>
      <Download size={16} className="mr-1.5" />
      {loading ? 'Exporting...' : label}
    </Button>
  );
}
