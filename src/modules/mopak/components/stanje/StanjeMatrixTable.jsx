import { useMemo, Fragment } from 'react';
import { MP_LOKS, locColor } from '../../config/mopakConfig';
import useMopakContext from '../../hooks/useMopakContext';
import GlassCard from '../shared/GlassCard';

// Centralni magacin column
const CM_LOK = { id: 'f942aad4-78e9-4d05-b13b-253ad94d50e4', naziv: 'Cent. Magacin', skr: 'CM', tip: 'magacin' };
const MATRIX_COLS = [...MP_LOKS, CM_LOK];

const STATUS_COLORS = {
  ok: 'text-white/90',
  low: 'text-amber-400 font-semibold',
  critical: 'text-rose-400 font-bold',
  zero: 'text-white/20',
};

function stockStatus(qty, minZaliha) {
  if (qty === 0) return 'zero';
  if (minZaliha != null && minZaliha > 0 && qty < minZaliha * 0.5) return 'critical';
  if (minZaliha != null && minZaliha > 0 && qty < minZaliha) return 'low';
  return 'ok';
}

export default function StanjeMatrixTable({ search = '' }) {
  const { stanje, loading } = useMopakContext();

  // Build unique articles list from all locations
  // stanje format: { [lokUUID]: [ {sifra, naziv, kolicina, jm, minZaliha, ...} ] }
  const { artikli, stockMap, minMap } = useMemo(() => {
    const artMap = new Map(); // sifra → {sifra, naziv, jm}
    const sm = {};  // { lokId: { sifra: kolicina } }
    const mm = {};  // { lokId: { sifra: minZaliha } }

    MATRIX_COLS.forEach(lok => {
      const items = stanje[lok.id];
      if (!Array.isArray(items)) return;
      sm[lok.id] = {};
      mm[lok.id] = {};
      items.forEach(item => {
        if (!item.sifra) return;
        // Collect unique articles
        if (!artMap.has(item.sifra)) {
          artMap.set(item.sifra, {
            sifra: item.sifra,
            naziv: item.naziv || item.sifra,
            jm: item.jm || '',
          });
        }
        sm[lok.id][item.sifra] = item.kolicina ?? 0;
        if (item.minZaliha != null && item.minZaliha > 0) {
          mm[lok.id][item.sifra] = item.minZaliha;
        }
      });
    });

    // Sort articles alphabetically
    const sorted = Array.from(artMap.values()).sort((a, b) =>
      a.naziv.localeCompare(b.naziv, 'sr')
    );

    return { artikli: sorted, stockMap: sm, minMap: mm };
  }, [stanje]);

  // Filter by search
  const filtered = useMemo(() => {
    if (!search) return artikli;
    const s = search.toLowerCase();
    return artikli.filter(a =>
      a.naziv.toLowerCase().includes(s) || a.sifra.toLowerCase().includes(s)
    );
  }, [artikli, search]);

  if (loading) {
    return (
      <GlassCard className="p-8 text-center">
        <div className="text-white/40 animate-pulse">Učitavam stanje sa svih lokacija...</div>
      </GlassCard>
    );
  }

  if (filtered.length === 0) {
    return (
      <GlassCard className="p-8 text-center">
        <div className="text-white/30">{search ? 'Nema rezultata za pretragu' : 'Nema podataka o stanju'}</div>
      </GlassCard>
    );
  }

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
                    lok.id === CM_LOK.id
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
            {filtered.map((art) => (
              <tr key={art.sifra} className="border-t border-white/[0.04] hover:bg-white/[0.02]">
                <td className="py-2 px-4 text-sm text-white/90 sticky left-0 z-[1] bg-[#0f1117] border-r border-white/[0.08]">
                  <div>{art.naziv}</div>
                  <div className="text-[10px] text-white/30 font-mono">{art.sifra}</div>
                </td>
                {MATRIX_COLS.map((lok) => {
                  const qty = stockMap[lok.id]?.[art.sifra] ?? 0;
                  const min = minMap[lok.id]?.[art.sifra];
                  const status = stockStatus(qty, min);
                  return (
                    <td
                      key={lok.id}
                      className={`py-2 px-3 text-center font-mono text-sm ${STATUS_COLORS[status]}`}
                      style={
                        lok.id === CM_LOK.id
                          ? { background: 'rgba(45,212,191,0.06)' }
                          : {}
                      }
                    >
                      {qty === 0 ? '—' : Math.round(qty * 100) / 100}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-2 text-[10px] text-white/20 border-t border-white/[0.06]">
        {filtered.length} artikala · Živi podaci iz Pantheona
      </div>
    </GlassCard>
  );
}
