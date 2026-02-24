import { useOutletContext } from 'react-router-dom';

/**
 * Hook to access MOPAK context from MopakLayout.
 *
 * Context shape:
 * {
 *   activeLok: string,         // 'sve' | lokacija UUID
 *   setActiveLok: fn,
 *   showToast: fn(msg),
 *   stanje: { [lokUUID]: [{sifra, naziv, kolicina, jm, minZaliha, ...}] },
 *   setStanje: fn,
 *   loading: boolean,
 *   refreshStanje: fn(lokId?),   // refresh single or all locations
 *   refreshBadges: fn(),
 * }
 */
export default function useMopakContext() {
  return useOutletContext();
}
