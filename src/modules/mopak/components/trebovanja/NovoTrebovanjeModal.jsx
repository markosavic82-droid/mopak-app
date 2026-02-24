import { useState, useMemo, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { MP_LOKS, findLok, locColor } from '../../config/mopakConfig';
import { mopakService, CM_UUID } from '../../services/mopakService';
import { useAuth } from '../../../../hooks/useAuth';

export default function NovoTrebovanjeModal({ isOpen, onClose, onCreated }) {
  const { stanje } = useOutletContext();
  const { user } = useAuth();

  const [lokacijaId, setLokacijaId] = useState('');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState({}); // { [sifra]: { kol, naziv, jm, sifra } }
  const [napomena, setNapomena] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1); // 1 = choose items, 2 = review

  const cmItems = stanje?.[CM_UUID] || [];

  const filtered = useMemo(() => {
    if (!search.trim()) return cmItems;
    const q = search.toLowerCase();
    return cmItems.filter(i =>
      (i.naziv || '').toLowerCase().includes(q) ||
      (i.sifra || '').toLowerCase().includes(q)
    );
  }, [cmItems, search]);

  const cartCount = Object.keys(cart).length;
  const cartItems = Object.values(cart);

  const updateCart = useCallback((sifra, kol, naziv, jm) => {
    setCart(prev => {
      const next = { ...prev };
      if (kol <= 0) {
        delete next[sifra];
      } else {
        next[sifra] = { sifra, kol, naziv, jm };
      }
      return next;
    });
  }, []);

  const handleSubmit = async () => {
    if (!lokacijaId || cartCount === 0) return;

    setSubmitting(true);
    try {
      const lok = findLok(lokacijaId);
      const items = cartItems.map(c => ({
        ac_ident: c.sifra,
        sifra: c.sifra,
        naziv: c.naziv,
        jm: c.jm,
        kolicina: c.kol,
      }));

      const result = await mopakService.createTrebovanje(
        lokacijaId,
        lok?.code || lok?.skr || '',
        items,
        user?.id,
        user?.punoIme || user?.ime || 'Unknown',
        napomena
      );

      if (result.success) {
        onCreated?.(result.order);
        resetForm();
        onClose();
      } else {
        alert(`Greška: ${result.error}`);
      }
    } catch (e) {
      console.error('[NovoTrebovanje] submit error:', e);
      alert('Greška pri kreiranju trebovanja');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setLokacijaId('');
    setSearch('');
    setCart({});
    setNapomena('');
    setStep(1);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] flex items-start justify-center pt-10" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60" />
      <div
        className="relative w-full max-w-2xl max-h-[85vh] flex flex-col rounded-2xl border border-white/[0.1] shadow-2xl overflow-hidden"
        style={{ background: '#14161f' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.08]">
          <div>
            <h2 className="text-white text-lg font-bold">Novo trebovanje</h2>
            <p className="text-white/40 text-[12px]">
              {step === 1 ? 'Izaberite lokaciju i artikle' : `Pregled — ${cartCount} stavki`}
            </p>
          </div>
          <button onClick={onClose} className="text-white/40 hover:text-white text-xl">✕</button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {step === 1 ? (
            <>
              {/* Location select */}
              <div>
                <label className="text-[12px] text-white/50 font-medium mb-1 block">Lokacija</label>
                <div className="flex gap-2 flex-wrap">
                  {MP_LOKS.map(lok => (
                    <button
                      key={lok.id}
                      onClick={() => setLokacijaId(lok.id)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] border transition-all ${
                        lokacijaId === lok.id
                          ? 'border-orange-400/50 bg-orange-500/10 text-orange-300'
                          : 'border-white/[0.08] bg-white/[0.03] text-white/60 hover:bg-white/[0.06]'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full" style={{ background: locColor(lok.id) }} />
                      {lok.naziv}
                    </button>
                  ))}
                </div>
              </div>

              {!lokacijaId ? (
                <div className="text-center text-white/20 py-10 text-sm">Izaberite lokaciju</div>
              ) : (
                <>
                  {/* Search */}
                  <input
                    type="search"
                    placeholder="Pretraži artikle..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    className="w-full px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-white/30 focus:outline-none focus:border-orange-400/50 text-[13px]"
                  />

                  {/* Items list */}
                  <div className="space-y-1 max-h-[45vh] overflow-y-auto">
                    {filtered.length === 0 ? (
                      <div className="text-center text-white/20 py-8 text-sm">Nema rezultata</div>
                    ) : (
                      filtered.map(item => {
                        const inCart = cart[item.sifra];
                        return (
                          <div
                            key={item.sifra}
                            className={`flex items-center justify-between py-2 px-3 rounded-lg border transition-all ${
                              inCart
                                ? 'border-orange-400/30 bg-orange-500/[0.06]'
                                : 'border-white/[0.04] bg-white/[0.02] hover:bg-white/[0.04]'
                            }`}
                          >
                            <div className="flex-1 min-w-0">
                              <div className="text-[13px] text-white/90 truncate">{item.naziv || item.sifra}</div>
                              <div className="text-[11px] text-white/40">
                                {item.sifra} · {item.jm} · Stanje: {item.kolicina ?? 0}
                                {item.minZaliha > 0 && ` · Min: ${item.minZaliha}`}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 ml-3">
                              {inCart && (
                                <button
                                  onClick={() => updateCart(item.sifra, (inCart?.kol || 0) - 1, item.naziv, item.jm)}
                                  className="w-7 h-7 rounded bg-white/[0.08] text-white/60 hover:text-white text-sm font-bold"
                                >
                                  −
                                </button>
                              )}
                              <input
                                type="number"
                                min="0"
                                value={inCart?.kol || ''}
                                placeholder="0"
                                onChange={e => {
                                  const v = parseInt(e.target.value) || 0;
                                  updateCart(item.sifra, v, item.naziv, item.jm);
                                }}
                                className="w-14 text-center py-1 rounded bg-white/[0.06] border border-white/[0.1] text-white text-[13px] focus:outline-none focus:border-orange-400/50"
                              />
                              <button
                                onClick={() => updateCart(item.sifra, (inCart?.kol || 0) + 1, item.naziv, item.jm)}
                                className="w-7 h-7 rounded bg-white/[0.08] text-white/60 hover:text-white text-sm font-bold"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </>
              )}
            </>
          ) : (
            /* Step 2: Review */
            <>
              <div className="flex items-center gap-2 mb-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ background: locColor(lokacijaId) }} />
                <span className="text-white/90 font-semibold">{findLok(lokacijaId)?.naziv}</span>
                <span className="text-white/40 text-[12px]">· {cartCount} stavki</span>
              </div>

              <div className="space-y-1">
                {cartItems.map(c => (
                  <div
                    key={c.sifra}
                    className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/[0.03] border border-white/[0.06]"
                  >
                    <div>
                      <div className="text-[13px] text-white/90">{c.naziv}</div>
                      <div className="text-[11px] text-white/40">{c.sifra} · {c.jm}</div>
                    </div>
                    <span className="text-[15px] font-mono font-bold text-orange-300">{c.kol}</span>
                  </div>
                ))}
              </div>

              <div>
                <label className="text-[12px] text-white/50 font-medium mb-1 block">Napomena (opciono)</label>
                <textarea
                  value={napomena}
                  onChange={e => setNapomena(e.target.value)}
                  placeholder="Npr. hitno za sutra ujutru..."
                  rows={2}
                  className="w-full px-4 py-2 rounded-xl bg-white/[0.04] border border-white/[0.08] text-white placeholder-white/30 focus:outline-none focus:border-orange-400/50 text-[13px] resize-none"
                />
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/[0.08] flex items-center justify-between">
          {step === 2 && (
            <button
              onClick={() => setStep(1)}
              className="text-[13px] text-white/50 hover:text-white/80 transition-colors"
            >
              ← Nazad
            </button>
          )}
          <div className="ml-auto flex gap-2">
            <button
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-[13px] text-white/50 hover:text-white/80 transition-colors"
            >
              Otkaži
            </button>
            {step === 1 ? (
              <button
                onClick={() => setStep(2)}
                disabled={!lokacijaId || cartCount === 0}
                className="px-5 py-2 rounded-lg text-[13px] font-bold text-white transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                style={{ background: 'linear-gradient(135deg, #fb923c, #f97316)' }}
              >
                Dalje → ({cartCount})
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="px-5 py-2 rounded-lg text-[13px] font-bold text-white transition-all disabled:opacity-50"
                style={{ background: 'linear-gradient(135deg, #4ade80, #2dd4bf)' }}
              >
                {submitting ? 'Šaljem...' : `Pošalji trebovanje (${cartCount})`}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
