import GlassCard from '../shared/GlassCard';

export default function KpiCard({ value, label, icon, color }) {
  return (
    <GlassCard className="p-4 text-center">
      <div className="text-sm mb-1.5">{icon}</div>
      <div className="font-mono text-[32px] font-bold leading-none" style={{ color }}>
        {value}
      </div>
      <div className="text-[11px] text-white/40 mt-1 font-medium">{label}</div>
    </GlassCard>
  );
}
