import GlassCard from './GlassCard';
import StatusPill from './StatusPill';
import { rokColor } from '../../config/mopakConfig';

export default function OrderCard({
  id,
  dotColor,
  subtitle,
  status,
  statusMap,
  metaLine,
  items,
  actions,
  rokTime,
}) {
  const statusInfo = statusMap?.[status] || { label: status, color: 'rgba(255,255,255,0.3)' };
  const rc = rokTime ? rokColor(rokTime) : null;

  return (
    <GlassCard className="p-3.5 mb-2">
      <div className="flex justify-between items-start mb-1">
        <div className="flex items-center gap-2 font-bold text-sm">
          <span
            className="w-2 h-2 rounded-full inline-block flex-shrink-0"
            style={{ background: dotColor }}
          />
          <span className="text-white/90">{id}</span>
          <span className="font-normal text-white/40 text-xs">{subtitle}</span>
        </div>
        <StatusPill label={statusInfo.label} color={statusInfo.color} />
      </div>

      <div className="flex justify-between items-center text-xs text-white/40 mt-0.5 gap-2">
        <span className="min-w-0">{metaLine}</span>
        {rokTime && (
          <span className="font-mono font-semibold flex items-center gap-1 shrink-0" style={{ color: rc }}>
            ⏰ {rokTime}
          </span>
        )}
      </div>

      <div className="flex flex-wrap gap-1 mt-2">
        {(items || []).map((item, i) => (
          <span
            key={i}
            className="text-[11px] bg-white/[0.05] px-2 py-0.5 rounded-md text-white/50"
          >
            {item.label} ×{item.qty}
          </span>
        ))}
      </div>

      {actions && <div className="mt-2.5">{actions}</div>}
    </GlassCard>
  );
}
