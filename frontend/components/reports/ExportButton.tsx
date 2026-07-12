'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { api, apiError } from '@/lib/api';
import { Button } from '@/components/ui/button';

export default function ExportButton() {
  const [loading, setLoading] = useState(false);

  const handleExport = async () => {
    setLoading(true);
    try {
      const res = await api.get('/reports/export/csv', { responseType: 'blob' });
      const url = URL.createObjectURL(res.data as Blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'transitops-report.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert(apiError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button variant="outline" onClick={handleExport} disabled={loading}>
      <Download size={14} /> {loading ? 'Exporting…' : 'Export CSV'}
    </Button>
  );
}
