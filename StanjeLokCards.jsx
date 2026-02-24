import { useMemo } from 'react';
import { findLok, locColor } from '../../config/mopakConfig';
import GlassCard from '../shared/GlassCard';
import QuantityControl from './QuantityControl';

function stockStatus(qty, minZaliha) {
  if (qty === 0) return 'zero';
  if (minZaliha != null && minZaliha > 0 && qty < minZaliha * 0.5) return 'critical';
  if (minZaliha != null && minZaliha > 0 && qty < minZaliha) return 'low';
  return 'ok';
}

const STATUS_ORDER = { critical: 0, low: 1, zero: 2, ok: 3 };
const CM_LOK_ID = 'f942aad4-78e9-4d05-b13b-253ad94d50e4';

export default function StanjeLokCards({
  lokId,
  search,
  stanje,
  onEdit,
  mode,
  trebCart,
  onTrebDelta,
  nabavkaCart,
  onNabavkaDelta,
}) {
  const lokInfo = findLok(lokId);
  const isCM = lokId === CM_LOK_ID;

  // stanje[lokId] is now an array: [{sifra, naziv, kolicina, jm, minZaliha, ...}]
  const items = useMemo(() => {
    const lokItems = stanje[lokId];
    if (!Array.isArray(lokItems)) return [];

    const cmItems = Array.isArray(stanje[CM_LOK_ID]) ? stanje[CM_LOK_ID] : [];
    const cmMap = {};
    cmItems.forEach(item => { cmMap[item.sifra] = item.kolicina ?? 0; });

    const list = lokItems
      .filter(item => {
        if (!item.sifra) return false;
        if (search) {
          const s = search.toLowerCase();
          return (item.naziv || '').toLowerCase().includes(s) || item.sifra.toLowerCase().includes(s);
        }
        return true;
      })
      .map(item => {
        const qty = item.kolicina ?? 0;
        const min = item.minZaliha > 0 ? item.minZaliha : null;
        const status = stockStatus(qty, min);
        const cmQty = !isCM ? cmMap[item.sifra] : null;
        return {
          sifra: item.sifra,
          naziv: item.naziv || item.sifra,
          jm: item.jm || '',
          qty,
          min,
          status,
          cmQty,
          statusOrder: STATUS_ORDER[status],
        };
      });

    list.sort((a, b) => a.statusOrder - b.statusOrder || a.naziv.localeCompare(b.naziv, 'sr'));
    return list;
  }, [lokId, stanje, search, isCM]);

  if (items.length === 0) {
    return (
      <GlassCard className="p-6 text-center">
        <div className="text-white/30 text-sm">
          {search ? 'Nema rezultata za pretragu' : 'Nema artikala na ovoj lokaciji'}
        </div>
      </GlassCard>
    );
  }

  return (
    <div className="space-y-3">
      {items.map(({ sifra, naziv, jm, qty, min, status, cmQty }) => {
        const inTreb = (trebCart && trebCart[sifra]) > 0;
        const inNabavka = (nabavkaCart && nabavkaCart[sifra]) > 0;

        let borderColor = 'rgba(255,255,255,0.08)';
        if (inTreb) borderColor = '#60a5fa';
        else if (inNabavka) borderColor = '#f472b6';

        return (
          <GlassCard
            key={sifra}
            className="p-4"
            style={{ borderColor, borderWidth: 1 }}
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="font-medium text-white/95">{naziv}</span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-white/50">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      background:
                        status === 'critical' ? '#fb7185'
                        : status === 'low' ? '#fbbf24'
                        : status === 'zero' ? 'rgba(255,255,255,0.2)'
                        : '#4ade80',
                    }}
                  />
                  <span className="font-mono text-[10px] text-white/30">{sifra}</span>
                  <span>{jm}</span>
                  {min != null && <span>min: {min}</span>}
                  {!isCM && cmQty != null && (
                    <span
                      className="px-2 py-0.5 rounded font-mono"
                      style={{ background: 'rgba(45,212,191,0.15)', color: '#2dd4bf' }}
                    >
                      CM {Math.round(cmQty * 100) / 100}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span
                  className="font-mono text-2xl font-bold text-white/90"
                  style={{ color: status === 'critical' ? '#fb7185' : status === 'low' ? '#fbbf24' : undefined }}
                >
                  {Math.round(qty * 100) / 100}
                </span>
                <span className="text-xs text-white/40">{lokInfo?.skr || ''}</span>
              </div>
            </div>

            {(mode === 'trebovanje' || (mode === 'nabavka' && isCM)) && (
              <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-between flex-wrap gap-2">
                {mode === 'trebovanje' && (
                  <QuantityControl
                    value={trebCart?.[sifra] ?? 0}
                    onDecrement={() => onTrebDelta(sifra, -1)}
                    onIncrement={() => onTrebDelta(sifra, 1)}
                    accentColor="#60a5fa"
                  />
                )}
                {mode === 'nabavka' && isCM && (
                  <QuantityControl
                    value={nabavkaCart?.[sifra] ?? 0}
                    onDecrement={() => onNabavkaDelta(sifra, -1)}
                    onIncrement={() => onNabavkaDelta(sifra, 1)}
                    accentColor="#f472b6"
                  />
                )}
              </div>
            )}
          </GlassCard>
        );
      })}
      <div className="text-[10px] text-white/20 text-center py-2">
        {items.length} artikala · Živi podaci iz Pantheona
      </div>
    </div>
  );
}
