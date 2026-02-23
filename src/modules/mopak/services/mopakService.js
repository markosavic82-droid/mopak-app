// ═══════════════════════════════════════════
// MOPAK Service — Supabase API Contract
// Currently returns mock data.
// Colleague: replace with actual Supabase queries.
// ═══════════════════════════════════════════

import * as mock from '../mock/mopakMockData';

export const mopakService = {
  async getStanje(lokacijaId) {
    // TODO: supabase.from('mopak_stanje').select('*').eq('lokacija_id', lokacijaId)
    return mock.MOCK_STANJE[lokacijaId] || {};
  },

  async getTrebovanja(lokacijaId = null) {
    // TODO: supabase.from('mopak_orders').select('*, mopak_order_items(*)')
    let data = mock.MOCK_TREBOVANJA;
    if (lokacijaId) data = data.filter(t => t.lok === lokacijaId);
    return data;
  },

  async getProizvodnjaNalozi(proizvodjaId = null) {
    // TODO: supabase.from('mopak_production_orders').select('*, items(*), materials(*)')
    return [];
  },

  async getNabavke(status = null) {
    // TODO: supabase.from('mopak_procurement').select('*, items(*)')
    let data = mock.MOCK_NABAVKE;
    if (status) data = data.filter(n => n.status === status);
    return data;
  },

  async getZadaci(lokacijaId = null) {
    // TODO: supabase.from('mopak_warehouse_tasks').select('*')
    return [];
  },

  async getMinStanja() {
    // TODO: supabase.from('mopak_inventory_config').select('*')
    return mock.MOCK_MIN_STANJA;
  },

  async getBom(artiklId) {
    // TODO: supabase.from('mopak_bom').select('*').eq('artikal_id', artiklId)
    return mock.MOCK_BOM[artiklId] || [];
  },

  async updateTrebovanjeStatus(id, newStatus) {
    // TODO: supabase.from('mopak_orders').update({ status: newStatus }).eq('id', id)
    console.log(`[MOCK] Trebovanje ${id} → ${newStatus}`);
    return { success: true };
  },

  async updateProductionLineStatus(nalogId, lineIndex, newStatus) {
    // TODO: supabase.from('mopak_production_items').update(...)
    console.log(`[MOCK] Production ${nalogId} line ${lineIndex} → ${newStatus}`);
    return { success: true };
  },

  async cancelProductionOrder(nalogId, razlog, otkazao) {
    // TODO: supabase.from('mopak_production_orders').update({ status: 'OTKAZAN', ... })
    console.log(`[MOCK] Cancel ${nalogId}: ${razlog} by ${otkazao}`);
    return { success: true };
  },
};
