import { useMemo, Fragment } from 'react';
import { MP_LOKS, KATEGORIJE, locColor } from '../../config/mopakConfig';
import { MOCK_ARTIKLI, MOCK_STANJE, MOCK_MIN_STANJA } from '../../mock/mopakMockData';
import GlassCard from '../shared/GlassCard';

const STATUS_COLORS = {
  ok: 'text-white/90',
  low: 'text-amber-400 font-semibold',
  critical: 'text-rose-400 font-bold',
  zero: 'text-white/20',
};

function stockStatus(qty, min) {
  if (qty === 0) return 'zero';
  if (min != null && min > 0 && qty < min * 0.5) return 'critical';
  if (min != null && min > 0 && qty < min) return 'low';
  return 'ok';
}

const MATRIX_COLS = [...MP_LOKS, { id: 'cm', naziv: 'Cent. Magacin', skr: 'CM', tip: 'magacin' }];

export default function StanjeMatrixTable({ search = '' }) {

  const grouped = useMemo(() => {
    const byKat = {};
    KATEGORIJE.forEach((k) => { byKat[k.id] = []; });
    MOCK_ARTIKLI.forEach((a) => {
      if (!byKat[a.kat]) byKat[a.kat] = [];
      byKat[a.kat].push(a);
    });
    return KATEGORIJE.filter((k) => byKat[k.id]?.length).map((k) => ({
      kat: k,
      artikli: (byKat[k.id] || []).filter(
        (a) => !search || a.naziv.toLowerCase().includes(search.toLowerCase())
      ),
    }));
  }, [search]);

  return (
    <GlassCard className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[800px] border-collapse">
          <thead>
            <tr className="bg-white/[0.035] sticky top-0 z-[1]">
              <th className="text-left py-3 px-4 text-xs font-semibold text-white/50 uppercase tracking-wider sticky left-0 z-[2] bg-[#0f1117] border-r border-white/[0.08] min-w-[200px]">
                Artikal
              </th>
              {MATRIX_COLS.map((lok) => (
                <th
                  key={lok.id}
                  className="text-center py-3 px-3 text-xs font-semibold text-white/70 min-w-[72px]"
                  style={
                    lok.id === 'cm'
                      ? { background: 'rgba(45,212,191,0.12)', borderLeft: '1px solid rgba(45,212,191,0.2)' }
                      : {}
                  }
                >
                  <span
                    className="inline-block w-2 h-2 rounded-full mr-1.5 align-middle"
                    style={{ background: locColor(lok.id) }}
                  />
                  {lok.skr}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {grouped.map(({ kat, artikli }) => (
              <Fragment key={kat.id}>
                <tr>
                  <td
                    colSpan={MATRIX_COLS.length + 1}
                    className="py-2 px-4 text-[10px] font-semibold text-white/30 uppercase tracking-wider border-t border-white/[0.06]"
                  >
                    {kat.ico} {kat.naziv}
                  </td>
                </tr>
                {artikli.map((art) => (
                  <tr key={art.id} className="border-t border-white/[0.04] hover:bg-white/[0.02]">
                    <td className="py-2 px-4 text-sm text-white/90 sticky left-0 z-[1] bg-[#0f1117] border-r border-white/[0.08]">
                      {art.naziv}
                    </td>
                    {MATRIX_COLS.map((lok) => {
                      const qty = MOCK_STANJE[lok.id]?.[art.id] ?? 0;
                      const min = MOCK_MIN_STANJA[lok.id]?.[art.id];
                      const status = stockStatus(qty, min);
                      return (
                        <td
                          key={lok.id}
                          className={`py-2 px-3 text-center font-mono text-sm ${STATUS_COLORS[status]}`}
                          style={
                            lok.id === 'cm'
                              ? { background: 'rgba(45,212,191,0.06)' }
                              : {}
                          }
                        >
                          {qty === 0 ? '—' : qty}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  );
}
