import { useState, useEffect, useMemo } from 'react';
import useMopakContext from '../hooks/useMopakContext';
import { findLok } from '../config/mopakConfig';
import StanjeMatrixTable from '../components/stanje/StanjeMatrixTable';
import StanjeLokCards from '../components/stanje/StanjeLokCards';
import ModeToggle from '../components/stanje/ModeToggle';
import StickySaveBar from '../components/stanje/StickySaveBar';

const CM_LOK_ID = 'f942aad4-78e9-4d05-b13b-253ad94d50e4';

export default function StanjePage() {
  const { activeLok, showToast, stanje, refreshStanje } = useMopakContext();
  const [search, setSearch] = useState('');
  const [mode, setMode] = useState(null);
  const [trebCart, setTrebCart] = useState({});
  const [nabavkaCart, setNabavkaCart] = useState({});

  useEffect(() => {
    setMode(null);
    setTrebCart({});
    setNabavkaCart({});
  }, [activeLok]);

  const isAll = activeLok === 'sve';
  const isCM = activeLok === CM_LOK_ID;
  const lokInfo = findLok(activeLok);

  const trebCount = Object.keys(trebCart).length;
  const trebTotal = Object.values(trebCart).reduce((s, v) => s + v, 0);
  const nabCount = Object.keys(nabavkaCart).length;
  const nabTotal = Object.values(nabavkaCart).reduce((s, v) => s + v, 0);

  const modes = useMemo(() => {
    const list = [];
    if (isCM) list.push({ key: 'nabavka', label: '🛒 Nabavka', color: '#f472b6', badge: nabCount });
    if (!isCM && !isAll && lokInfo?.tip === 'mp') {
      list.push({ key: 'trebovanje', label: '📦 Trebovanje', color: '#60a5fa', badge: trebCount });
    }
    return list;
  }, [isCM, isAll, lokInfo, trebCount, nabCount]);

  const onTrebDelta = (sifra, delta) => {
    setTrebCart((prev) => {
      const next = { ...prev };
      const v = (next[sifra] ?? 0) + delta;
      if (v <= 0) delete next[sifra];
      else next[sifra] = v;
      return next;
    });
  };

  const onNabavkaDelta = (sifra, delta) => {
    setNabavkaCart((prev) => {
      const next = { ...prev };
      const v = (next[sifra] ?? 0) + delta;
      if (v <= 0) delete next[sifra];
      else next[sifra] = v;
      return next;
    });
  };

  const handleSubmitTrebovanje = () => {
    // TODO: call mopakService.createTrebovanje() with trebCart items
    setTrebCart({});
    setMode(null);
    showToast?.(`✓ Trebovanje poslato — ${lokInfo?.naziv || activeLok} → CM`);
  };

  const handleCancelTrebovanje = () => {
    setTrebCart({});
    setMode(null);
  };

  const handleSubmitNabavka = () => {
    // TODO: call mopakService.createNabavka() with nabavkaCart items
    setNabavkaCart({});
    setMode(null);
    showToast?.('✓ Nabavka naručena → CM');
  };

  const handleCancelNabavka = () => {
    setNabavkaCart({});
    setMode(null);
  };

  const handleRefresh = async () => {
    showToast?.('Osvežavam stanje...');
    await refreshStanje?.(isAll ? null : activeLok);
    showToast?.('✓ Stanje osveženo');
  };

  const showBar =
    !isAll &&
    mode &&
    ((mode === 'trebovanje' && trebCount > 0) ||
      (mode === 'nabavka' && nabCount > 0));

  return (
    <div className={`p-5 space-y-4 ${showBar ? 'pb-28' : ''}`}>
      {/* Mode toggle + Refresh button */}
      <div className="flex items-center gap-3">
        {!isAll && modes.length > 0 && (
          <ModeToggle
            modes={modes}
            activeMode={mode}
            onToggle={(key) => setMode((m) => (m === key ? null : key))}
          />
        )}
        <button
          onClick={handleRefresh}
          className="ml-auto text-[11px] px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-white/50 hover:text-white/80 hover:bg-white/[0.08] transition-colors"
        >
          🔄 Osveži
        </button>
      </div>

      <div>
        <input
          type="search"
          placeholder="Pretraži artikle (naziv ili šifra)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full max-w-xs px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-orange-500/50 text-sm"
        />
      </div>

      {isAll ? (
        <StanjeMatrixTable search={search} />
      ) : (
        <StanjeLokCards
          lokId={activeLok}
          search={search}
          stanje={stanje}
          mode={mode}
          trebCart={trebCart}
          onTrebDelta={onTrebDelta}
          nabavkaCart={nabavkaCart}
          onNabavkaDelta={onNabavkaDelta}
        />
      )}

      {showBar && mode === 'trebovanje' && (
        <StickySaveBar
          type="trebovanje"
          count={trebCount}
          total={trebTotal}
          lokName={lokInfo?.naziv || activeLok}
          onSubmit={handleSubmitTrebovanje}
          onCancel={handleCancelTrebovanje}
        />
      )}
      {showBar && mode === 'nabavka' && (
        <StickySaveBar
          type="nabavka"
          count={nabCount}
          total={nabTotal}
          lokName="CM"
          onSubmit={handleSubmitNabavka}
          onCancel={handleCancelNabavka}
        />
      )}
    </div>
  );
}
