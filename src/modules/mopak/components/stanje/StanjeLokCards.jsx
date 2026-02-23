import { useMemo } from 'react';
import { findLok, findArt, locColor } from '../../config/mopakConfig';
import { MOCK_ARTIKLI, MOCK_TREBOVANJA, MOCK_MIN_STANJA } from '../../mock/mopakMockData';
import GlassCard from '../shared/GlassCard';
import QuantityControl from './QuantityControl';

function stockStatus(qty, min) {
  if (qty === 0) return 'zero';
  if (min != null && min > 0 && qty < min * 0.5) return 'critical';
  if (min != null && min > 0 && qty < min) return 'low';
  return 'ok';
}

const STATUS_ORDER = { critical: 0, low: 1, zero: 2, ok: 3 };

function incomingTrebovanje(lokId, artId) {
  return MOCK_TREBOVANJA.filter(
    (t) => t.lok === lokId && ['U_PRIPREMI', 'SPREMNO', 'POSLATO'].includes(t.status)
  ).reduce((sum, t) => sum + (t.stavke.find((s) => s.a === artId)?.k ?? 0), 0);
}

export default function StanjeLokCards({
  lokId,
  search,
  stanje,
  origStanje,
  onEdit,
  mode,
  trebCart,
  onTrebDelta,
  nabavkaCart,
  onNabavkaDelta,
}) {
  const lokInfo = findLok(lokId);
  const isCM = lokId === 'cm';
  const cmStanje = stanje.cm || {};

  const items = useMemo(() => {
    const locStanje = stanje[lokId] || {};
    const artIds = Object.keys(locStanje);
    const minStanja = MOCK_MIN_STANJA[lokId] || {};
    const list = artIds.map((artId) => {
      const art = findArt(artId, MOCK_ARTIKLI);
      if (!art) return null;
      if (search && !art.naziv.toLowerCase().includes(search.toLowerCase())) return null;
      const qty = locStanje[artId] ?? 0;
      const min = minStanja[artId];
      const status = stockStatus(qty, min);
      const incoming = !isCM ? incomingTrebovanje(lokId, artId) : 0;
      return { art, artId, qty, min, status, incoming };
    }).filter(Boolean);
    list.sort((a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.art.naziv.localeCompare(b.art.naziv));
    return list;
  }, [lokId, stanje, search, isCM]);

  return (
    <div className="space-y-3">
      {items.map(({ art, artId, qty, min, status, incoming }) => {
        const origQty = origStanje[lokId]?.[artId] ?? 0;
        const edited = mode === 'popis' && qty !== origQty;
        const inTreb = (trebCart && trebCart[artId]) > 0;
        const inNabavka = (nabavkaCart && nabavkaCart[artId]) > 0;
        const isExternal = art.proizvodi == null;
        const showNabavkaAction = mode === 'nabavka' && isExternal;

        let borderColor = 'rgba(255,255,255,0.08)';
        if (edited) borderColor = '#fb923c';
        else if (inTreb) borderColor = '#60a5fa';
        else if (inNabavka) borderColor = '#f472b6';

        return (
          <GlassCard
            key={artId}
            className="p-4"
            style={{ borderColor, borderWidth: 1 }}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-medium text-white/95">{art.naziv}</span>
                  {mode === 'nabavka' && (
                    <span
                      className="text-[10px] font-semibold px-2 py-0.5 rounded"
                      style={{
                        background: isExternal ? 'rgba(244,114,182,0.2)' : 'rgba(45,212,191,0.2)',
                        color: isExternal ? '#f472b6' : '#2dd4bf',
                      }}
                    >
                      {isExternal ? 'dobavljač' : 'naše'}
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-white/50">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      background:
                        status === 'critical'
                          ? '#fb7185'
                          : status === 'low'
                            ? '#fbbf24'
                            : status === 'zero'
                              ? 'rgba(255,255,255,0.2)'
                              : '#4ade80',
                    }}
                  />
                  <span>{art.jm}</span>
                  {min != null && <span>min: {min}</span>}
                  {!isCM && incoming > 0 && (
                    <span className="text-amber-400">→ +{incoming}</span>
                  )}
                  {!isCM && cmStanje[artId] != null && (
                    <span
                      className="px-2 py-0.5 rounded font-mono"
                      style={{ background: 'rgba(45,212,191,0.15)', color: '#2dd4bf' }}
                    >
                      CM {cmStanje[artId]}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span
                  className="font-mono text-2xl font-bold text-white/90"
                  style={{ color: status === 'critical' ? '#fb7185' : status === 'low' ? '#fbbf24' : undefined }}
                >
                  {qty}
                </span>
                <span className="text-xs text-white/40">{lokInfo?.skr || lokId}</span>
              </div>
            </div>

            {(mode === 'popis' || mode === 'trebovanje' || showNabavkaAction) && (
              <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between flex-wrap gap-2">
                {mode === 'popis' && (
                  <>
                    <QuantityControl
                      value={qty}
                      onDecrement={() => onEdit(lokId, artId, Math.max(0, qty - 1))}
                      onIncrement={() => onEdit(lokId, artId, qty + 1)}
                      accentColor="#fb923c"
                      showInput
                      onInputChange={(val) => onEdit(lokId, artId, parseInt(val, 10) || 0)}
                    />
                    {edited && (
                      <span className="text-xs font-mono px-2 py-1 rounded bg-orange-500/20 text-orange-400">
                        {qty - origQty >= 0 ? '+' : ''}{qty - origQty}
                      </span>
                    )}
                  </>
                )}
                {mode === 'trebovanje' && (
                  <QuantityControl
                    value={trebCart?.[artId] ?? 0}
                    onDecrement={() => onTrebDelta(artId, -1)}
                    onIncrement={() => onTrebDelta(artId, 1)}
                    accentColor="#60a5fa"
                  />
                )}
                {showNabavkaAction && (
                  <QuantityControl
                    value={nabavkaCart?.[artId] ?? 0}
                    onDecrement={() => onNabavkaDelta(artId, -1)}
                    onIncrement={() => onNabavkaDelta(artId, 1)}
                    accentColor="#f472b6"
                  />
                )}
              </div>
            )}
          </GlassCard>
        );
      })}
    </div>
  );
}
