// MOPAK Configuration — Mapped to Supabase locations table

export const LOKACIJE = [
  { id: "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380004", code: "VRC", naziv: "Vračar", skr: "VR", tip: "mp" },
  { id: "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380003", code: "NBG", naziv: "NBG", skr: "NBG", tip: "mp" },
  { id: "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380001", code: "BB", naziv: "B.Brdo", skr: "BB", tip: "mp" },
  { id: "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380002", code: "PEK", naziv: "P47", skr: "P47", tip: "mp" },
  { id: "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380006", code: "KUH", naziv: "P96", skr: "P96", tip: "mp" },
  { id: "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380005", code: "FT", naziv: "Food Truck", skr: "FT", tip: "mp" },
  { id: "f942aad4-78e9-4d05-b13b-253ad94d50e4", code: "MAG", naziv: "Cent. Magacin", skr: "CM", tip: "magacin" },
  { id: "d1eebc99-9c0b-4ef8-bb6d-6bb9bd380020", code: "PRO-PEK", naziv: "Pro-Pekara", skr: "PEK", tip: "proizvodnja" },
  { id: "d1eebc99-9c0b-4ef8-bb6d-6bb9bd380021", code: "PRO-MES", naziv: "Pro-Meso", skr: "MES", tip: "proizvodnja" },
];

export const LOC_COLORS = {
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380004": "#fb923c", // VRC
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380003": "#60a5fa", // NBG
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380001": "#a78bfa", // BB
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380002": "#4ade80", // P47/PEK
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380006": "#fbbf24", // P96/KUH
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380005": "#fb7185", // FT
  "f942aad4-78e9-4d05-b13b-253ad94d50e4": "#2dd4bf",  // CM
  "d1eebc99-9c0b-4ef8-bb6d-6bb9bd380020": "#fb923c",  // PRO-PEK
  "d1eebc99-9c0b-4ef8-bb6d-6bb9bd380021": "#fb7185",  // PRO-MES
};

// Legacy short ID lookup (for components that use short IDs)
export const LOC_SHORT_MAP = {
  "mp-vr": "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380004",
  "mp-nbg": "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380003",
  "mp-bb": "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380001",
  "mp-p47": "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380002",
  "mp-p96": "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380006",
  "mp-ft": "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380005",
  "cm": "f942aad4-78e9-4d05-b13b-253ad94d50e4",
  "pro-pek": "d1eebc99-9c0b-4ef8-bb6d-6bb9bd380020",
  "pro-meso": "d1eebc99-9c0b-4ef8-bb6d-6bb9bd380021",
};

// ═══════════════════════════════════════
// PANTHEON WAREHOUSE NAME MAP
// Lokacija UUID → Pantheon magacin naziv za /api/stock/warehouse/:name
// PAŽNJA: "MP – Dravska" ima en-dash i newline u Pantheonu, trimujemo na API nivou
// ═══════════════════════════════════════
export const PANTHEON_WH_MAP = {
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380004": "MP – Dravska",  // VRC / Vračar
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380003": "MP-NBG",
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380001": "MP-PAL",        // BB / Banovo Brdo
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380002": "MP-P47",
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380006": "MP-P96",
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380005": "ROBA - Food Truck", // FT
  "f942aad4-78e9-4d05-b13b-253ad94d50e4": "Centralni magacin", // CM
  "d1eebc99-9c0b-4ef8-bb6d-6bb9bd380020": "PRO-PEKARA",
  "d1eebc99-9c0b-4ef8-bb6d-6bb9bd380021": "Pro-meso",
};

// VD Mapping for Pantheon integration
export const VD_MAP = {
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380004": { prenos: "2001", trebovanje: "0204", magacin: "Roba Dravska" },
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380006": { prenos: "2002", trebovanje: "0201", magacin: "ROBA - P96" },
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380003": { prenos: "2003", trebovanje: "0203", magacin: "ROBA - NBG" },
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380002": { prenos: "2004", trebovanje: "0200", magacin: "ROBA - P47" },
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380001": { prenos: "2005", trebovanje: "0202", magacin: "ROBA - PAL" },
  "b1eebc99-9c0b-4ef8-bb6d-6bb9bd380005": { prenos: "2006", trebovanje: "0205", magacin: "ROBA - Food Truck" },
  "d1eebc99-9c0b-4ef8-bb6d-6bb9bd380020": { prenos: "2007", trebovanje: "0206", magacin: "PRO-PEKARA" },
  "d1eebc99-9c0b-4ef8-bb6d-6bb9bd380021": { prenos: "2009", trebovanje: "0207", magacin: "Pro-meso" },
};

export const MP_LOKS = LOKACIJE.filter(l => l.tip === "mp");
export const CENTRAL_LOKS = LOKACIJE.filter(l => l.tip !== "mp");
export const ALL_STOCK_LOKS = LOKACIJE.filter(l => l.tip === "mp" || l.tip === "magacin");

export const locColor = (id) => LOC_COLORS[id] || "#60a5fa";
export const findLok = (id) => LOKACIJE.find(l => l.id === id);
export const findLokByCode = (code) => LOKACIJE.find(l => l.code === code);
export const findArt = (sifra, artikli) => (artikli || []).find(a => a.sifra === sifra || a.id === sifra);

