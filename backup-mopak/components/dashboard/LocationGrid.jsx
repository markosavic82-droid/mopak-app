import GlassCard from '../shared/GlassCard';
import { LOKACIJE, locColor } from '../../config/mopakConfig';
import { MOCK_MIN_STANJA } from '../../mock/mopakMockData';

export default function LocationGrid({ stanje, zadaci, onLocationClick }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(155px,1fr))] gap-2">
      {LOKACIJE.map((l) => {
        const zC = zadaci.filter(
          (z) => (z.vlasnik === l.id || z.lok === l.id) && z.status !== 'ZAVRSENO'
        ).length;
        const ms = MOCK_MIN_STANJA[l.id] || {};
        const st = stanje[l.id] || {};
        const alC = Object.entries(ms).filter(([a, m]) => (st[a] || 0) < m).length;

        return (
          <GlassCard
            key={l.id}
            className="p-3.5 cursor-pointer transition-colors hover:border-white/20"
            onClick={() => onLocationClick(l.id)}
          >
            <div className="flex items-center gap-2 mb-2.5">
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ background: locColor(l.id) }}
              />
              <span className="font-bold text-sm truncate">{l.naziv}</span>
            </div>
            <div className="flex justify-between text-xs text-white/50 py-0.5">
              <span>Zadaci</span>
              <span
                className={`font-mono font-semibold ${zC > 0 ? 'text-amber-400' : 'text-white/30'}`}
              >
                {zC}
              </span>
            </div>
            <div className="flex justify-between text-xs text-white/50 py-0.5">
              <span>Alarmi</span>
              <span
                className={`font-mono font-semibold ${alC > 0 ? 'text-rose-400' : 'text-emerald-400'}`}
              >
                {alC}
              </span>
            </div>
          </GlassCard>
        );
      })}
    </div>
  );
}
