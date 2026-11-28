import { useEffect, useState } from 'react';

export function isAvailable(entries, name, color, size) {
  return !entries.some((entry) => entry.name === name && (entry.scope === 'product' || (entry.color === color && (entry.scope === 'color' || (entry.scope === 'size' && entry.size === size)))));
}

export default function useAvailability() {
  const [entries, setEntries] = useState([]);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/availability', { signal: controller.signal, cache: 'no-store' }).then((response) => {
      if (!response.ok) throw new Error('No disponible');
      return response.json();
    }).then((data) => { if (Array.isArray(data.unavailable)) setEntries(data.unavailable); }).catch(() => {});
    return () => controller.abort();
  }, []);
  return entries;
}
