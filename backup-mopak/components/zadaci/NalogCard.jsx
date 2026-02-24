import GlassCard from '../shared/GlassCard';
import StatusPill from '../shared/StatusPill';
import { findLok, locColor } from '../../config/mopakConfig';
import { PRODUCTION_STATUSES, PRIORITY_COLORS } from '../../config/mopakConfig';

export default function NalogCard({
  nalog,
  expanded,
  onToggle,
  onStartLine,
  onFinishLine,
  onSendToCM,
  onCancelClick,
}) {
  const statusInfo = PRODUCTION_STATUSES[nalog.status] || { label: nalog.status, color: '#94a3b8' };
  const priColor = PRIORITY_COLORS[nalog.pri] || PRIORITY_COLORS.normalan;
  const isOtkazan = nalog.status === 'OTKAZAN';
  const allLinesDone =
    nalog.lines?.length > 0 && nalog.lines.every((l) => l.status === 'ZAVRSENO');
  const canSendToCM = nalog.status === 'ZA_SLANJE';

  return (
    <GlassCard
      className={`overflow-hidden ${isOtkazan ? 'opacity-80' : ''}`}
      style={{ borderLeft: `3px solid ${priColor}` }}
    >
      {isOtkazan && (
        <div className="px-3 py-2 bg-rose-500/20 border-b border-rose-500/30 text-xs text-rose-300">
          ❌ Otkazao: {nalog.otkazao} — {nalog.razlogOtkaza}
        </div>
      )}
      <button
        type="button"
        className="w-full text-left p-3"
        onClick={() => !isOtkazan && onToggle(nalog.id)}
      >
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2 flex-wrap min-w-0">
            <span className="font-mono font-bold text-sm text-white/90">{nalog.id}</span>
            <span className="text-sm text-white/80">{nalog.naziv}</span>
            <StatusPill label={statusInfo.label} color={statusInfo.color} />
          </div>
        </div>
        <div className="flex items-center gap-2 mt-1.5 text-xs text-white/50">
          <span className="w-2 h-2 rounded-full" style={{ background: locColor(nalog.proizvodi) }} />
          {nalog.proizvodi}
          <span className="font-mono">{nalog.ukupno} {nalog.jm}</span>
          {nalog.cmStanje != null && (
            <span>CM: {nalog.cmStanje}{nalog.cmMin != null ? `/${nalog.cmMin}` : ''}</span>
          )}
          {nalog.rok && <span className="text-amber-400">⏱ {nalog.rok}</span>}
        </div>
        {nalog.lines?.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {nalog.lines.map((l, i) => (
              <span
                key={i}
                className="text-[10px] px-2 py-0.5 rounded bg-white/[0.06] text-white/60"
              >
                {l.trebId === 'MIN' ? 'MIN' : findLok(l.lokId)?.skr ?? l.lokId} ×{l.kolicina}{' '}
                {l.status === 'ZAVRSENO' ? '✓' : l.status === 'U_TOKU' ? '⏳' : ''}
              </span>
            ))}
          </div>
        )}
      </button>

      {expanded && !isOtkazan && (
        <div className="border-t border-white/[0.08] p-3 space-y-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-white/40 mb-2">
              NARUDŽBENICE · {nalog.lines?.length ?? 0}
            </div>
            <div className="space-y-2">
              {(nalog.lines || []).map((line, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-white/[0.06] last:border-0"
                >
                  <div>
                    <div className="text-sm text-white/90">
                      ● {line.trebId === 'MIN' ? 'MIN' : findLok(line.lokId)?.naziv ?? line.lokId} →{' '}
                      {line.kolicina} {nalog.jm}
                    </div>
                    <div className="text-[11px] text-white/40">
                      {line.kreirao} · {line.datum} {line.rok ? `rok: ${line.rok}` : ''}
                    </div>
                  </div>
                  <div>
                    {line.status === 'CEKA' && nalog.status !== 'ZA_SLANJE' && (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onStartLine(nalog.id, idx); }}
                        className="px-2 py-1 rounded text-xs font-semibold bg-orange-500/20 text-orange-400 border border-orange-500/40"
                      >
                        ▶ Kreni
                      </button>
                    )}
                    {line.status === 'U_TOKU' && (
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); onFinishLine(nalog.id, idx); }}
                        className="px-2 py-1 rounded text-xs font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                      >
                        ✓ Gotovo
                      </button>
                    )}
                    {line.status === 'ZAVRSENO' && (
                      <span className="text-xs text-emerald-400">✓</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {nalog.bom?.length > 0 && (
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-white/40 mb-2">
                🧾 RECEPTURA — sirovine za {nalog.ukupno} {nalog.jm}
              </div>
              <div className="space-y-1.5 bg-white/[0.03] rounded-lg p-2">
                {nalog.bom.map((b, i) => (
                  <div
                    key={i}
                    className="flex justify-between items-center text-xs text-white/70"
                  >
                    <span>{b.naziv}</span>
                    <span className="font-mono">
                      × {b.potrebno} {b.jm} → {b.naStanju} {b.dovoljno ? '✓' : `FALI ${(b.potrebno - b.naStanju).toFixed(1)}`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex gap-2 justify-end pt-2">
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); onCancelClick(nalog.id); }}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-white/50 hover:text-rose-400 hover:bg-rose-500/10"
            >
              ✕ Otkaži
            </button>
            {canSendToCM && (
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); onSendToCM(nalog.id); }}
                className="px-3 py-1.5 rounded-lg text-xs font-bold bg-violet-500 text-white hover:bg-violet-600"
              >
                📦 Pošalji u CM
              </button>
            )}
          </div>
        </div>
      )}
    </GlassCard>
  );
}
