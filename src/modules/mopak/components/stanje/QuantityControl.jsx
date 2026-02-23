export default function QuantityControl({
  value,
  onDecrement,
  onIncrement,
  accentColor,
  showInput,
  onInputChange,
}) {
  return (
    <div className="inline-flex items-center gap-2">
      <button
        type="button"
        onClick={onDecrement}
        className="w-[34px] h-[34px] rounded-[10px] flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors border shrink-0"
        style={{ borderColor: `${accentColor}40` }}
      >
        −
      </button>
      {showInput ? (
        <input
          type="number"
          value={value}
          onChange={(e) => onInputChange?.(e.target.value)}
          className="w-[60px] text-center font-mono text-lg bg-white/5 border rounded-lg py-1.5 focus:outline-none focus:ring-2"
          style={{
            color: value > 0 ? accentColor : 'rgba(255,255,255,0.5)',
            borderColor: value !== undefined && onInputChange ? `${accentColor}60` : 'rgba(255,255,255,0.1)',
          }}
          min={0}
        />
      ) : (
        <span
          className="font-mono text-xl font-semibold min-w-[2ch] text-center"
          style={{ color: value > 0 ? accentColor : 'rgba(255,255,255,0.4)' }}
        >
          {value}
        </span>
      )}
      <button
        type="button"
        onClick={onIncrement}
        className="w-[34px] h-[34px] rounded-[10px] flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors border shrink-0"
        style={{ borderColor: `${accentColor}40` }}
      >
        +
      </button>
    </div>
  );
}
