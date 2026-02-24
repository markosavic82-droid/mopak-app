import { useState } from 'react';
import useMopakContext from '../hooks/useMopakContext';
import { TREBOVANJE_STATUSES, locColor, findLok, findArt } from '../config/mopakConfig';
import { MOCK_TREBOVANJA, MOCK_ARTIKLI } from '../mock/mopakMockData';
import OrderCard from '../components/shared/OrderCard';
import ActiveZavrsenaToggle from '../components/shared/ActiveZavrsenaToggle';

export default function TrebovanjaPage() {
  const { activeLok, showToast } = useMopakContext();
  const [tab, setTab] = useState('aktivna');

  const all =
    activeLok === 'sve'
      ? MOCK_TREBOVANJA
      : MOCK_TREBOVANJA.filter((t) => t.lok === activeLok);
  const aktivna = all.filter((t) => t.status !== 'ISPORUCENO');
  const zavrsena = all.filter((t) => t.status === 'ISPORUCENO');
  const list = tab === 'aktivna' ? aktivna : zavrsena;

  const handlePotvrdiPrijem = (id) => {
    showToast?.(`✓ Trebovanje ${id} primljeno`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <ActiveZavrsenaToggle
          activeCount={aktivna.length}
          zavrsenaCount={zavrsena.length}
          activeTab={tab}
          onTabChange={setTab}
        />
      </div>

      {list.length === 0 ? (
        <div className="text-center py-16 text-white/30">
          <div className="text-4xl mb-3">📦</div>
          <div className="text-lg font-bold">Nema trebovanja</div>
        </div>
      ) : (
        list.map((t) => (
          <OrderCard
            key={t.id}
            id={t.id}
            dotColor={locColor(t.lok)}
            subtitle={findLok(t.lok)?.naziv ?? t.lok}
            status={t.status}
            statusMap={TREBOVANJE_STATUSES}
            metaLine={`${t.stavke.length} stavki · ${t.datum}${t.nap ? ` · ${t.nap}` : ''}${t.kreirao ? ` · ${t.kreirao}` : ''}`}
            rokTime={t.rok}
            items={t.stavke.map((s) => ({
              label: findArt(s.a, MOCK_ARTIKLI)?.naziv || s.a,
              qty: s.k,
            }))}
            actions={
              t.status === 'POSLATO' ? (
                <button
                  type="button"
                  onClick={() => handlePotvrdiPrijem(t.id)}
                  className="w-full py-2 rounded-lg text-sm font-bold bg-emerald-500/90 text-white hover:bg-emerald-500 transition-colors"
                >
                  ✓ Potvrdi prijem
                </button>
              ) : null
            }
          />
        ))
      )}
    </div>
  );
}
