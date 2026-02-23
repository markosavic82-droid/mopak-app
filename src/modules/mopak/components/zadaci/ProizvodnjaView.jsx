import { useState, useMemo } from 'react';
import { findLok } from '../../config/mopakConfig';
import GlassCard from '../shared/GlassCard';
import NalogCard from './NalogCard';
import ProizvodnjaTable from './ProizvodnjaTable';

export default function ProizvodnjaView({
  activeLok,
  nalpiozi,
  setNalpiozi,
  showToast,
  stanje,
}) {
  const [view, setView] = useState('tabela');
  const [expanded, setExpanded] = useState(null);
  const [cancelId, setCancelId] = useState(null);
  const [cancelReason, setCancelReason] = useState('');
  const [cancelName, setCancelName] = useState('');

  const filtered = useMemo(() => {
    if (activeLok === 'sve') return nalpiozi;
    const l = findLok(activeLok);
    if (l?.tip === 'proizvodnja') return nalpiozi.filter((n) => n.proizvodi === activeLok);
    return nalpiozi;
  }, [activeLok, nalpiozi]);

  const aktivni = filtered.filter((n) => !['ZAVRSEN', 'OTKAZAN'].includes(n.status));
  const zavrseni = filtered.filter((n) => ['ZAVRSEN', 'OTKAZAN'].includes(n.status));

  const pekCount = nalpiozi.filter((n) => n.proizvodi === 'pro-pek' && !['ZAVRSEN', 'OTKAZAN'].includes(n.status)).length;
  const mesCount = nalpiozi.filter((n) => n.proizvodi === 'pro-meso' && !['ZAVRSEN', 'OTKAZAN'].includes(n.status)).length;

  const summaryCounts = useMemo(() => ({
    novo: filtered.filter((n) => n.status === 'NOVI_NALOG').length,
    priprema: filtered.filter((n) => n.status === 'U_PROIZVODNJI').length,
    spremno: filtered.filter((n) => n.status === 'ZA_SLANJE').length,
    predato: filtered.filter((n) => ['ZAVRSEN', 'OTKAZAN'].includes(n.status)).length,
  }), [filtered]);

  const updateNalog = (id, updater) => {
    setNalpiozi((prev) =>
      prev.map((n) => (n.id === id ? updater(n) : n))
    );
  };

  const handleStartLine = (nalogId, lineIndex) => {
    updateNalog(nalogId, (n) => ({
      ...n,
      status: 'U_PROIZVODNJI',
      lines: n.lines.map((l, i) =>
        i === lineIndex ? { ...l, status: 'U_TOKU' } : l
      ),
    }));
    setExpanded(nalogId);
    showToast?.('🏭 Proizvodnja započeta');
  };

  const handleFinishLine = (nalogId, lineIndex) => {
    setNalpiozi((prev) =>
      prev.map((n) => {
        if (n.id !== nalogId) return n;
        const lines = n.lines.map((l, i) =>
          i === lineIndex ? { ...l, status: 'ZAVRSENO' } : l
        );
        const allDone = lines.every((l) => l.status === 'ZAVRSENO');
        return {
          ...n,
          status: allDone ? 'ZA_SLANJE' : n.status,
          lines,
        };
      })
    );
    showToast?.('✅ Stavka završena → magacioner obavešten');
  };

  const handleSendToCM = (nalogId) => {
    updateNalog(nalogId, (n) => ({ ...n, status: 'ZAVRSEN' }));
    setExpanded(null);
    showToast?.('📦 Poslato u CM magacin');
  };

  const handleCancelClick = (nalogId) => {
    setCancelId(nalogId);
    setCancelReason('');
    setCancelName('');
  };

  const handleConfirmCancel = () => {
    if (!cancelId || !cancelName.trim() || !cancelReason.trim()) return;
    updateNalog(cancelId, (n) => ({
      ...n,
      status: 'OTKAZAN',
      otkazao: cancelName.trim(),
      razlogOtkaza: cancelReason.trim(),
    }));
    setCancelId(null);
    setExpanded(null);
    showToast?.(`❌ Nalog ${cancelId} otkazan`);
  };

  const toggleExpanded = (id) => {
    setExpanded((cur) => (cur === id ? null : id));
  };

  const kanbanColumns = [
    { key: 'novo', title: 'Novo', color: '#60a5fa', statuses: ['NOVI_NALOG'] },
    { key: 'priprema', title: 'Priprema', color: '#fbbf24', statuses: ['U_PROIZVODNJI'] },
    { key: 'spremno', title: 'Spremno', color: '#2dd4bf', statuses: ['ZA_SLANJE'] },
    { key: 'predato', title: 'Predato', color: '#4ade80', statuses: ['ZAVRSEN', 'OTKAZAN'] },
  ];
  const priOrder = { hitno: 0, visok: 1, srednji: 2, normalan: 3 };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs px-2 py-1 rounded font-medium" style={{ background: 'rgba(96,165,250,0.2)', color: '#60a5fa' }}>
            Novo: {summaryCounts.novo}
          </span>
          <span className="text-xs px-2 py-1 rounded font-medium" style={{ background: 'rgba(251,191,36,0.2)', color: '#fbbf24' }}>
            Priprema: {summaryCounts.priprema}
          </span>
          <span className="text-xs px-2 py-1 rounded font-medium" style={{ background: 'rgba(45,212,191,0.2)', color: '#2dd4bf' }}>
            Spremno: {summaryCounts.spremno}
          </span>
          <span className="text-xs px-2 py-1 rounded font-medium" style={{ background: 'rgba(74,222,128,0.2)', color: '#4ade80' }}>
            Predato: {summaryCounts.predato}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
          <span className="text-xs px-2 py-1 rounded bg-amber-500/20 text-amber-400">● PEK: {pekCount}</span>
          <span className="text-xs px-2 py-1 rounded bg-rose-500/20 text-rose-400">● MES: {mesCount}</span>
        </div>
      </div>

      {view === 'tabela' ? (
        <ProizvodnjaTable
          nalpiozi={filtered}
          expanded={expanded}
          onToggle={toggleExpanded}
          onStartLine={handleStartLine}
          onFinishLine={handleFinishLine}
          onSendToCM={handleSendToCM}
          onCancelClick={handleCancelClick}
        />
      ) : (
        <div className="overflow-x-auto pb-2" style={{ maxHeight: 'calc(100vh - 200px)' }}>
          <div className="flex gap-3 min-w-max">
            {kanbanColumns.map((col) => {
              const cards = filtered
                .filter((n) => col.statuses.includes(n.status))
                .sort((a, b) => (priOrder[a.pri] ?? 9) - (priOrder[b.pri] ?? 9));
              return (
                <div
                  key={col.key}
                  className="flex flex-col rounded-xl overflow-hidden bg-white/[0.02] border border-white/[0.06] shrink-0"
                  style={{ minWidth: 240, flex: '1 1 0' }}
                >
                  <div
                    className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider shrink-0 flex items-center justify-between"
                    style={{ color: col.color }}
                  >
                    {col.title}
                    <span className="font-mono text-white/50">({cards.length})</span>
                  </div>
                  <div className="flex-1 overflow-y-auto p-2 space-y-2 min-h-[120px]">
                    {cards.length === 0 ? (
                      <div className="text-white/30 text-xs py-4 text-center">Nema</div>
                    ) : (
                      cards.map((n) => (
                        <NalogCard
                          key={n.id}
                          nalog={n}
                          expanded={expanded === n.id}
                          onToggle={toggleExpanded}
                          onStartLine={handleStartLine}
                          onFinishLine={handleFinishLine}
                          onSendToCM={handleSendToCM}
                          onCancelClick={handleCancelClick}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {cancelId && (
        <div
          className="fixed inset-0 z-[300] flex items-center justify-center p-4 bg-black/60"
          onClick={() => setCancelId(null)}
        >
          <GlassCard
            className="p-5 max-w-md w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-lg font-bold text-white/90 mb-4">❌ Otkaži nalog {cancelId}</h3>
            <label className="block text-xs text-white/50 mb-1">Vaše ime *</label>
            <input
              type="text"
              value={cancelName}
              onChange={(e) => setCancelName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm mb-4"
              placeholder="Ime i prezime"
            />
            <label className="block text-xs text-white/50 mb-1">Razlog otkazivanja *</label>
            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-white/5 border border-white/10 text-white text-sm mb-4 min-h-[80px]"
              placeholder="Razlog..."
            />
            <div className="flex gap-2 justify-end">
              <button
                type="button"
                onClick={() => setCancelId(null)}
                className="px-4 py-2 rounded-lg text-sm font-medium text-white/60 hover:bg-white/10"
              >
                Nazad
              </button>
              <button
                type="button"
                onClick={handleConfirmCancel}
                disabled={!cancelName.trim() || !cancelReason.trim()}
                className="px-4 py-2 rounded-lg text-sm font-bold bg-rose-500 text-white hover:bg-rose-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Potvrdi otkazivanje
              </button>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
}
