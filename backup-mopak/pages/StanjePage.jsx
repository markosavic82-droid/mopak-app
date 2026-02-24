import { useState, useEffect, useMemo } from 'react';
import useMopakContext from '../hooks/useMopakContext';
import { findLok } from '../config/mopakConfig';
import StanjeMatrixTable from '../components/stanje/StanjeMatrixTable';
import StanjeLokCards from '../components/stanje/StanjeLokCards';
import ModeToggle from '../components/stanje/ModeToggle';
import StickySaveBar from '../components/stanje/StickySaveBar';

export default function StanjePage() {
  const { activeLok, showToast, stanje, setStanje, origStanje, setOrigStanje } = useMopakContext();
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
  const isCM = activeLok === 'cm';
  const lokInfo = findLok(activeLok);

  const changeCount = useMemo(() => {
    if (isAll || !origStanje[activeLok]) return 0;
    let n = 0;
    const orig = origStanje[activeLok];
    const curr = stanje[activeLok] || {};
    Object.keys(orig).forEach((k) => {
      if ((curr[k] ?? 0) !== (orig[k] ?? 0)) n++;
    });
    Object.keys(curr).forEach((k) => {
      if (orig[k] === undefined && curr[k] !== 0) n++;
    });
    return n;
  }, [activeLok, stanje, origStanje, isAll]);

  const trebCount = Object.keys(trebCart).length;
  const trebTotal = Object.values(trebCart).reduce((s, v) => s + v, 0);
  const nabCount = Object.keys(nabavkaCart).length;
  const nabTotal = Object.values(nabavkaCart).reduce((s, v) => s + v, 0);

  const modes = useMemo(() => {
    const list = [];
    if (isCM) list.push({ key: 'nabavka', label: '🛒 Nabavka', color: '#f472b6', badge: nabCount });
    list.push({ key: 'popis', label: '📋 Popis', color: '#fb923c', badge: changeCount });
    if (!isCM && lokInfo?.tip === 'mp') list.push({ key: 'trebovanje', label: '📦 Trebovanje', color: '#60a5fa', badge: trebCount });
    return list;
  }, [isCM, lokInfo, changeCount, trebCount, nabCount]);

  const onEdit = (lokId, artId, newQty) => {
    setStanje((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      if (!next[lokId]) next[lokId] = {};
      if (newQty <= 0) delete next[lokId][artId];
      else next[lokId][artId] = newQty;
      return next;
    });
  };

  const onSave = (lokId) => {
    setOrigStanje((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      next[lokId] = JSON.parse(JSON.stringify(stanje[lokId] || {}));
      return next;
    });
    setMode(null);
    const lokName = findLok(lokId)?.naziv || lokId;
    showToast?.(`✓ Popis sačuvan — ${lokName}`);
  };

  const onReset = (lokId) => {
    setStanje((prev) => {
      const next = JSON.parse(JSON.stringify(prev));
      next[lokId] = JSON.parse(JSON.stringify(origStanje[lokId] || {}));
      return next;
    });
    setMode(null);
  };

  const onTrebDelta = (artId, delta) => {
    setTrebCart((prev) => {
      const next = { ...prev };
      const v = (next[artId] ?? 0) + delta;
      if (v <= 0) delete next[artId];
      else next[artId] = v;
      return next;
    });
  };

  const onNabavkaDelta = (artId, delta) => {
    setNabavkaCart((prev) => {
      const next = { ...prev };
      const v = (next[artId] ?? 0) + delta;
      if (v <= 0) delete next[artId];
      else next[artId] = v;
      return next;
    });
  };

  const handleSubmitPopis = () => {
    onSave(activeLok);
  };

  const handleCancelPopis = () => {
    onReset(activeLok);
  };

  const handleSubmitTrebovanje = () => {
    setTrebCart({});
    setMode(null);
    showToast?.(`✓ Trebovanje poslato — ${lokInfo?.naziv || activeLok} → CM`);
  };

  const handleCancelTrebovanje = () => {
    setTrebCart({});
    setMode(null);
  };

  const handleSubmitNabavka = () => {
    setNabavkaCart({});
    setMode(null);
    showToast?.('✓ Nabavka naručena → CM');
  };

  const handleCancelNabavka = () => {
    setNabavkaCart({});
    setMode(null);
  };

  const showBar =
    !isAll &&
    mode &&
    ((mode === 'popis' && changeCount > 0) ||
      (mode === 'trebovanje' && trebCount > 0) ||
      (mode === 'nabavka' && nabCount > 0));

  return (
    <div className={`p-5 space-y-4 ${showBar ? 'pb-28' : ''}`}>
      {!isAll && (
        <ModeToggle
          modes={modes}
          activeMode={mode}
          onToggle={(key) => setMode((m) => (m === key ? null : key))}
        />
      )}

      <div>
        <input
          type="search"
          placeholder="Pretraži artikle..."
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
          origStanje={origStanje}
          onEdit={onEdit}
          mode={mode}
          trebCart={trebCart}
          onTrebDelta={onTrebDelta}
          nabavkaCart={nabavkaCart}
          onNabavkaDelta={onNabavkaDelta}
        />
      )}

      {showBar && mode === 'popis' && (
        <StickySaveBar
          type="popis"
          count={changeCount}
          lokName={lokInfo?.naziv || activeLok}
          onSubmit={handleSubmitPopis}
          onCancel={handleCancelPopis}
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
