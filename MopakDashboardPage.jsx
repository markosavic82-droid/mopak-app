import { useState, useEffect, useMemo } from 'react';
import useMopakContext from '../hooks/useMopakContext';
import { findLok, LOKACIJE, TREBOVANJE_STATUSES, locColor } from '../config/mopakConfig';
import { mopakService } from '../services/mopakService';
import KpiCard from '../components/dashboard/KpiCard';
import LocationGrid from '../components/dashboard/LocationGrid';
import AlertList from '../components/dashboard/AlertList';
import OrderCard from '../components/shared/OrderCard';

const CM_LOK_ID = 'f942aad4-78e9-4d05-b13b-253ad94d50e4';

export default function MopakDashboardPage() {
  const { activeLok, setActiveLok, stanje, loading } = useMopakContext();
  const isAll = activeLok === 'sve';

  // Live data state
  const [trebovanja, setTrebovanja] = useState([]);
  const [kpiData, setKpiData] = useState({ trebovanjaCount: 0, naPutuCount: 0, zadaciCount: 0 });
  const [loadingDash, setLoadingDash] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoadingDash(true);
      try {
        const [trebRes, kpiRes] = await Promise.allSettled([
          mopakService.getTrebovanja(isAll ? null : activeLok, 'active'),
          mopakService.getDashboardKpi(),
        ]);
        if (cancelled) return;
        if (trebRes.status === 'fulfilled') setTrebovanja(trebRes.value);
        if (kpiRes.status === 'fulfilled') setKpiData(kpiRes.value);
      } catch (e) {
        console.error('[Dashboard] load error:', e);
      } finally {
        if (!cancelled) setLoadingDash(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [activeLok, isAll]);

  // Count alerts from live stanje data
  const alertCount = useMemo(() => {
    const locs = isAll ? LOKACIJE : LOKACIJE.filter(l => l.id === activeLok);
    let n = 0;
    locs.forEach(l => {
      const items = stanje[l.id];
      if (!Array.isArray(items)) return;
      items.forEach(item => {
        if (item.minZaliha > 0 && (item.kolicina ?? 0) < item.minZaliha) n++;
      });
    });
    return n;
  }, [stanje, activeLok, isAll]);

  const kpis = useMemo(() => [
    { value: kpiData.trebovanjaCount || trebovanja.length, label: 'Trebovanja', color: '#60a5fa', icon: '📋' },
    { value: kpiData.naPutuCount || trebovanja.filter(t => t.status === 'POSLATO').length, label: 'Na putu', color: '#fb923c', icon: '🚚' },
    { value: kpiData.zadaciCount, label: 'Zadaci', color: '#fbbf24', icon: '⚡' },
    {
      value: alertCount,
      label: 'Alarmi',
      color: alertCount > 0 ? '#fb7185' : '#4ade80',
      icon: alertCount > 0 ? '⚠️' : '✅',
    },
  ], [kpiData, trebovanja, alertCount]);

  const handleLocationClick = (lokId) => {
    setActiveLok(lokId);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {kpis.map((k) => (
          <KpiCard key={k.label} value={k.value} label={k.label} icon={k.icon} color={k.color} />
        ))}
      </div>

      {isAll && (
        <div>
          <div className="text-[11px] font-bold uppercase tracking-wider text-white/30 mb-2.5">
            Lokacije
          </div>
          <LocationGrid
            stanje={stanje}
            onLocationClick={handleLocationClick}
          />
        </div>
      )}

      <div>
        <AlertList stanje={stanje} activeLok={activeLok} limit={6} />
      </div>

      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-white/30 mb-2.5">
          Trebovanja · {trebovanja.length}
        </div>
        {loadingDash ? (
          <div className="text-white/30 text-sm py-4 animate-pulse">Učitavam trebovanja...</div>
        ) : trebovanja.length === 0 ? (
          <div className="text-white/30 text-sm py-4">Nema aktivnih trebovanja</div>
        ) : (
          trebovanja.slice(0, 5).map((t) => (
            <OrderCard
              key={t.id}
              id={t.order_number || t.id}
              dotColor={locColor(t.lokacija_id)}
              subtitle={findLok(t.lokacija_id)?.naziv ?? t.lokacija_code ?? ''}
              status={t.status}
              statusMap={TREBOVANJE_STATUSES}
              metaLine={`${(t.mopak_order_items || []).length} stavki · ${t.created_at ? new Date(t.created_at).toLocaleString('sr') : ''}${t.napomena ? ` · ${t.napomena}` : ''}${t.kreirao_ime ? ` · ${t.kreirao_ime}` : ''}`}
              items={(t.mopak_order_items || []).map((s) => ({
                label: s.naziv || s.ac_ident,
                qty: s.narucena_kol,
              }))}
            />
          ))
        )}
      </div>
    </div>
  );
}
