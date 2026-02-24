import GlassCard from '../shared/GlassCard';
import { LOKACIJE, findLok } from '../../config/mopakConfig';

export default function AlertList({ stanje, activeLok, limit = 6 }) {
  const isAll = activeLok === 'sve';
  const locs = isAll ? LOKACIJE : LOKACIJE.filter((l) => l.id === activeLok);

  // Build alerts from live data
  // stanje[lokId] = [ {sifra, naziv, kolicina, jm, minZaliha, ...} ]
  const alerts = [];
  locs.forEach((l) => {
    const items = stanje[l.id];
    if (!Array.isArray(items)) return;
    items.forEach((item) => {
      const qty = item.kolicina ?? 0;
      const min = item.minZaliha;
      if (min != null && min > 0 && qty < min) {
        alerts.push({
          lokId: l.id,
          sifra: item.sifra,
          naziv: item.naziv || item.sifra,
          jm: item.jm || '',
          qty,
          min,
          cr: qty < min * 0.5,
        });
      }
    });
  });
  alerts.sort((x, y) => (x.cr === y.cr ? 0 : x.cr ? -1 : 1));

  if (alerts.length === 0) return null;

  return (
    <div>
      <div className="text-[11px] font-bold uppercase tracking-wider text-white/30 mb-2.5">
        ⚠️ Ispod min stanja · {alerts.length}
      </div>
      {alerts.slice(0, limit).map((a) => (
        <GlassCard
          key={`${a.lokId}-${a.sifra}`}
          className="p-2.5 mb-1.5"
          style={{
            borderLeft: `3px solid ${a.cr ? '#fb7185' : '#fbbf24'}`,
            borderRadius: '4px 16px 16px 4px',
          }}
        >
          <div className="flex justify-between items-center">
            <div className="min-w-0">
              <div className="font-semibold text-[13px] text-white/90">{a.naziv}</div>
              <div className="text-[11px] text-white/40">
                {findLok(a.lokId)?.skr} — {Math.round(a.qty * 100) / 100}/{a.min} {a.jm}
              </div>
            </div>
            <span className="text-sm shrink-0">{a.cr ? '🔴' : '🟡'}</span>
          </div>
        </GlassCard>
      ))}
    </div>
  );
}
