import GlassCard from '../shared/GlassCard';
import { LOKACIJE, locColor } from '../../config/mopakConfig';

export default function LocationGrid({ stanje, onLocationClick }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fill,minmax(155px,1fr))] gap-2">
      {LOKACIJE.map((l) => {
        // Count alerts from live data
        const items = stanje[l.id];
        let alC = 0;
        let totalItems = 0;
        if (Array.isArray(items)) {
          totalItems = items.length;
          items.forEach(item => {
            if (item.minZaliha > 0 && (item.kolicina ?? 0) < item.minZaliha) alC++;
          });
        }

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
              <span>Artikli</span>
              <span className="font-mono font-semibold text-white/40">{totalItems}</span>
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
