import { useState, useCallback, useRef, useEffect } from 'react';
import { Outlet, NavLink } from 'react-router-dom';
import { MP_LOKS, CENTRAL_LOKS, locColor, findLok } from '../config/mopakConfig';
import { MOCK_TREBOVANJA, MOCK_NABAVKE, MOCK_STANJE } from '../mock/mopakMockData';

const trebovanjaCount = MOCK_TREBOVANJA.filter((t) => t.status !== 'ISPORUCENO').length;
const nabavkaCount = MOCK_NABAVKE.filter((n) => n.status !== 'ISPORUCENO').length;
const zadaciCount = 0;

const TABS = [
  { to: 'dashboard', label: 'Dashboard' },
  { to: 'stanje', label: 'Stanje' },
  { to: 'trebovanja', label: 'Trebovanja', badge: trebovanjaCount },
  { to: 'nabavka', label: 'Nabavka', badge: nabavkaCount },
  { to: 'zadaci', label: 'Zadaci', badge: zadaciCount },
];

export default function MopakLayout() {
  const [activeLok, setActiveLok] = useState('sve');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [stanje, setStanje] = useState(() => JSON.parse(JSON.stringify(MOCK_STANJE)));
  const [origStanje, setOrigStanje] = useState(() => JSON.parse(JSON.stringify(MOCK_STANJE)));
  const dropdownRef = useRef(null);

  const showToast = useCallback((msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }, []);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  const selectLok = (id) => {
    setActiveLok(id);
    setDropdownOpen(false);
  };

  const displayName = activeLok === 'sve' ? 'Sve lokacije' : (findLok(activeLok)?.naziv ?? activeLok);

  return (
    <div className="min-h-full bg-[#0f1117]">
      <style>{`@keyframes mopakToastFade { from { opacity: 0; transform: translate(-50%, 8px); } to { opacity: 1; transform: translate(-50%, 0); } }`}</style>

      {/* Single row nav */}
      <div
        className="sticky top-0 z-50 border-b border-white/[0.08]"
        style={{ background: 'rgba(15,17,23,0.95)', backdropFilter: 'blur(40px)' }}
      >
        <div className="flex items-center gap-1 px-5 h-12 max-w-[1600px] mx-auto">
          {/* Location dropdown */}
          <div className="relative flex-shrink-0" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((o) => !o)}
              className="flex items-center gap-2 py-2 px-3 h-9 rounded-lg bg-white/[0.04] border border-white/[0.08] text-[13px] font-semibold text-white/90 hover:bg-white/[0.06] transition-colors"
            >
              {activeLok === 'sve' ? (
                <span className="w-2 h-2 rounded-full bg-white/30" />
              ) : (
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ background: locColor(activeLok) }}
                />
              )}
              <span className="max-w-[140px] truncate">{displayName}</span>
              <span
                className={`text-[10px] text-white/40 ml-0.5 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`}
              >
                ▾
              </span>
            </button>

            {dropdownOpen && (
              <div
                className="absolute top-full left-0 mt-1 min-w-[220px] z-[200] bg-[#1a1d27] border border-white/[0.1] rounded-xl shadow-2xl overflow-hidden"
                role="listbox"
              >
                <button
                  type="button"
                  onClick={() => selectLok('sve')}
                  className={`w-full text-left py-2 px-3 text-[13px] font-semibold transition-colors ${
                    activeLok === 'sve' ? 'bg-white/[0.08] text-white' : 'text-white/80 hover:bg-white/[0.06]'
                  }`}
                >
                  Sve lokacije
                </button>
                <div className="border-t border-white/[0.06]" />
                {MP_LOKS.map((lok) => {
                  const isSelected = activeLok === lok.id;
                  const color = locColor(lok.id);
                  return (
                    <button
                      key={lok.id}
                      type="button"
                      onClick={() => selectLok(lok.id)}
                      className={`w-full flex items-center gap-2 py-2 px-3 text-[13px] transition-colors ${
                        isSelected ? 'bg-white/[0.08]' : 'hover:bg-white/[0.06]'
                      }`}
                    >
                      <span
                        className="w-[7px] h-[7px] rounded-full shrink-0"
                        style={{ background: color }}
                      />
                      <span className={isSelected ? 'text-white font-semibold' : 'text-white/80'}>
                        {lok.skr} {lok.naziv}
                      </span>
                      <span className="ml-auto font-mono text-[11px] text-white/40">0</span>
                    </button>
                  );
                })}
                <div className="border-t border-white/[0.06]" />
                {CENTRAL_LOKS.map((lok) => {
                  const isSelected = activeLok === lok.id;
                  const color = locColor(lok.id);
                  return (
                    <button
                      key={lok.id}
                      type="button"
                      onClick={() => selectLok(lok.id)}
                      className={`w-full flex items-center gap-2 py-2 px-3 text-[13px] transition-colors ${
                        isSelected ? 'bg-white/[0.08]' : 'hover:bg-white/[0.06]'
                      }`}
                    >
                      <span
                        className="w-[7px] h-[7px] rounded-full shrink-0"
                        style={{ background: color }}
                      />
                      <span className={isSelected ? 'text-white font-semibold' : 'text-white/80'}>
                        {lok.skr} {lok.naziv}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="w-px h-5 bg-white/[0.08] mx-2 flex-shrink-0" />

          {/* Tab NavLinks */}
          <nav className="flex items-center gap-0 overflow-x-auto flex-1 min-w-0">
            {TABS.map((tab) => (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.to === 'dashboard'}
                className={({ isActive }) =>
                  `px-4 h-12 flex items-center text-[13px] font-semibold whitespace-nowrap border-b-[2.5px] transition-colors flex-shrink-0 ${
                    isActive
                      ? 'text-white/90 border-orange-400'
                      : 'text-white/40 border-transparent hover:text-white/60'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {tab.label}
                    {tab.badge != null && tab.badge > 0 && (
                      <span
                        className={`ml-1.5 font-mono text-[10px] px-1.5 py-0.5 rounded ${
                          isActive ? 'bg-orange-500 text-white' : 'bg-white/[0.08] text-white/70'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 pb-10 max-w-[1600px] mx-auto">
        <Outlet
          context={{
            activeLok,
            setActiveLok,
            showToast,
            stanje,
            setStanje,
            origStanje,
            setOrigStanje,
          }}
        />
      </div>

      {/* Toast */}
      {toast && (
        <div
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[2000] px-6 py-3 rounded-full text-sm font-bold shadow-lg"
          style={{
            background: 'linear-gradient(135deg, #4ade80, #2dd4bf)',
            color: '#0f1117',
            animation: 'mopakToastFade 0.25s ease-out',
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
