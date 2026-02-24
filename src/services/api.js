const API_BASE = import.meta.env.VITE_API_URL || 'http://192.168.1.16:3002/api';

class ApiService {
  constructor() { this.baseUrl = API_BASE; }

  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;
    const config = { headers: { 'Content-Type': 'application/json' }, ...options };
    if (config.body && typeof config.body === 'object') config.body = JSON.stringify(config.body);
    try {
      const response = await fetch(url, config);
      const data = await response.json();
      if (!response.ok) throw { status: response.status, ...data };
      return data;
    } catch (error) { console.error(`API Error [${endpoint}]:`, error); throw error; }
  }

  get(endpoint) { return this.request(endpoint); }
  post(endpoint, body) { return this.request(endpoint, { method: 'POST', body }); }
  put(endpoint, body) { return this.request(endpoint, { method: 'PUT', body }); }
  del(endpoint) { return this.request(endpoint, { method: 'DELETE' }); }

  login(username, password) { return this.post('/korisnici/login', { username, password }); }
  getTrebovanjaLista(params = {}) { const q = new URLSearchParams(params).toString(); return this.get(`/trebovanje/lista${q ? '?' + q : ''}`); }
  getTrebovanjeDetalji(key) { return this.get(`/trebovanje/detalji/${key}`); }
  kreirajTrebovanje(radnja, stavke, napomena) { return this.post('/trebovanje/submit', { radnja, stavke, napomena }); }
  posaljiTrebovanje(key, userId, izmene) { return this.post(`/trebovanje/posalji/${key}`, { userId, izmene }); }
  primiTrebovanje(key, userId) { return this.post(`/trebovanje/primi/${key}`, { userId }); }
  getArtikli() { return this.get('/trebovanje/artikli'); }
  getArtikliRadnja(radnja) { return this.get(`/trebovanje/artikli-radnja/${radnja}`); }
  getRadnje() { return this.get('/trebovanje/radnje'); }
  getNedostaje() { return this.get('/trebovanje/nedostaje'); }
  getPrenosi() { return this.get('/trebovanje/prenosi'); }
  getSlanjaLista(status) { return this.get(`/slanje/lista${status ? '?status=' + status : ''}`); }
  getSlanjeDetalji(id) { return this.get(`/slanje/detalji/${id}`); }
  getProizvodiSaSastavnicom() { return this.get('/slanje/proizvodi'); }
  getSastavnica(ident) { return this.get(`/slanje/sastavnica/${ident}`); }
  getMagacini() { return this.get('/stock/warehouses'); }
  getStanjeMagacina(wh) { return this.get(`/stock/warehouse/${wh}`); }
  getIspodMinimuma(wh) { return this.get(`/stock/below-minimum${wh ? '/' + wh : ''}`); }
  getArtikalBOM(ident) { return this.get(`/items/${ident}/bom`); }
  searchArtikli(term) { return this.get(`/items/search/${term}`); }
  getCmStanje() { return this.get("/stock/mopak/cm-stanje"); }
  getWarehouseAll(wh) { return this.get(`/stock/mopak/warehouse-all/${encodeURIComponent(wh)}`); }
}

const api = new ApiService();
export default api;
