import { useEffect, useState } from 'react';

export function useLocalDate() {
  const [today, setToday] = useState(() => new Date());
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  useEffect(() => {
    const midnight = new Date(today);
    midnight.setHours(24, 0, 0, 0);
    const timer = window.setTimeout(() => setToday(new Date()), midnight.getTime() - Date.now());
    return () => window.clearTimeout(timer);
  }, [today]);

  return { year, label: [day, month, year].join(' · '), iso: [year, month, day].join('-') };
}
