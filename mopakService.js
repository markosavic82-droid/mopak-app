// ═══════════════════════════════════════════
// MOPAK Service — Hybrid: Backend API + Supabase
// Backend (:3002) → Pantheon operations (trebovanje, slanje, stock)
// Supabase → Kanban workflow, warehouse tasks, procurement, problems
// ═══════════════════════════════════════════

import api from '../../../services/api';
import { supabase, TENANT_ID } from '../../../lib/supabase';
import { LOKACIJE, PANTHEON_WH_MAP } from '../config/mopakConfig';

export const mopakService = {

  // ═══════════════════════════════════════
  // STANJE — Pantheon via backend :3002
  // Returns: { [lokacijaUUID]: [ {sifra, naziv, kolicina, jm, minZaliha, optZaliha, status} ] }
  // ═══════════════════════════════════════

  /**
   * Fetch stock for a single location by UUID.
   * Returns array of items: [{sifra, naziv, kolicina, jm, minZaliha, ...}]
   */
  async getStanje(lokacijaId) {
    try {
      const whName = PANTHEON_WH_MAP[lokacijaId];
      if (!whName) {
        console.warn(`[mopakService] No Pantheon warehouse mapped for ${lokacijaId}`);
        return [];
      }
      // encodeURIComponent handles special chars in warehouse names
      const data = await api.getStanjeMagacina(encodeURIComponent(whName.trim()));
      return Array.isArray(data) ? data : [];
    } catch (e) {
      console.error(`[mopakService] getStanje error for ${lokacijaId}:`, e);
      return [];
    }
  },

  /**
   * Fetch stock for ALL locations in parallel.
   * Returns: { [lokacijaUUID]: [ {sifra, naziv, kolicina, jm, minZaliha, ...} ] }
   */
  async getStanjeAllLocations() {
    const locsToFetch = LOKACIJE.filter(l => PANTHEON_WH_MAP[l.id]);
    const results = {};

    const promises = locsToFetch.map(async (lok) => {
      try {
        const whName = PANTHEON_WH_MAP[lok.id];
        const data = await api.getStanjeMagacina(encodeURIComponent(whName.trim()));
        results[lok.id] = Array.isArray(data) ? data : [];
      } catch (e) {
        console.error(`[mopakService] getStanjeAllLocations error for ${lok.naziv}:`, e);
        results[lok.id] = [];
      }
    });

    await Promise.allSettled(promises);
    return results;
  },

  /**
   * Fetch items below minimum for a warehouse.
   * If no wh specified, fetches for all.
   */
  async getBelowMinimum(lokacijaId) {
    try {
      const whName = lokacijaId ? PANTHEON_WH_MAP[lokacijaId] : null;
      const encoded = whName ? encodeURIComponent(whName.trim()) : null;
      const data = await api.getIspodMinimuma(encoded);
      return Array.isArray(data) ? data : [];
    } catch (e) {
      console.error('[mopakService] getBelowMinimum error:', e);
      return [];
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
      return [];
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
      return [];
    } catch (e) {
      console.error('[mopakService] getMinStanja error:', e);
      return [];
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
      return [];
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
      try {
        const backendData = await api.getTrebovanjaLista();
        return backendData?.data || backendData || [];
      } catch {
        return [];
      }
    }
  },

  async createTrebovanje(lokacijaId, lokacijaCode, items, userId, userName, napomena) {
    try {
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

      const orderItems = items.map(item => ({
        order_id: order.id,
        ac_ident: item.ac_ident || item.sifra || item.ident,
        naziv: item.naziv || item.name,
        kategorija: item.kategorija,
        jm: item.jm,
        narucena_kol: item.kolicina || item.qty,
      }));

      const { error: itemsError } = await supabase
        .from('mopak_order_items')
        .insert(orderItems);

      if (itemsError) throw itemsError;

      try {
        await api.kreirajTrebovanje(
          lokacijaCode,
          items.map(i => ({ ident: i.ac_ident || i.sifra || i.ident, qty: i.kolicina || i.qty })),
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
      return [];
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
        ac_ident: item.ac_ident || item.sifra || item.ident,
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
  // PROIZVODNJA — Supabase (pth_pro_nalozi)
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
      if (newStatus === 'zavrsen') update.zavrsen = true;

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
  // KPI / DASHBOARD COUNTS — from live data
  // ═══════════════════════════════════════

  async getDashboardKpi() {
    try {
      const [trebRes, taskRes, problemRes] = await Promise.allSettled([
        supabase
          .from('mopak_orders')
          .select('id, status', { count: 'exact' })
          .eq('tenant_id', TENANT_ID)
          .neq('status', 'ISPORUCENO'),
        supabase
          .from('mopak_warehouse_tasks')
          .select('id, status', { count: 'exact' })
          .eq('tenant_id', TENANT_ID)
          .neq('status', 'OTPREMLJENO'),
        supabase
          .from('mopak_problems')
          .select('id', { count: 'exact' })
          .eq('tenant_id', TENANT_ID)
          .eq('status', 'otvoreno'),
      ]);

      const trebovanja = trebRes.status === 'fulfilled' ? (trebRes.value.data || []) : [];
      const tasks = taskRes.status === 'fulfilled' ? (taskRes.value.data || []) : [];

      return {
        trebovanjaCount: trebovanja.length,
        naPutuCount: trebovanja.filter(t => t.status === 'POSLATO').length,
        zadaciCount: tasks.length,
      };
    } catch (e) {
      console.error('[mopakService] getDashboardKpi error:', e);
      return { trebovanjaCount: 0, naPutuCount: 0, zadaciCount: 0 };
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