// Helper: resolve lokacija ID (handles both UUID and legacy short IDs)
export const resolveLokId = (id) => LOC_SHORT_MAP[id] || id;

// Helper: get Pantheon warehouse name for a lokacija UUID
export const getPantheonWh = (lokId) => PANTHEON_WH_MAP[lokId] || null;

export const KATEGORIJE = [
  { id: "pekara", naziv: "Pekara", ico: "🍞" },
  { id: "meso", naziv: "Meso", ico: "🥩" },
  { id: "pice", naziv: "Piće", ico: "🥤" },
  { id: "mlecni", naziv: "Mlečni", ico: "🧈" },
  { id: "sirovine", naziv: "Sirovine", ico: "🌾" },
  { id: "ostalo", naziv: "Ostalo", ico: "📦" },
];

export const TREBOVANJE_STATUSES = {
  NOVO: { label: "Novo", color: "#60a5fa" },
  ODOBRENO: { label: "Odobreno", color: "#60a5fa" },
  U_PRIPREMI: { label: "U pripremi", color: "#fbbf24" },
  SPREMNO: { label: "Spremno", color: "#a78bfa" },
  POSLATO: { label: "Na putu", color: "#fb923c" },
  ISPORUCENO: { label: "Isporučeno", color: "#4ade80" },
};

export const PRODUCTION_STATUSES = {
  NOVI_NALOG: { label: "Novi nalog", color: "#60a5fa" },
  U_PROIZVODNJI: { label: "U proizvodnji", color: "#fbbf24" },
  ZA_SLANJE: { label: "Za slanje u CM", color: "#a78bfa" },
  ZAVRSEN: { label: "Završen", color: "#4ade80" },
  OTKAZAN: { label: "Otkazan", color: "#fb7185" },
};

export const NABAVKA_STATUSES = {
  DRAFT: { label: "Draft", color: "rgba(255,255,255,0.32)" },
  NARUCENO: { label: "Naručeno", color: "#60a5fa" },
  POTVRDENO: { label: "Potvrđeno", color: "#a78bfa" },
  NA_PUTU: { label: "Na putu", color: "#fb923c" },
  ISPORUCENO: { label: "Isporučeno", color: "#4ade80" },
};

export const ZADACI_STATUSES = {
  CEKA: { label: "Čeka", color: "#60a5fa" },
  U_TOKU: { label: "U toku", color: "#fbbf24" },
  ZAVRSENO: { label: "Završeno", color: "#4ade80" },
};

export const TASK_TYPES = {
  obrada: { label: "Obrada", icon: "📋", color: "#2dd4bf" },
  pakovanje: { label: "Pakovanje", icon: "📦", color: "#a78bfa" },
  proizvodnja: { label: "Proizvodnja", icon: "🏭", color: "#fb923c" },
  prijem: { label: "Prijem", icon: "📥", color: "#60a5fa" },
  dostava: { label: "Dostava", icon: "🚚", color: "#fb923c" },
  nabavka: { label: "Nabavka", icon: "🛒", color: "#fb7185" },
  transfer: { label: "Transfer", icon: "🔄", color: "#fbbf24" },
};

export const MAGACIN_STATUSES = {
  NOVO: { label: "Novo", color: "#60a5fa" },
  PRIPREMA: { label: "Priprema", color: "#a78bfa" },
  PAKOVANJE: { label: "Pakovanje", color: "#fbbf24" },
  SPREMNO: { label: "Spremno", color: "#2dd4bf" },
  OTPREMLJENO: { label: "Otpremljeno", color: "#4ade80" },
};

export const MAGACIN_COLUMNS = [
  { key: "NOVO", title: "Novo", color: "#60a5fa" },
  { key: "PRIPREMA", title: "Priprema", color: "#a78bfa" },
  { key: "PAKOVANJE", title: "Pakovanje", color: "#fbbf24" },
  { key: "SPREMNO", title: "Spremno", color: "#2dd4bf" },
  { key: "OTPREMLJENO", title: "Otpremljeno", color: "#4ade80" },
];

export const TASK_TYPE_META = {
  MP: { label: "MP", icon: "📋", color: "#60a5fa" },
  NABAVKA: { label: "Nabavka", icon: "🛒", color: "#f472b6" },
  PROIZVODNJA: { label: "Proizvodnja", icon: "🏭", color: "#fbbf24" },
  VP: { label: "VP", icon: "🏢", color: "#a78bfa" },
};

export const PRIORITY_COLORS = {
  hitno: "#fb7185",
  visok: "#fbbf24",
  srednji: "#60a5fa",
  normalan: "rgba(255,255,255,0.15)",
};

export function rokColor(rokStr) {
  if (!rokStr) return null;
  const parts = rokStr.split(':').map(Number);
  const rokMin = (parts[0] || 0) * 60 + (parts[1] || 0);
  const now = new Date();
  const nowMin = now.getHours() * 60 + now.getMinutes();
  if (rokMin <= nowMin) return "#fb7185";
  if (rokMin - nowMin < 60) return "#fbbf24";
  return "#4ade80";
}
