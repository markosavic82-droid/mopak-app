export default function ActiveZavrsenaToggle({ activeCount, zavrsenaCount, activeTab, onTabChange }) {
  const tabs = [
    { key: 'aktivna', label: `Aktivna (${activeCount})` },
    { key: 'zavrsena', label: `Završena (${zavrsenaCount})` },
  ];
  return (
    <div className="inline-flex bg-white/[0.04] rounded-[10px] p-[3px] gap-0.5 border border-white/[0.06]">
      {tabs.map((t) => (
        <button
          key={t.key}
          type="button"
          onClick={() => onTabChange(t.key)}
          className={`px-3.5 py-1.5 rounded-lg border-none text-xs font-semibold cursor-pointer transition-colors ${
            activeTab === t.key ? 'bg-white/[0.09] text-white/90' : 'bg-transparent text-white/40'
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}
