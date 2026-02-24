import { useState, useMemo } from 'react';
import useMopakContext from '../hooks/useMopakContext';
import { NABAVKA_STATUSES, findArt } from '../config/mopakConfig';
import {
  MOCK_NABAVKE,
  MOCK_ARTIKLI,
  MOCK_DOBAVLJACI,
  MOCK_STANJE,
  MOCK_MIN_STANJA,
} from '../mock/mopakMockData';
import OrderCard from '../components/shared/OrderCard';
import ActiveZavrsenaToggle from '../components/shared/ActiveZavrsenaToggle';
import GlassCard from '../components/shared/GlassCard';
import QuantityControl from '../components/stanje/QuantityControl';

const findDob = (id) => MOCK_DOBAVLJACI.find((d) => d.id === id);

const extArtikli = MOCK_ARTIKLI.filter((a) => !a.proizvodi);

export default function NabavkaPage() {
  const { showToast } = useMopakContext();
  const [tab, setTab] = useState('aktivna');
  const [showNew, setShowNew] = useState(false);
  const [newCart, setNewCart] = useState({});

  const aktivne = MOCK_NABAVKE.filter((n) => n.status !== 'ISPORUCENO');
  const zavrsene = MOCK_NABAVKE.filter((n) => n.status === 'ISPORUCENO');
  const list = tab === 'aktivna' ? aktivne : zavrsene;

  const lowItems = useMemo(() => {
    return extArtikli
      .map((a) => {
        const cmQty = MOCK_STANJE.cm?.[a.id] ?? 0;
        const cmMin = MOCK_MIN_STANJA.cm?.[a.id];
        if (cmMin == null) return null;
        const pct = cmMin > 0 ? cmQty / cmMin : 1;
        if (pct >= 1) return null;
        return { ...a, cmQty, cmMin, pct, deficit: cmMin - cmQty };
      })
      .filter(Boolean)
      .sort((a, b) => a.pct - b.pct);
  }, []);

  const cartCount = Object.keys(newCart).length;
  const cartTotal = Object.values(newCart).reduce((s, v) => s + v, 0);

  const onCartDelta = (artId, delta) => {
    setNewCart((prev) => {
      const n = { ...prev };
      n[artId] = Math.max(0, (n[artId] || 0) + delta);
      if (n[artId] === 0) delete n[artId];
      return n;
    });
  };

  const handleNaruci = () => {
    showToast?.(`🛒 Narudžba kreirana — ${cartCount} stavki`);
    setNewCart({});
    setShowNew(false);
  };

  const handleObrisiCart = () => {
    setNewCart({});
  };

  const handlePotvrdiPrijem = (id) => {
    showToast?.(`✓ Nabavka ${id} primljena u CM`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <ActiveZavrsenaToggle
          activeCount={aktivne.length}
          zavrsenaCount={zavrsene.length}
          activeTab={tab}
          onTabChange={setTab}
        />
        <button
          type="button"
          onClick={() => setShowNew((v) => !v)}
          className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
            showNew
              ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
              : 'bg-white/[0.06] text-white/80 border border-white/[0.08] hover:bg-white/[0.08]'
          }`}
        >
          + Nova narudžba
        </button>
      </div>

      {showNew ? (
        <GlassCard className="p-4 border-rose-500/30 border">
          <h3 className="text-sm font-bold text-white/90 mb-4">🛒 Nova narudžba od dobavljača</h3>
          <div className="mb-4">
            <div className="text-[11px] text-white/40 uppercase tracking-wider mb-2">Dobavljači</div>
            <div className="flex flex-wrap gap-2">
              {MOCK_DOBAVLJACI.map((d) => (
                <span
                  key={d.id}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.05] text-xs text-white/60"
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ background: d.color }}
                  />
                  {d.naziv}
                </span>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            {extArtikli.map((art) => {
              const cmQty = MOCK_STANJE.cm?.[art.id] ?? 0;
              const cmMin = MOCK_MIN_STANJA.cm?.[art.id];
              const isLow = cmMin != null && cmQty < cmMin;
              const qty = newCart[art.id] ?? 0;
              return (
                <div
                  key={art.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-2 border-b border-white/[0.06] last:border-0"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-medium text-white/90">{art.naziv}</span>
                      {isLow && (
                        <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-400">
                          nisko
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-white/40 mt-0.5 font-mono">
                      CM: {cmQty} / min: {cmMin ?? '—'} · {art.jm}
                    </div>
                  </div>
                  <QuantityControl
                    value={qty}
                    onDecrement={() => onCartDelta(art.id, -1)}
                    onIncrement={() => onCartDelta(art.id, 1)}
                    accentColor="#f472b6"
                  />
                </div>
              );
            })}
          </div>
          {cartCount > 0 && (
            <div className="mt-4 pt-4 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
              <span className="font-mono text-sm font-semibold text-rose-400">
                {cartCount} stavki · {cartTotal} kom
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleObrisiCart}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium text-white/50 hover:text-white/80 hover:bg-white/[0.06]"
                >
                  Obriši
                </button>
                <button
                  type="button"
                  onClick={handleNaruci}
                  className="px-4 py-1.5 rounded-lg text-xs font-bold bg-rose-500 text-white hover:bg-rose-600"
                >
                  📞 Naruči
                </button>
              </div>
            </div>
          )}
        </GlassCard>
      ) : (
        <>
          {tab === 'aktivna' && lowItems.length > 0 && (
            <div className="overflow-x-auto pb-2">
              <div className="flex gap-3 min-w-max">
                {lowItems.map((item) => (
                  <GlassCard
                    key={item.id}
                    className="p-3 min-w-[140px] shrink-0"
                    style={{
                      borderLeftWidth: 3,
                      borderLeftColor: item.pct < 0.5 ? '#fb7185' : '#fbbf24',
                    }}
                  >
                    <div className="text-xs font-bold text-white/90 truncate">{item.naziv}</div>
                    <div className="font-mono text-sm mt-1 text-white/70">
                      {item.cmQty} <span className="text-white/40 text-xs">/ {item.cmMin}</span>
                    </div>
                    <div
                      className="h-[3px] rounded-full mt-1.5 overflow-hidden bg-white/10"
                    >
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${Math.max(0, Math.min(100, item.pct * 100))}%`,
                          background: item.pct < 0.5 ? '#fb7185' : '#fbbf24',
                        }}
                      />
                    </div>
                    <div className="text-[10px] text-white/40 mt-1">
                      treba: +{item.deficit} {item.jm}
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}

          {list.length === 0 ? (
            <div className="text-center py-16 text-white/30">
              <div className="text-4xl mb-3">🛒</div>
              <div className="text-lg font-bold">Nema narudžbi</div>
            </div>
          ) : (
            list.map((n) => (
              <OrderCard
                key={n.id}
                id={n.id}
                dotColor={findDob(n.dobavljac)?.color || '#999'}
                subtitle={findDob(n.dobavljac)?.naziv ?? n.dobavljac}
                status={n.status}
                statusMap={NABAVKA_STATUSES}
                metaLine={
                  <span>
                    {n.stavke.length} stavki · {n.datum}
                    {n.ocekivano && (
                      <span>
                        {' '}
                        · očekivano:{' '}
                        <span className="text-amber-400 font-semibold">{n.ocekivano}</span>
                      </span>
                    )}
                    {n.nap && <span> · {n.nap}</span>}
                  </span>
                }
                items={n.stavke.map((s) => ({
                  label: findArt(s.a, MOCK_ARTIKLI)?.naziv || s.a,
                  qty: s.k,
                }))}
                actions={
                  n.status === 'NA_PUTU' ? (
                    <button
                      type="button"
                      onClick={() => handlePotvrdiPrijem(n.id)}
                      className="w-full py-2 rounded-lg text-sm font-bold bg-emerald-500/90 text-white hover:bg-emerald-500 transition-colors"
                    >
                      ✓ Potvrdi prijem u CM
                    </button>
                  ) : n.status === 'DRAFT' ? (
                    <div className="flex gap-2">
                      <button
                        type="button"
                        className="flex-1 py-2 rounded-lg text-sm font-medium text-white/60 hover:text-white/80 hover:bg-white/[0.06] border border-white/[0.08]"
                      >
                        ✎ Izmeni
                      </button>
                      <button
                        type="button"
                        className="flex-1 py-2 rounded-lg text-sm font-bold bg-blue-500/90 text-white hover:bg-blue-500"
                      >
                        📞 Pošalji
                      </button>
                    </div>
                  ) : null
                }
              />
            ))
          )}
        </>
      )}
    </div>
  );
}
