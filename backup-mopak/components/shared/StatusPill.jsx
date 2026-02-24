function pillBg(color) {
  if (color.startsWith('rgba') || color.startsWith('rgb')) return 'rgba(255,255,255,0.08)';
  return `${color}15`;
}

export default function StatusPill({ label, color }) {
  return (
    <span
      className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-1 rounded-full whitespace-nowrap"
      style={{ background: pillBg(color), color }}
    >
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
      {label}
    </span>
  );
}
