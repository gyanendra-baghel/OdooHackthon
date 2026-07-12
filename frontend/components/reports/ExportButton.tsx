'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { api, apiError } from '@/lib/api';
import { Button } from '@/components/ui/button';

export default function ExportButton() {
  const [loading, setLoading] = useState(false);

  const handleExportCsv = async () => {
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

  const handleExportPdf = () => {
    window.print();
  };

  return (
    <div className="flex gap-2">
      <Button variant="outline" size="sm" onClick={handleExportCsv} disabled={loading} className="no-print h-8 text-xs shrink-0 cursor-pointer">
        <Download size={14} className="mr-1.5" /> {loading ? 'Exporting…' : 'Export CSV'}
      </Button>
      <Button variant="outline" size="sm" onClick={handleExportPdf} className="no-print h-8 text-xs shrink-0 cursor-pointer">
        <Download size={14} className="mr-1.5" /> Export PDF Report
      </Button>
    </div>
  );
}
