// ═══════════════════════════════════════════
// MOPAK Service — Hybrid: Backend API + Supabase
// Backend (:3002) → Pantheon operations (trebovanje, slanje, stock)
// Supabase → Kanban workflow, warehouse tasks, procurement, problems
// ═══════════════════════════════════════════

import api from '../../../services/api';
import { supabase, TENANT_ID } from '../../../lib/supabase';
import * as mock from '../mock/mopakMockData';

export const mopakService = {

  // ═══════════════════════════════════════
  // STANJE — Pantheon via backend :3002
  // ═══════════════════════════════════════

  async getStanje(lokacijaCode) {
    try {
      if (!lokacijaCode || lokacijaCode === 'sve') {
        // Za "Sve lokacije" matricu — dohvati iz Supabase keširano stanje
        const { data, error } = await supabase
          .from('pth_stanje_zaliha')
          .select('*')
          .eq('tenant_id', TENANT_ID);
        if (error) throw error;
        return data || [];
      }
      // Za pojedinačnu lokaciju — backend API sa živim Pantheon podacima
      const data = await api.getStanjeMagacina(lokacijaCode);
      return data;
    } catch (e) {
      console.error('[mopakService] getStanje error:', e);
      return mock.MOCK_STANJE[lokacijaCode] || {};
    }
  },

  async getMagacini() {
    try {
      const data = await api.getMagacini();
      return data;
    } catch (e) {
      console.error('[mopakService] getMagacini error:', e);
      return [];
    }
  },

  // ═══════════════════════════════════════
  // ARTIKLI — Pantheon via backend :3002
  // ═══════════════════════════════════════

  async getArtikli() {
    try {
      const data = await api.getArtikli();
      return data;
    } catch (e) {
      console.error('[mopakService] getArtikli error:', e);
      return mock.MOCK_ARTIKLI || [];
    }
  },

  async searchArtikli(term) {
    try {
      const data = await api.searchArtikli(term);
      return data;
    } catch (e) {
      console.error('[mopakService] searchArtikli error:', e);
      return [];
    }
  },

  // ═══════════════════════════════════════
  // MIN STANJA — Supabase (mopak_inventory_config)
  // ═══════════════════════════════════════

  async getMinStanja() {
    try {
      const { data, error } = await supabase
        .from('mopak_inventory_config')
        .select('*')
        .eq('tenant_id', TENANT_ID);
      if (error) throw error;
      if (data && data.length > 0) return data;
      // Fallback na backend below-minimum
      return await api.getIspodMinimuma();
    } catch (e) {
      console.error('[mopakService] getMinStanja error:', e);
      return mock.MOCK_MIN_STANJA;
    }
  },

  // ═══════════════════════════════════════
  // BOM / RECEPTURE — Backend :3002 (Pantheon)
  // ═══════════════════════════════════════

  async getBom(artiklIdent) {
    try {
      const data = await api.getArtikalBOM(artiklIdent);
      return data;
    } catch (e) {
      console.error('[mopakService] getBom error:', e);
      return mock.MOCK_BOM[artiklIdent] || [];
    }
  },

  // ═══════════════════════════════════════
  // TREBOVANJA — Supabase (mopak_orders)
  // + Backend za Pantheon submit/posalji/primi
  // ═══════════════════════════════════════

  async getTrebovanja(lokacijaId = null, status = null) {
    try {
      let query = supabase
        .from('mopak_orders')
        .select('*, mopak_order_items(*)')
        .eq('tenant_id', TENANT_ID)
        .order('created_at', { ascending: false });

      if (lokacijaId && lokacijaId !== 'sve') {
        query = query.eq('lokacija_id', lokacijaId);
      }
      if (status === 'active') {
        query = query.neq('status', 'ISPORUCENO');
      } else if (status === 'done') {
        query = query.eq('status', 'ISPORUCENO');
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    } catch (e) {
      console.error('[mopakService] getTrebovanja error:', e);
      // Fallback: try backend
      try {
        const backendData = await api.getTrebovanjaLista();
        return backendData?.data || backendData || [];
      } catch {
        return mock.MOCK_TREBOVANJA;
      }
    }
  },

  async createTrebovanje(lokacijaId, lokacijaCode, items, userId, userName, napomena) {
    try {
      // 1. Kreiraj u Supabase za Kanban tracking
      const orderNumber = `TREB-${Date.now()}`;
      const { data: order, error } = await supabase
        .from('mopak_orders')
        .insert({
          tenant_id: TENANT_ID,
          order_number: orderNumber,
          lokacija_id: lokacijaId,
          lokacija_code: lokacijaCode,
          status: 'NOVO',
          tip: 'mp',
          kreirao_user_id: userId,
          kreirao_ime: userName,
          napomena: napomena,
        })
        .select()
        .single();

      if (error) throw error;

      // 2. Dodaj stavke
      const orderItems = items.map(item => ({
        order_id: order.id,
        ac_ident: item.ac_ident || item.ident,
        naziv: item.naziv || item.name,
        kategorija: item.kategorija,
        jm: item.jm,
        narucena_kol: item.kolicina || item.qty,
      }));

      const { error: itemsError } = await supabase
        .from('mopak_order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // 3. Takođe kreiraj u Pantheonu preko backend-a
      try {
        await api.kreirajTrebovanje(
          lokacijaCode,
          items.map(i => ({ ident: i.ac_ident || i.ident, qty: i.kolicina || i.qty })),
          napomena
        );
      } catch (pantheonErr) {
        console.warn('[mopakService] Pantheon trebovanje failed, Supabase OK:', pantheonErr);
      }

      return { success: true, order };
    } catch (e) {
      console.error('[mopakService] createTrebovanje error:', e);
      return { success: false, error: e.message };
    }
  },

  async updateTrebovanjeStatus(id, newStatus, userId) {
    try {
      const update = { status: newStatus, updated_at: new Date().toISOString() };

      if (newStatus === 'ODOBRENO') update.odobrio_user_id = userId;

      const { error } = await supabase
        .from('mopak_orders')
        .update(update)
        .eq('id', id);

      if (error) throw error;

      // Kad se prebaci u U_PRIPREMI, kreiraj warehouse task
      if (newStatus === 'U_PRIPREMI') {
        const { data: order } = await supabase
          .from('mopak_orders')
          .select('*, mopak_order_items(*)')
          .eq('id', id)
          .single();

        if (order) {
          await supabase.from('mopak_warehouse_tasks').insert({
            tenant_id: TENANT_ID,
            tip: 'priprema',
            source_type: 'mp',
            source_id: id,
            source_ref: order.order_number,
            destinacija_id: order.lokacija_id,
            destinacija_code: order.lokacija_code,
            status: 'NOVO',
            prioritet: order.prioritet || 'normalan',
            stavke: order.mopak_order_items || [],
          });
        }
      }

      return { success: true };
    } catch (e) {
      console.error('[mopakService] updateTrebovanjeStatus error:', e);
      return { success: false, error: e.message };
    }
  },

  // ═══════════════════════════════════════
  // NABAVKA — Supabase (mopak_procurement)
  // ═══════════════════════════════════════

  async getNabavke(status = null) {
    try {
      let query = supabase
        .from('mopak_procurement')
        .select('*, mopak_procurement_items(*)')
        .eq('tenant_id', TENANT_ID)
        .order('created_at', { ascending: false });

      if (status) query = query.eq('status', status);

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    } catch (e) {
      console.error('[mopakService] getNabavke error:', e);
      return mock.MOCK_NABAVKE;
    }
  },

  async createNabavka(dobavljac, items, userId, napomena) {
    try {
      const { data: proc, error } = await supabase
        .from('mopak_procurement')
        .insert({
          tenant_id: TENANT_ID,
          dobavljac_id: dobavljac.id,
          dobavljac_naziv: dobavljac.naziv,
          status: 'DRAFT',
          tip: 'plansko',
          napomena,
          kreirao_user_id: userId,
        })
        .select()
        .single();

      if (error) throw error;

      const procItems = items.map(item => ({
        procurement_id: proc.id,
        ac_ident: item.ac_ident || item.ident,
        naziv: item.naziv,
        jm: item.jm,
        narucena_kol: item.kolicina || item.qty,
        cena: item.cena,
      }));

      await supabase.from('mopak_procurement_items').insert(procItems);

      return { success: true, procurement: proc };
    } catch (e) {
      console.error('[mopakService] createNabavka error:', e);
      return { success: false, error: e.message };
    }
  },

  async updateNabavkaStatus(id, newStatus) {
    try {
      const { error } = await supabase
        .from('mopak_procurement')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      // Kad nabavka stigne (NA_PUTU → ISPORUCENO), kreiraj warehouse task za prijem
      if (newStatus === 'ISPORUCENO') {
        const { data: proc } = await supabase
          .from('mopak_procurement')
          .select('*, mopak_procurement_items(*)')
          .eq('id', id)
          .single();

        if (proc) {
          await supabase.from('mopak_warehouse_tasks').insert({
            tenant_id: TENANT_ID,
            tip: 'prijem',
            source_type: 'nabavka',
            source_id: id,
            source_ref: `NAB-${proc.dobavljac_naziv}`,
            status: 'NOVO',
            stavke: proc.mopak_procurement_items || [],
          });
        }
      }

      return { success: true };
    } catch (e) {
      console.error('[mopakService] updateNabavkaStatus error:', e);
      return { success: false, error: e.message };
    }
  },

  // ═══════════════════════════════════════
  // WAREHOUSE TASKS — Supabase (mopak_warehouse_tasks)
  // ═══════════════════════════════════════

  async getWarehouseTasks(status = null) {
    try {
      let query = supabase
        .from('mopak_warehouse_tasks')
        .select('*')
        .eq('tenant_id', TENANT_ID)
        .order('created_at', { ascending: false });

      if (status) query = query.eq('status', status);

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    } catch (e) {
      console.error('[mopakService] getWarehouseTasks error:', e);
      return [];
    }
  },

  async updateWarehouseTaskStatus(id, newStatus) {
    try {
      const { error } = await supabase
        .from('mopak_warehouse_tasks')
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq('id', id);

      if (error) throw error;

      // Kad task postane OTPREMLJENO, ažuriraj trebovanje na POSLATO
      if (newStatus === 'OTPREMLJENO') {
        const { data: task } = await supabase
          .from('mopak_warehouse_tasks')
          .select('source_type, source_id')
          .eq('id', id)
          .single();

        if (task?.source_type === 'mp' && task?.source_id) {
          await supabase
            .from('mopak_orders')
            .update({ status: 'POSLATO', updated_at: new Date().toISOString() })
            .eq('id', task.source_id);
        }
      }

      return { success: true };
    } catch (e) {
      console.error('[mopakService] updateWarehouseTaskStatus error:', e);
      return { success: false, error: e.message };
    }
  },

  // ═══════════════════════════════════════
  // PROIZVODNJA — Supabase (pth_pro_nalozi - postojeća tabela)
  // ═══════════════════════════════════════

  async getProizvodnjaNalozi(proizvodjaCode = null) {
    try {
      let query = supabase
        .from('pth_pro_nalozi')
        .select('*, pth_pro_nalog_stavke(*)')
        .eq('tenant_id', TENANT_ID)
        .order('created_at', { ascending: false });

      if (proizvodjaCode) {
        query = query.eq('proizvodnja', proizvodjaCode);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    } catch (e) {
      console.error('[mopakService] getProizvodnjaNalozi error:', e);
      return [];
    }
  },

  async updateProductionLineStatus(nalogId, stavkaId, newStatus) {
    try {
      const update = {};
      if (newStatus === 'zavrsen') {
        update.zavrsen = true;
      }

      const { error } = await supabase
        .from('pth_pro_nalog_stavke')
        .update(update)
        .eq('id', stavkaId);

      if (error) throw error;
      return { success: true };
    } catch (e) {
      console.error('[mopakService] updateProductionLineStatus error:', e);
      return { success: false, error: e.message };
    }
  },

  async cancelProductionOrder(nalogId, razlog, otkazao) {
    try {
      const { error } = await supabase
        .from('pth_pro_nalozi')
        .update({
          status: 'OTKAZAN',
          napomena: `Otkazao: ${otkazao}. Razlog: ${razlog}`,
          updated_at: new Date().toISOString(),
        })
        .eq('id', nalogId);

      if (error) throw error;
      return { success: true };
    } catch (e) {
      console.error('[mopakService] cancelProductionOrder error:', e);
      return { success: false, error: e.message };
    }
  },

  // ═══════════════════════════════════════
  // PROBLEMS — Supabase (mopak_problems)
  // ═══════════════════════════════════════

  async getProblems(status = null) {
    try {
      let query = supabase
        .from('mopak_problems')
        .select('*')
        .eq('tenant_id', TENANT_ID)
        .order('created_at', { ascending: false });

      if (status) query = query.eq('status', status);

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    } catch (e) {
      console.error('[mopakService] getProblems error:', e);
      return [];
    }
  },

  // ═══════════════════════════════════════
  // POPIS — Supabase (mopak_inventory_counts)
  // ═══════════════════════════════════════

  async getInventoryCounts(lokacijaId = null) {
    try {
      let query = supabase
        .from('mopak_inventory_counts')
        .select('*, mopak_inventory_count_items(*)')
        .eq('tenant_id', TENANT_ID)
        .order('created_at', { ascending: false });

      if (lokacijaId) query = query.eq('lokacija_id', lokacijaId);

      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    } catch (e) {
      console.error('[mopakService] getInventoryCounts error:', e);
      return [];
    }
  },

  // ═══════════════════════════════════════
  // REALTIME SUBSCRIPTIONS
  // ═══════════════════════════════════════

  subscribeToOrders(callback) {
    return supabase
      .channel('mopak_orders_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'mopak_orders',
      }, callback)
      .subscribe();
  },

  subscribeToWarehouseTasks(callback) {
    return supabase
      .channel('mopak_warehouse_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'mopak_warehouse_tasks',
      }, callback)
      .subscribe();
  },

  unsubscribe(subscription) {
    if (subscription) supabase.removeChannel(subscription);
  },
};
