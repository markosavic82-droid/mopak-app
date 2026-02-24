export default function StickySaveBar({
  type,
  count,
  total,
  lokName,
  onSubmit,
  onCancel,
}) {
  const config = {
    popis: {
      color: '#fb923c',
      left: `📋 Popis — ${count} izmena`,
      sub: `${lokName} · ${new Date().toLocaleDateString('sr-RS')}`,
      cancelLabel: 'Poništi',
      submitLabel: '✓ Sačuvaj',
      submitStyle: { background: '#4ade80', color: '#0f1117' },
    },
    trebovanje: {
      color: '#60a5fa',
      left: `📦 Trebovanje — ${count} stavki (${total} kom)`,
      sub: `${lokName} → CM`,
      cancelLabel: 'Obriši',
      submitLabel: '→ Pošalji',
      submitStyle: { background: '#60a5fa', color: '#fff' },
    },
    nabavka: {
      color: '#f472b6',
      left: `🛒 Nabavka — ${count} stavki (${total} kom)`,
      sub: 'Dobavljač → CM',
      cancelLabel: 'Obriši',
      submitLabel: '📞 Naruči',
      submitStyle: { background: '#f472b6', color: '#fff' },
    },
  }[type] || config.popis;

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-[1000] flex items-center justify-between px-4 md:px-6 py-4 shadow-[0_-8px_32px_rgba(0,0,0,0.4)]"
      style={{ background: '#0f1117', borderTop: `2px solid ${config.color}` }}
    >
      <div>
        <div className="text-sm font-bold text-white">{config.left}</div>
        <div className="text-xs text-white/50 mt-0.5">{config.sub}</div>
      </div>
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 rounded-xl text-sm font-medium text-white/70 hover:text-white hover:bg-white/10 transition-colors"
        >
          {config.cancelLabel}
        </button>
        <button
          type="button"
          onClick={onSubmit}
          className="px-5 py-2 rounded-xl text-sm font-bold shadow-lg transition-opacity hover:opacity-90"
          style={config.submitStyle}
        >
          {config.submitLabel}
        </button>
      </div>
    </div>
  );
}
