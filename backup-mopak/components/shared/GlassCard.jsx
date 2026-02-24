export default function GlassCard({ children, className = '', style = {}, onClick, ...rest }) {
  return (
    <div
      className={`backdrop-blur-[40px] border border-white/[0.08] rounded-2xl shadow-lg overflow-hidden ${className}`}
      style={{ background: 'rgba(255,255,255,0.035)', ...style }}
      onClick={onClick}
      {...rest}
    >
      {children}
    </div>
  );
}
