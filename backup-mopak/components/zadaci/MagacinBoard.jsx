import { useState, useMemo } from 'react';
import GlassCard from '../shared/GlassCard';
import StatusPill from '../shared/StatusPill';
import {
  MAGACIN_COLUMNS,
  MAGACIN_STATUSES,
  TASK_TYPE_META,
  PRIORITY_COLORS,
  rokColor,
} from '../../config/mopakConfig';

const PRI_ORDER = { hitno: 0, visok: 1, srednji: 2, normalan: 3 };
const NEXT_STATUS = {
  NOVO: 'PRIPREMA',
  PRIPREMA: 'PAKOVANJE',
  PAKOVANJE: 'SPREMNO',
  SPREMNO: 'OTPREMLJENO',
};
const ACTION_LABELS = {
  NOVO: { label: '▶ Započni pripremu', color: '#a78bfa' },
  PRIPREMA: { label: '📦 Pakuj', color: '#fbbf24' },
  PAKOVANJE: { label: '✓ Spakovano', color: '#2dd4bf' },
  SPREMNO: { label: '🚚 Predaj vozaču', color: '#4ade80' },
};

export default function MagacinBoard({ tasks, setTasks, showToast }) {
  const [view, setView] = useState('kanban');

  const advanceTask = (taskId, nextStatus, toastMsg) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: nextStatus } : t))
    );
    showToast?.(toastMsg);
  };

  const counts = useMemo(() => {
    const c = {};
    MAGACIN_COLUMNS.forEach((col) => {
      c[col.key] = tasks.filter((t) => t.status === col.key).length;
    });
    return c;
  }, [tasks]);

  const tableRows = useMemo(() => {
    const list = tasks.filter((t) => t.status !== 'OTPREMLJENO');
    list.sort((a, b) => {
      const pa = PRI_ORDER[a.pri] ?? 4;
      const pb = PRI_ORDER[b.pri] ?? 4;
      if (pa !== pb) return pa - pb;
      const ra = a.rok || '';
      const rb = b.rok || '';
      return ra.localeCompare(rb);
    });
    return list;
  }, [tasks]);

  return (
    <div className="space-y-4">
      {/* Summary stats + view toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {MAGACIN_COLUMNS.map((col) => (
            <span
              key={col.key}
              className="text-[11px] font-semibold px-2.5 py-1 rounded-lg"
              style={{ background: `${col.color}20`, color: col.color }}
            >
              {col.title}: {counts[col.key] ?? 0}
            </span>
          ))}
        </div>
        <div className="inline-flex bg-white/[0.04] rounded-[10px] p-[3px] gap-0.5 border border-white/[0.06]">
          <button
            type="button"
            onClick={() => setView('tabela')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
              view === 'tabela' ? 'bg-white/[0.09] text-white/90' : 'text-white/40'
            }`}
          >
            ☰ Tabela
          </button>
          <button
            type="button"
            onClick={() => setView('kanban')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold ${
              view === 'kanban' ? 'bg-white/[0.09] text-white/90' : 'text-white/40'
            }`}
          >
            ▥ Kanban
          </button>
        </div>
      </div>

      {view === 'kanban' ? (
        <div className="overflow-x-auto pb-2" style={{ maxHeight: 'calc(100vh - 200px)' }}>
          <div className="flex gap-3 min-w-max h-full">
            {MAGACIN_COLUMNS.map((col) => (
              <div
                key={col.key}
                className="flex flex-col w-[200px] min-w-[200px] flex-1 max-w-[240px] rounded-xl overflow-hidden bg-white/[0.02] border border-white/[0.06]"
              >
                <div
                  className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider shrink-0 flex items-center justify-between"
                  style={{ color: col.color }}
                >
                  {col.title}
                  <span className="font-mono text-white/50">({counts[col.key] ?? 0})</span>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-2">
                  {tasks
                    .filter((t) => t.status === col.key)
                    .map((t) => (
                      <MagacinTaskCard
                        key={t.id}
                        task={t}
                        onAdvance={advanceTask}
                      />
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <GlassCard className="overflow-hidden">
          <div className="overflow-x-auto">
            {tableRows.length === 0 ? (
              <div className="py-12 text-center text-white/40 text-sm">Nema aktivnih zadataka</div>
            ) : (
            <table className="w-full min-w-[700px] border-collapse">
              <thead>
                <tr className="bg-white/[0.04] text-left text-[11px] font-bold uppercase tracking-wider text-white/50">
                  <th className="py-2.5 px-3">#</th>
                  <th className="py-2.5 px-3">Tip</th>
                  <th className="py-2.5 px-3">Destinacija</th>
                  <th className="py-2.5 px-3">Stavki</th>
                  <th className="py-2.5 px-3">Status</th>
                  <th className="py-2.5 px-3">Rok</th>
                  <th className="py-2.5 px-3">Prioritet</th>
                  <th className="py-2.5 px-3">Akcija</th>
                </tr>
              </thead>
              <tbody>
                {tableRows.map((t) => (
                  <TableRow
                    key={t.id}
                    task={t}
                    onAdvance={advanceTask}
                  />
                ))}
              </tbody>
            </table>
            )}
          </div>
        </GlassCard>
      )}
    </div>
  );
}

function MagacinTaskCard({ task, onAdvance }) {
  const typeMeta = TASK_TYPE_META[task.tip] || TASK_TYPE_META.MP;
  const priColor = PRIORITY_COLORS[task.pri] || PRIORITY_COLORS.normalan;
  const statusInfo = MAGACIN_STATUSES[task.status];
  const nextStatus = NEXT_STATUS[task.status];
  const action = ACTION_LABELS[task.status];
  const title =
    task.trebovanjeId || task.nabavkaId
      ? `${task.trebovanjeId || task.nabavkaId} → ${task.lokNaziv}`
      : `${task.lokNaziv}`;

  const handleAdvance = () => {
    if (!nextStatus) return;
    const msg =
      task.status === 'NOVO'
        ? `📋 Priprema započeta — ${task.lokSkr}`
        : task.status === 'PRIPREMA'
          ? `📦 Pakovanje — ${task.lokSkr}`
          : task.status === 'PAKOVANJE'
            ? `✅ Spremno za otpremu — ${task.lokSkr}`
            : task.status === 'SPREMNO'
              ? `🚚 Otpremljeno — ${task.lokSkr}`
              : '';
    onAdvance(task.id, nextStatus, msg);
  };

  const chips = (task.items || []).slice(0, 3);
  const rest = (task.items?.length || 0) - 3;

  return (
    <GlassCard className="p-3 relative overflow-hidden" style={{ borderLeft: `3px solid ${priColor}` }}>
      <div className="flex items-start justify-between gap-2 mb-1">
        <span
          className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
          style={{ background: `${typeMeta.color}25`, color: typeMeta.color }}
        >
          {typeMeta.icon} {typeMeta.label}
        </span>
        {task.rok && (
          <span
            className="font-mono text-[11px] font-semibold"
            style={{ color: rokColor(task.rok) || 'rgba(255,255,255,0.5)' }}
          >
            ⏱ {task.rok}
          </span>
        )}
      </div>
      <div className="text-[13px] font-medium text-white/90 mb-0.5">{title}</div>
      <div className="flex items-center gap-1.5 text-[11px] text-white/40 mb-1.5">
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: typeMeta.color }} />
        {task.lokSkr} · {task.ukupnoStavki} stavki
        {task.kreirao && ` · ${task.kreirao}`}
      </div>
      <div className="flex flex-wrap gap-1 mb-2">
        {chips.map((item, i) => (
          <span key={i} className="text-[10px] bg-white/[0.06] px-1.5 py-0.5 rounded text-white/50">
            {item.naziv} ×{item.kolicina}
          </span>
        ))}
        {rest > 0 && (
          <span className="text-[10px] bg-white/[0.06] px-1.5 py-0.5 rounded text-white/40">
            +{rest} još
          </span>
        )}
      </div>
      {task.napomena && (
        <div className="text-[10px] text-white/30 italic mb-2">{task.napomena}</div>
      )}
      {task.status === 'OTPREMLJENO' ? (
        task.vozac && (
          <div className="text-[11px] text-white/50">🚚 Vozač: {task.vozac}</div>
        )
      ) : action ? (
        <button
          type="button"
          onClick={handleAdvance}
          className="w-full py-2 rounded-lg text-xs font-bold transition-colors"
          style={{ background: `${action.color}30`, color: action.color, border: `1px solid ${action.color}50` }}
        >
          {action.label}
        </button>
      ) : null}
    </GlassCard>
  );
}

function TableRow({ task, onAdvance }) {
  const typeMeta = TASK_TYPE_META[task.tip] || TASK_TYPE_META.MP;
  const priColor = PRIORITY_COLORS[task.pri] || PRIORITY_COLORS.normalan;
  const statusInfo = MAGACIN_STATUSES[task.status];
  const nextStatus = NEXT_STATUS[task.status];
  const action = ACTION_LABELS[task.status];
  const title =
    task.trebovanjeId || task.nabavkaId
      ? `${task.trebovanjeId || task.nabavkaId} → ${task.lokNaziv}`
      : task.lokNaziv;

  const handleAdvance = () => {
    if (!nextStatus) return;
    const msg =
      task.status === 'NOVO'
        ? `📋 Priprema započeta — ${task.lokSkr}`
        : task.status === 'PRIPREMA'
          ? `📦 Pakovanje — ${task.lokSkr}`
          : task.status === 'PAKOVANJE'
            ? `✅ Spremno za otpremu — ${task.lokSkr}`
            : task.status === 'SPREMNO'
              ? `🚚 Otpremljeno — ${task.lokSkr}`
              : '';
    onAdvance(task.id, nextStatus, msg);
  };

  return (
    <tr className="border-t border-white/[0.06] hover:bg-white/[0.03]">
      <td className="py-2 px-3 font-mono text-xs text-white/70">{task.id}</td>
      <td className="py-2 px-3">
        <span
          className="text-[10px] font-semibold px-1.5 py-0.5 rounded"
          style={{ background: `${typeMeta.color}20`, color: typeMeta.color }}
        >
          {typeMeta.icon} {typeMeta.label}
        </span>
      </td>
      <td className="py-2 px-3 text-sm text-white/80">{title}</td>
      <td className="py-2 px-3 font-mono text-xs text-white/60">{task.ukupnoStavki}</td>
      <td className="py-2 px-3">
        <StatusPill label={statusInfo?.label} color={statusInfo?.color} />
      </td>
      <td className="py-2 px-3 font-mono text-xs text-white/60">{task.rok ?? '—'}</td>
      <td className="py-2 px-3 flex items-center gap-1">
        <span
          className="w-2 h-2 rounded-full shrink-0"
          style={{ background: priColor }}
        />
        <span className="text-[11px] text-white/50">{task.pri}</span>
      </td>
      <td className="py-2 px-3">
        {task.status !== 'OTPREMLJENO' && action ? (
          <button
            type="button"
            onClick={handleAdvance}
            className="px-2 py-1 rounded text-[10px] font-semibold"
            style={{ background: `${action.color}25`, color: action.color }}
          >
            {action.label.replace(/^[^\s]+\s/, '')}
          </button>
        ) : (
          task.vozac && <span className="text-[11px] text-white/40">🚚 {task.vozac}</span>
        )}
      </td>
    </tr>
  );
}
