import GlassCard from '../shared/GlassCard';
import { LOKACIJE, findLok, findArt } from '../../config/mopakConfig';
import { MOCK_ARTIKLI, MOCK_MIN_STANJA } from '../../mock/mopakMockData';

export default function AlertList({ stanje, activeLok, limit = 6 }) {
  const isAll = activeLok === 'sve';
  const locs = isAll ? LOKACIJE : LOKACIJE.filter((l) => l.id === activeLok);

  const alerts = [];
  locs.forEach((l) => {
    const ms = MOCK_MIN_STANJA[l.id] || {};
    const st = stanje[l.id] || {};
    Object.entries(ms).forEach(([aid, min]) => {
      const qty = st[aid] || 0;
      if (qty < min) alerts.push({ lokId: l.id, aid, qty, min, cr: qty < min * 0.5 });
    });
  });
  alerts.sort((x, y) => (x.cr === y.cr ? 0 : x.cr ? -1 : 1));

  if (alerts.length === 0) return null;

  return (
    <div>
      <div className="text-[11px] font-bold uppercase tracking-wider text-white/30 mb-2.5">
        ⚠️ Ispod min stanja · {alerts.length}
      </div>
      {alerts.slice(0, limit).map((a, i) => {
        const ar = findArt(a.aid, MOCK_ARTIKLI);
        return (
          <GlassCard
            key={`${a.lokId}-${a.aid}`}
            className="p-2.5 mb-1.5"
            style={{
              borderLeft: `3px solid ${a.cr ? '#fb7185' : '#fbbf24'}`,
              borderRadius: '4px 16px 16px 4px',
            }}
          >
            <div className="flex justify-between items-center">
              <div className="min-w-0">
                <div className="font-semibold text-[13px] text-white/90">{ar?.naziv}</div>
                <div className="text-[11px] text-white/40">
                  {findLok(a.lokId)?.skr} — {a.qty}/{a.min} {ar?.jm}
                </div>
              </div>
              <span className="text-sm shrink-0">{a.cr ? '🔴' : '🟡'}</span>
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
}
