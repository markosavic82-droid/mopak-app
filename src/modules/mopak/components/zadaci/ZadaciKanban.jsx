import { useMemo } from 'react';
import GlassCard from '../shared/GlassCard';
import { findLok, findArt, locColor, TASK_TYPES, PRIORITY_COLORS } from '../../config/mopakConfig';
import { MOCK_ARTIKLI } from '../../mock/mopakMockData';

const PRI_ORDER = { hitno: 0, visok: 1, srednji: 2, normalan: 3 };

export default function ZadaciKanban({ zadaci, activeLok }) {
  const filtered = useMemo(() => {
    let list = [...zadaci];
    if (activeLok !== 'sve') {
      list = list.filter((z) => z.vlasnik === activeLok || z.lok === activeLok);
    }
    list.sort((a, b) => (PRI_ORDER[a.pri] ?? 4) - (PRI_ORDER[b.pri] ?? 4));
    return list;
  }, [zadaci, activeLok]);

  const ceka = filtered.filter((z) => z.status === 'CEKA');
  const uToku = filtered.filter((z) => z.status === 'U_TOKU');
  const zavrseno = filtered.filter((z) => z.status === 'ZAVRSENO');

  const columns = [
    { id: 'ceka', title: 'Čeka', color: '#60a5fa', items: ceka },
    { id: 'u_toku', title: 'U toku', color: '#fbbf24', items: uToku },
    { id: 'zavrseno', title: 'Završeno', color: '#4ade80', items: zavrseno },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {columns.map((col) => (
        <div key={col.id}>
          <div
            className="text-[11px] font-bold uppercase tracking-wider mb-2 flex items-center gap-2"
            style={{ color: col.color }}
          >
            {col.title}
            <span className="font-mono text-white/50">({col.items.length})</span>
          </div>
          <div className="space-y-2">
            {col.items.map((z) => (
              <ZadaciTaskCard key={z.id} task={z} canStart={col.id === 'ceka'} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ZadaciTaskCard({ task, canStart }) {
  const tipInfo = TASK_TYPES[task.tip] || { label: task.tip, icon: '📌', color: '#94a3b8' };
  const priColor = PRIORITY_COLORS[task.pri] || PRIORITY_COLORS.normalan;
  const lokInfo = findLok(task.lok);
  const art = task.artId ? findArt(task.artId, MOCK_ARTIKLI) : null;

  return (
    <GlassCard
      className="p-3 relative overflow-hidden"
      style={{ borderLeft: `3px solid ${priColor}` }}
    >
      <div className="flex items-start justify-between gap-2 mb-1">
        <span
          className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
          style={{ background: `${tipInfo.color}25`, color: tipInfo.color }}
        >
          {tipInfo.icon} {tipInfo.label}
        </span>
        {task.rok && (
          <span className="font-mono text-[11px] text-white/50">⏱ {task.rok}</span>
        )}
      </div>
      <div className="text-[13px] font-medium text-white/90 mb-1">{task.opis}</div>
      <div className="flex items-center gap-1.5 text-[11px] text-white/40 mb-1">
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: locColor(task.lok) }} />
        {lokInfo?.skr ?? task.lok}
        {task.stavke != null && ` · ${task.stavke} stavki`}
        {task.trebovanjeId && ` · ${task.trebovanjeId}`}
      </div>
      {task.artId && art && (task.cmStanje != null || task.potreba != null) && (
        <div className="text-[11px] text-white/40 font-mono">
          CM: {task.cmStanje ?? '—'} Potreba: {task.potreba ?? '—'}
          {task.kolicina != null && ` → ${task.kolicina}`}
        </div>
      )}
      {canStart && (
        <button
          type="button"
          className="mt-2 w-full py-1.5 rounded-lg text-xs font-semibold bg-orange-500/20 text-orange-400 border border-orange-500/40 hover:bg-orange-500/30"
        >
          ▶ Započni
        </button>
      )}
    </GlassCard>
  );
}
