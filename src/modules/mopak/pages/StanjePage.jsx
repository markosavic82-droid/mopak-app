import { useState, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';

const CM_UUID = 'f942aad4-78e9-4d05-b13b-253ad94d50e4';

const FILTERS = [
  { key: 'sve', label: 'Sve' },
  { key: 'ispod', label: 'Ispod min' },
  { key: 'stanje', label: 'Sa stanjem' },
];

export default function StanjePage() {
  const { stanje, loading, refreshStanje, showToast } = useOutletContext();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('sve');

  const cmItems = stanje?.[CM_UUID] || [];

  const filtered = useMemo(() => {
    let items = cmItems;

    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(i =>
        (i.naziv || '').toLowerCase().includes(q) ||
        (i.sifra || '').toLowerCase().includes(q)
      );
    }

    if (filter === 'ispod') {
      items = items.filter(i => i.status === 'ISPOD_MIN');
    } else if (filter === 'stanje') {
      items = items.filter(i => (i.kolicina || 0) > 0);
    }

    return items;
  }, [cmItems, search, filter]);

  const counts = useMemo(() => ({
    sve: cmItems.length,
    ispod: cmItems.filter(i => i.status === 'ISPOD_MIN').length,
    stanje: cmItems.filter(i => (i.kolicina || 0) > 0).length,
  }), [cmItems]);

  const handleRefresh = async () => {
    showToast?.('Osvežavam...');
    await refreshStanje?.();
    showToast?.('Stanje osveženo');
  };

  return (
    <div className="space-y-4 min-h-[calc(100vh-120px)]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-white/90 text-lg font-bold">Centralni magacin</h2>
          <p className="text-white/40 text-[12px]">{cmItems.length} artikala ukupno</p>
        </div>
        <button
          onClick={handleRefresh}
          className="text-[12px] px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/50 hover:text-white/80 hover:bg-white/[0.08] transition-colors"
        >
          Osveži
        </button>
      </div>

      {/* Search + Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <input
          type="search"
          placeholder="Pretraži (naziv ili šifra)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1 min-w-[200px] max-w-xs px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-white/30 focus:outline-none focus:border-orange-400/50 text-[13px]"
        />
        <div className="flex gap-1">
          {FILTERS.map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-medium transition-colors ${
                filter === f.key
                  ? 'bg-orange-500/20 text-orange-300 border border-orange-500/30'
                  : 'bg-white/[0.04] text-white/50 border border-white/[0.08] hover:bg-white/[0.08]'
              }`}
            >
              {f.label} <span className="ml-1 opacity-60">{counts[f.key]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      {loading ? (
        <div className="text-center text-white/30 py-20 text-sm">Učitavam stanje...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center text-white/30 py-20 text-sm">Nema rezultata</div>
      ) : (
        <div className="rounded-xl border border-white/[0.08] overflow-hidden">
          <table className="w-full text-[13px]">
            <thead>
              <tr className="bg-white/[0.03] text-white/50 text-left">
                <th className="px-4 py-2.5 font-medium w-[100px]">Šifra</th>
                <th className="px-4 py-2.5 font-medium">Naziv</th>
                <th className="px-4 py-2.5 font-medium text-right w-[90px]">Stanje</th>
                <th className="px-4 py-2.5 font-medium w-[60px]">JM</th>
                <th className="px-4 py-2.5 font-medium text-right w-[90px]">Min</th>
                <th className="px-4 py-2.5 font-medium w-[100px]">Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item, idx) => {
                const isLow = item.status === 'ISPOD_MIN';
                const isWarning = item.status === 'NIZAK';
                return (
                  <tr
                    key={item.sifra || idx}
                    className={`border-t border-white/[0.04] transition-colors hover:bg-white/[0.03] ${
                      isLow ? 'bg-red-500/[0.06]' : ''
                    }`}
                  >
                    <td className="px-4 py-2 font-mono text-white/50">{item.sifra}</td>
                    <td className="px-4 py-2 text-white/90">{item.naziv || '—'}</td>
                    <td className={`px-4 py-2 text-right font-mono ${
                      (item.kolicina || 0) > 0 ? 'text-green-400' : 'text-white/30'
                    }`}>
                      {item.kolicina ?? 0}
                    </td>
                    <td className="px-4 py-2 text-white/40">{item.jm || ''}</td>
                    <td className="px-4 py-2 text-right font-mono text-white/40">
                      {item.minZaliha > 0 ? item.minZaliha : '—'}
                    </td>
                    <td className="px-4 py-2">
                      {isLow && (
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-red-500/20 text-red-300">
                          Ispod min
                        </span>
                      )}
                      {isWarning && (
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-yellow-500/20 text-yellow-300">
                          Nizak
                        </span>
                      )}
                      {!isLow && !isWarning && (item.kolicina || 0) > 0 && (
                        <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-green-500/10 text-green-400/70">
                          OK
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
