import { useMemo } from 'react';
import useMopakContext from '../hooks/useMopakContext';
import { findLok, findArt, LOKACIJE, TREBOVANJE_STATUSES, locColor } from '../config/mopakConfig';
import { MOCK_TREBOVANJA, MOCK_ARTIKLI, MOCK_MIN_STANJA, generateZadaci } from '../mock/mopakMockData';
import KpiCard from '../components/dashboard/KpiCard';
import LocationGrid from '../components/dashboard/LocationGrid';
import AlertList from '../components/dashboard/AlertList';
import OrderCard from '../components/shared/OrderCard';

function countAlerts(stanje, activeLok) {
  const isAll = activeLok === 'sve';
  const locs = isAll ? LOKACIJE : LOKACIJE.filter((l) => l.id === activeLok);
  let n = 0;
  locs.forEach((l) => {
    const ms = MOCK_MIN_STANJA[l.id] || {};
    const st = stanje[l.id] || {};
    Object.entries(ms).forEach(([aid, min]) => {
      if ((st[aid] || 0) < min) n++;
    });
  });
  return n;
}

export default function MopakDashboardPage() {
  const { activeLok, setActiveLok, stanje } = useMopakContext();
  const isAll = activeLok === 'sve';

  const tAkt = useMemo(
    () =>
      isAll
        ? MOCK_TREBOVANJA.filter((t) => t.status !== 'ISPORUCENO')
        : MOCK_TREBOVANJA.filter((t) => t.lok === activeLok && t.status !== 'ISPORUCENO'),
    [activeLok, isAll]
  );
  const naPutu = useMemo(
    () =>
      isAll
        ? MOCK_TREBOVANJA.filter((t) => t.status === 'POSLATO')
        : MOCK_TREBOVANJA.filter((t) => t.lok === activeLok && t.status === 'POSLATO'),
    [activeLok, isAll]
  );
  const zadaci = useMemo(() => generateZadaci(stanje), [stanje]);
  const zAkt = useMemo(
    () =>
      isAll
        ? zadaci.filter((z) => z.status !== 'ZAVRSENO')
        : zadaci.filter(
            (z) => (z.vlasnik === activeLok || z.lok === activeLok) && z.status !== 'ZAVRSENO'
          ),
    [zadaci, activeLok, isAll]
  );
  const alertCount = useMemo(() => countAlerts(stanje, activeLok), [stanje, activeLok]);

  const kpis = useMemo(
    () => [
      { value: tAkt.length, label: 'Trebovanja', color: '#60a5fa', icon: '📋' },
      { value: naPutu.length, label: 'Na putu', color: '#fb923c', icon: '🚚' },
      { value: zAkt.length, label: 'Zadaci', color: '#fbbf24', icon: '⚡' },
      {
        value: alertCount,
        label: 'Alarmi',
        color: alertCount > 0 ? '#fb7185' : '#4ade80',
        icon: alertCount > 0 ? '⚠️' : '✅',
      },
    ],
    [tAkt.length, naPutu.length, zAkt.length, alertCount]
  );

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
        <>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-white/30 mb-2.5">
              Lokacije
            </div>
            <LocationGrid
              stanje={stanje}
              zadaci={zadaci}
              onLocationClick={handleLocationClick}
            />
          </div>
        </>
      )}

      <div>
        <AlertList stanje={stanje} activeLok={activeLok} limit={6} />
      </div>

      <div>
        <div className="text-[11px] font-bold uppercase tracking-wider text-white/30 mb-2.5">
          Trebovanja · {tAkt.length}
        </div>
        {tAkt.length === 0 ? (
          <div className="text-white/30 text-sm py-4">Nema aktivnih trebovanja</div>
        ) : (
          tAkt.slice(0, 5).map((t) => (
            <OrderCard
              key={t.id}
              id={t.id}
              dotColor={locColor(t.lok)}
              subtitle={findLok(t.lok)?.naziv ?? t.lok}
              status={t.status}
              statusMap={TREBOVANJE_STATUSES}
              metaLine={`${t.stavke.length} stavki · ${t.datum}${t.nap ? ` · ${t.nap}` : ''}${t.kreirao ? ` · ${t.kreirao}` : ''}`}
              rokTime={t.rok}
              items={t.stavke.map((s) => ({
                label: findArt(s.a, MOCK_ARTIKLI)?.naziv || s.a,
                qty: s.k,
              }))}
            />
          ))
        )}
      </div>
    </div>
  );
}
