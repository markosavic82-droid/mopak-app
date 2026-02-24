import { useMemo, Fragment } from 'react';
import GlassCard from '../shared/GlassCard';
import StatusPill from '../shared/StatusPill';
import { findLok } from '../../config/mopakConfig';
import {
  PRODUCTION_STATUSES,
  PRIORITY_COLORS,
  rokColor,
} from '../../config/mopakConfig';

const PRI_ORDER = { hitno: 0, visok: 1, srednji: 2, normalan: 3 };
const ACTIVE_STATUSES = ['NOVI_NALOG', 'U_PROIZVODNJI', 'ZA_SLANJE'];

function cmStanjeColor(cmStanje, cmMin) {
  if (cmMin == null || cmMin <= 0) return '#4ade80';
  const pct = cmStanje / cmMin;
  if (pct < 0.5) return '#fb7185';
  if (pct < 1) return '#fbbf24';
  return '#4ade80';
}

export default function ProizvodnjaTable({
  nalpiozi,
  expanded,
  onToggle,
  onStartLine,
  onFinishLine,
  onSendToCM,
  onCancelClick,
}) {
  const sorted = useMemo(() => {
    const active = nalpiozi.filter((n) => ACTIVE_STATUSES.includes(n.status));
    const done = nalpiozi.filter((n) => !ACTIVE_STATUSES.includes(n.status));
    active.sort((a, b) => (PRI_ORDER[a.pri] ?? 9) - (PRI_ORDER[b.pri] ?? 9) || (a.rok || '').localeCompare(b.rok || ''));
    done.sort((a, b) => (PRI_ORDER[a.pri] ?? 9) - (PRI_ORDER[b.pri] ?? 9));
    return [...active, ...done];
  }, [nalpiozi]);

  return (
    <GlassCard className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[700px] border-collapse">
          <thead>
            <tr className="bg-white/[0.04] text-left text-[11px] font-bold uppercase tracking-wider text-white/50">
              <th className="py-2.5 px-3">#</th>
              <th className="py-2.5 px-3">Artikal</th>
              <th className="py-2.5 px-3">Količina</th>
              <th className="py-2.5 px-3">CM Stanje</th>
              <th className="py-2.5 px-3">Status</th>
              <th className="py-2.5 px-3">Rok</th>
              <th className="py-2.5 px-3">Prioritet</th>
              <th className="py-2.5 px-3">Akcija</th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((n) => (
              <Fragment key={n.id}>
                <tr
                  key={n.id}
                  className={`border-t border-white/[0.06] hover:bg-white/[0.06] ${n.status === 'OTKAZAN' ? 'bg-rose-500/10' : 'cursor-pointer'}`}
                  onClick={() => n.status !== 'OTKAZAN' && onToggle(n.id)}
                >
                  <td className="py-2 px-3 font-mono text-xs text-white/60">{n.id}</td>
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-semibold text-sm text-white/90">{n.naziv}</span>
                      <span
                        className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
                        style={{
                          background: n.tip === 'auto_min' ? 'rgba(251,191,36,0.2)' : 'rgba(96,165,250,0.2)',
                          color: n.tip === 'auto_min' ? '#fbbf24' : '#60a5fa',
                        }}
                      >
                        {n.tip === 'auto_min' ? 'min stanje' : 'trebovanje'}
                      </span>
                    </div>
                    {n.status === 'OTKAZAN' && n.otkazao && (
                      <div className="text-[10px] text-rose-400/90 mt-0.5">
                        ❌ Otkazao: {n.otkazao} — {n.razlogOtkaza}
                      </div>
                    )}
                  </td>
                  <td className="py-2 px-3 font-mono text-xs text-white/70">
                    {n.ukupno} {n.jm}
                  </td>
                  <td className="py-2 px-3 font-mono text-xs" style={{ color: cmStanjeColor(n.cmStanje, n.cmMin) }}>
                    {n.cmStanje != null ? (
                      n.cmMin != null ? `${n.cmStanje}/${n.cmMin}` : String(n.cmStanje)
                    ) : (
                      '—'
                    )}
                  </td>
                  <td className="py-2 px-3">
                    <StatusPill
                      label={(PRODUCTION_STATUSES[n.status] || {}).label || n.status}
                      color={(PRODUCTION_STATUSES[n.status] || {}).color || '#94a3b8'}
                    />
                  </td>
                  <td className="py-2 px-3 font-mono text-xs" style={{ color: rokColor(n.rok) || 'rgba(255,255,255,0.4)' }}>
                    {n.rok ?? '—'}
                  </td>
                  <td className="py-2 px-3 flex items-center gap-1.5">
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ background: PRIORITY_COLORS[n.pri] || PRIORITY_COLORS.normalan }}
                    />
                    <span className="text-[11px] text-white/50">{n.pri}</span>
                  </td>
                  <td className="py-2 px-3" onClick={(e) => e.stopPropagation()}>
                    {n.status === 'NOVI_NALOG' && n.lines?.length > 0 && (
                      <button
                        type="button"
                        onClick={() => onStartLine(n.id, 0)}
                        className="px-2 py-1 rounded text-[10px] font-semibold bg-orange-500/20 text-orange-400 border border-orange-500/40"
                      >
                        Započni
                      </button>
                    )}
                    {n.status === 'U_PROIZVODNJI' && (() => {
                      const idx = n.lines?.findIndex((l) => l.status === 'U_TOKU');
                      if (idx == null || idx < 0) return null;
                      return (
                        <button
                          type="button"
                          onClick={() => onFinishLine(n.id, idx)}
                          className="px-2 py-1 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40"
                        >
                          Završi
                        </button>
                      );
                    })()}
                    {n.status === 'ZA_SLANJE' && (
                      <button
                        type="button"
                        onClick={() => onSendToCM(n.id)}
                        className="px-2 py-1 rounded text-[10px] font-semibold bg-teal-500/20 text-teal-400 border border-teal-500/40"
                      >
                        Pošalji u CM
                      </button>
                    )}
                    {n.status === 'OTKAZAN' && <span className="text-rose-400">❌</span>}
                  </td>
                </tr>
                {expanded === n.id && n.status !== 'OTKAZAN' && (
                  <tr key={`${n.id}-exp`}>
                    <td colSpan={8} className="p-0 align-top">
                      <div className="p-4 bg-white/[0.02] border-t border-white/[0.06] space-y-4">
                        <div>
                          <div className="text-[11px] font-bold uppercase tracking-wider text-white/40 mb-2">
                            NARUDŽBENICE · {n.lines?.length ?? 0}
                          </div>
                          <div className="space-y-2">
                            {(n.lines || []).map((line, idx) => (
                              <div
                                key={idx}
                                className="flex flex-wrap items-center justify-between gap-2 py-2 border-b border-white/[0.06] last:border-0"
                              >
                                <div>
                                  <div className="text-sm text-white/90">
                                    ● {line.trebId === 'MIN' ? 'MIN' : findLok(line.lokId)?.naziv ?? line.lokId} →{' '}
                                    {line.kolicina} {n.jm}
                                  </div>
                                  <div className="text-[11px] text-white/40">
                                    {line.kreirao} · {line.datum} {line.rok ? `rok: ${line.rok}` : ''}
                                  </div>
                                </div>
                                <div>
                                  {line.status === 'CEKA' && n.status !== 'ZA_SLANJE' && (
                                    <button
                                      type="button"
                                      onClick={(e) => { e.stopPropagation(); onStartLine(n.id, idx); }}
                                      className="px-2 py-1 rounded text-xs font-semibold bg-orange-500/20 text-orange-400 border border-orange-500/40"
                                    >
                                      ▶ Kreni
                                    </button>
                                  )}
                                  {line.status === 'U_TOKU' && (
                                    <button
                                      type="button"
                                      onClick={(e) => { e.stopPropagation(); onFinishLine(n.id, idx); }}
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
                        {n.bom?.length > 0 && (
                          <div>
                            <div className="text-[11px] font-bold uppercase tracking-wider text-white/40 mb-2">
                              🧾 RECEPTURA — sirovine za {n.ukupno} {n.jm}
                            </div>
                            <div className="space-y-1.5 bg-white/[0.03] rounded-lg p-2">
                              {n.bom.map((b, i) => (
                                <div
                                  key={i}
                                  className="flex justify-between items-center text-xs text-white/70"
                                >
                                  <span>{b.naziv}</span>
                                  <span className="font-mono">
                                    × {b.potrebno} {b.jm} → {b.naStanju}{' '}
                                    {b.dovoljno ? '✓' : `FALI ${(b.potrebno - b.naStanju).toFixed(1)}`}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        <div className="flex gap-2 justify-end pt-2">
                          <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); onCancelClick(n.id); }}
                            className="px-3 py-1.5 rounded-lg text-xs font-medium text-white/50 hover:text-rose-400 hover:bg-rose-500/10"
                          >
                            ✕ Otkaži
                          </button>
                          {n.status === 'ZA_SLANJE' && (
                            <button
                              type="button"
                              onClick={(e) => { e.stopPropagation(); onSendToCM(n.id); }}
                              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-violet-500 text-white hover:bg-violet-600"
                            >
                              📦 Pošalji u CM
                            </button>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}
