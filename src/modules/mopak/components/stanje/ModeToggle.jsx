export default function ModeToggle({ modes, activeMode, onToggle }) {
  return (
    <div className="inline-flex gap-2 p-1 rounded-xl bg-white/[0.035] border border-white/[0.08]">
      {modes.map((m) => (
        <button
          key={m.key}
          type="button"
          onClick={() => onToggle(m.key)}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-all border ${
            activeMode === m.key ? 'text-white border' : 'text-white/50 hover:text-white/80 border-transparent'
          }`}
          style={
            activeMode === m.key
              ? { background: `${m.color}25`, borderColor: `${m.color}50` }
              : {}
          }
        >
          <span>{m.label}</span>
          {m.badge != null && m.badge > 0 && (
            <span className="font-mono text-xs px-1.5 py-0.5 rounded" style={{ background: `${m.color}30` }}>
              {m.badge}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}
