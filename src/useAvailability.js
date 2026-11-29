import { useEffect, useState } from 'react';

export function isAvailable(entries, name, color, size) {
  return !entries.some((entry) => entry.name === name && (entry.scope === 'product' || (entry.color === color && (entry.scope === 'color' || (entry.scope === 'size' && entry.size === size)))));
}

export default function useAvailability() {
  const [storeData, setStoreData] = useState({ unavailable: [], prices: [] });
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/availability', { signal: controller.signal, cache: 'no-store' }).then((response) => {
      if (!response.ok) throw new Error('No disponible');
      return response.json();
    }).then((data) => {
      setStoreData({
        unavailable: Array.isArray(data.unavailable) ? data.unavailable : [],
        prices: Array.isArray(data.prices) ? data.prices : [],
      });
    }).catch(() => {});
    return () => controller.abort();
  }, []);
  return storeData;
}
