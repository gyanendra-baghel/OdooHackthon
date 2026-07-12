import { useEffect, useState } from 'react';
import { getCurrentUser } from './permissions';
import type { CurrentUser } from './types';

export function useCurrentUser() {
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    getCurrentUser()
      .then((value) => { if (alive) setUser(value); })
      .catch(() => { if (alive) setUser(null); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  return { user, loading };
}
