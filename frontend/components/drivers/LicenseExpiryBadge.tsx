import { expiryTier, fmtDate } from '@/lib/utils';

export default function LicenseExpiryBadge({ expiryDate }: { expiryDate: string | Date }) {
  const tier = expiryTier(expiryDate);
  return <span className={`expiry-badge expiry-badge--${tier}`}>{fmtDate(expiryDate)}</span>;
}
