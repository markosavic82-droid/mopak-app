import { useState, useEffect, useCallback } from 'react';
import { useOutletContext } from 'react-router-dom';
import { findLok, locColor } from '../config/mopakConfig';
import { mopakService } from '../services/mopakService';
import NovoTrebovanjeModal from '../components/trebovanja/NovoTrebovanjeModal';

const COLUMNS = [
  { key: 'NOVO', label: 'Novo', color: '#60a5fa' },
  { key: 'ODOBRENO', label: 'Odobreno', color: '#a78bfa' },
  { key: 'U_OBRADI', label: 'U obradi', color: '#fbbf24' },
  { key: 'SPREMNO', label: 'Spremno', color: '#2dd4bf' },
  { key: 'POSLATO', label: 'Poslato', color: '#fb923c' },
  { key: 'ISPORUCENO', label: 'Isporučeno', color: '#4ade80' },
];

const NEXT_STATUS = {
  NOVO: 'ODOBRENO',
  ODOBRENO: 'U_OBRADI',
  U_OBRADI: 'SPREMNO',
  SPREMNO: 'POSLATO',
  POSLATO: 'ISPORUCENO',
};

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'sad';
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `${days}d`;
}

export default function TrebovanjaPage() {
  const { activeLok, showToast } = useOutletContext();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDone, setShowDone] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const data = await mopakService.getTrebovanja(
        activeLok === 'sve' ? null : activeLok,
        showDone ? null : 'active'
      );
      setOrders(data);
    } catch (e) {
      console.error('[TrebovanjaPage] load error:', e);
    } finally {
      setLoading(false);
    }
  }, [activeLok, showDone]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  // Realtime subscription
  useEffect(() => {
    const sub = mopakService.subscribeToOrders?.(() => loadOrders());
    return () => { if (sub) mopakService.unsubscribe?.(sub); };
  }, [loadOrders]);

  const handleAdvanceStatus = async (order) => {
    const next = NEXT_STATUS[order.status];
    if (!next) return;
    const result = await mopakService.updateTrebovanjeStatus(order.id, next);
    if (result.success) {
      showToast?.(`${order.order_number} → ${next}`);
      setSelectedOrder(null);
      loadOrders();
    } else {
      showToast?.(`Greška: ${result.error}`);
    }
  };

  const handleCreated = (order) => {
    showToast?.(`Trebovanje ${order?.order_number || ''} kreirano`);
    loadOrders();
  };

  const grouped = {};
  COLUMNS.forEach(c => { grouped[c.key] = []; });
  orders.forEach(o => {
    const status = o.status === 'U_PRIPREMI' ? 'U_OBRADI' : o.status;
    if (grouped[status]) grouped[status].push(o);
  });

  return (
    <div className="space-y-4 min-h-[calc(100vh-120px)]">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h2 className="text-white/90 text-lg font-bold">Trebovanja</h2>
          <button
            onClick={() => setShowDone(d => !d)}
            className={`text-[12px] px-3 py-1 rounded-lg border transition-colors ${
              showDone
                ? 'bg-green-500/20 text-green-300 border-green-500/30'
                : 'bg-white/[0.04] text-white/50 border-white/[0.08]'
            }`}
          >
            {showDone ? 'Sve' : 'Aktivna'}
          </button>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="text-[12px] px-4 py-1.5 rounded-lg font-bold text-white transition-all hover:opacity-90"
          style={{ background: 'linear-gradient(135deg, #fb923c, #f97316)' }}
        >
          + Novo trebovanje
        </button>
      </div>

      {loading ? (
        <div className="text-center text-white/30 py-20 text-sm">Učitavam...</div>
      ) : (
        /* Kanban Board */
        <div className="flex gap-3 overflow-x-auto pb-4" style={{ minHeight: 'calc(100vh - 180px)' }}>
          {COLUMNS.map(col => {
            const colOrders = grouped[col.key] || [];
            return (
              <div key={col.key} className="flex-shrink-0 w-[260px]">
                {/* Column Header */}
                <div className="flex items-center gap-2 mb-3 px-1">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: col.color }} />
                  <span className="text-[13px] font-semibold text-white/80">{col.label}</span>
                  <span className="text-[11px] font-mono text-white/30 ml-auto">{colOrders.length}</span>
                </div>

                {/* Cards */}
                <div className="space-y-2">
                  {colOrders.length === 0 ? (
                    <div className="text-center py-8 text-white/20 text-[12px]">Nema</div>
                  ) : (
                    colOrders.map(order => {
                      const lok = findLok(order.lokacija_id);
                      const itemCount = order.mopak_order_items?.length || 0;
                      const isPriority = order.prioritet && order.prioritet !== 'normalan';
                      return (
                        <div
                          key={order.id}
                          onClick={() => setSelectedOrder(order)}
                          className="rounded-lg border border-white/[0.08] cursor-pointer hover:border-white/[0.15] transition-all"
                          style={{
                            background: 'rgba(255,255,255,0.04)',
                            borderLeft: `4px solid ${col.color}`,
                          }}
                        >
                          <div className="p-3 space-y-2">
                            {/* Order number + priority */}
                            <div className="flex items-center justify-between">
                              <span className="text-[13px] font-bold text-white/90">
                                {order.order_number || `#${order.id?.slice(0, 6)}`}
                              </span>
                              {isPriority && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-500/20 text-red-300 font-medium">
                                  {order.prioritet}
                                </span>
                              )}
                            </div>

                            {/* Location */}
                            <div className="flex items-center gap-1.5">
                              <div
                                className="w-[6px] h-[6px] rounded-full"
                                style={{ background: lok ? locColor(lok.id) : '#666' }}
                              />
                              <span className="text-[12px] text-white/60">
                                {lok?.naziv || order.lokacija_code || '—'}
                              </span>
                            </div>

                            {/* Meta */}
                            <div className="flex items-center justify-between text-[11px] text-white/30">
                              <span>{itemCount} stavki</span>
                              <span>{timeAgo(order.created_at)}</span>
                            </div>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Detail Side Panel */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-[100] flex justify-end"
          onClick={() => setSelectedOrder(null)}
        >
          <div className="absolute inset-0 bg-black/50" />
          <div
            className="relative w-full max-w-md h-full overflow-y-auto border-l border-white/[0.08]"
            style={{ background: '#12141c' }}
            onClick={e => e.stopPropagation()}
          >
            <div className="p-6 space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between">
                <h3 className="text-white text-lg font-bold">
                  {selectedOrder.order_number || `#${selectedOrder.id?.slice(0, 6)}`}
                </h3>
                <button
                  onClick={() => setSelectedOrder(null)}
                  className="text-white/40 hover:text-white/80 text-xl"
                >
                  ✕
                </button>
              </div>

              {/* Info */}
              <div className="space-y-2 text-[13px]">
                <div className="flex justify-between">
                  <span className="text-white/40">Lokacija</span>
                  <span className="text-white/90">
                    {findLok(selectedOrder.lokacija_id)?.naziv || selectedOrder.lokacija_code}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">Status</span>
                  <span className="text-white/90">{selectedOrder.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">Kreirao</span>
                  <span className="text-white/90">{selectedOrder.kreirao_ime || '—'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">Datum</span>
                  <span className="text-white/90">
                    {selectedOrder.created_at ? new Date(selectedOrder.created_at).toLocaleString('sr-RS') : '—'}
                  </span>
                </div>
                {selectedOrder.napomena && (
                  <div className="flex justify-between">
                    <span className="text-white/40">Napomena</span>
                    <span className="text-white/90 text-right max-w-[200px]">{selectedOrder.napomena}</span>
                  </div>
                )}
              </div>

              {/* Items */}
              <div>
                <h4 className="text-white/60 text-[12px] font-semibold mb-2 uppercase tracking-wider">
                  Stavke ({selectedOrder.mopak_order_items?.length || 0})
                </h4>
                <div className="space-y-1">
                  {(selectedOrder.mopak_order_items || []).map((item, idx) => (
                    <div
                      key={item.id || idx}
                      className="flex items-center justify-between py-2 px-3 rounded-lg bg-white/[0.03] border border-white/[0.06]"
                    >
                      <div>
                        <div className="text-[13px] text-white/90">{item.naziv || item.ac_ident}</div>
                        <div className="text-[11px] text-white/40">{item.ac_ident} · {item.jm}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[13px] font-mono font-bold text-white/90">{item.narucena_kol}</div>
                        {item.primljena_kol != null && item.primljena_kol !== item.narucena_kol && (
                          <div className="text-[11px] text-yellow-400">
                            Primljeno: {item.primljena_kol}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {(!selectedOrder.mopak_order_items || selectedOrder.mopak_order_items.length === 0) && (
                    <div className="text-center text-white/20 text-[12px] py-4">Nema stavki</div>
                  )}
                </div>
              </div>

              {/* Action Button */}
              {NEXT_STATUS[selectedOrder.status] && (
                <button
                  onClick={() => handleAdvanceStatus(selectedOrder)}
                  className="w-full py-3 rounded-xl text-[14px] font-bold text-white transition-all hover:opacity-90"
                  style={{
                    background: `linear-gradient(135deg, ${
                      COLUMNS.find(c => c.key === NEXT_STATUS[selectedOrder.status])?.color || '#60a5fa'
                    }, ${
                      COLUMNS.find(c => c.key === selectedOrder.status)?.color || '#60a5fa'
                    })`,
                  }}
                >
                  → {NEXT_STATUS[selectedOrder.status]}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Novo Trebovanje Modal */}
      <NovoTrebovanjeModal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}
