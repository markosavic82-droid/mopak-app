// ═══════════════════════════════════════════
// MOPAK Mock Data — Full dataset
// When backend is ready, pages import from
// services/mopakService.js instead
// ═══════════════════════════════════════════

import { findLok, findArt } from '../config/mopakConfig';

export const MOCK_ARTIKLI = [
  { id: "a01", naziv: "Brioche zemička L", kat: "pekara", jm: "kom", proizvodi: "pro-pek" },
  { id: "a02", naziv: "Kifla sir zamrz.", kat: "pekara", jm: "kom", proizvodi: "pro-pek" },
  { id: "a03", naziv: "Hleb beli 500g", kat: "pekara", jm: "kom", proizvodi: "pro-pek" },
  { id: "a04", naziv: "Kroasan čoko", kat: "pekara", jm: "kom", proizvodi: "pro-pek" },
  { id: "a05", naziv: "Pecivo sir", kat: "pekara", jm: "kom", proizvodi: "pro-pek" },
  { id: "a06", naziv: "Pljeskavica 150g", kat: "meso", jm: "kom", proizvodi: "pro-meso" },
  { id: "a07", naziv: "Ćevapi 10kom", kat: "meso", jm: "por", proizvodi: "pro-meso" },
  { id: "a08", naziv: "Piletina filé", kat: "meso", jm: "kg", proizvodi: "pro-meso" },
  { id: "a09", naziv: "Coca-Cola 0.33", kat: "pice", jm: "kom", proizvodi: null },
  { id: "a10", naziv: "Fanta 0.33", kat: "pice", jm: "kom", proizvodi: null },
  { id: "a11", naziv: "Rosa voda 0.5", kat: "pice", jm: "kom", proizvodi: null },
  { id: "a12", naziv: "Pepsi 0.33", kat: "pice", jm: "kom", proizvodi: null },
  { id: "a13", naziv: "Brašno tip 500", kat: "sirovine", jm: "kg", proizvodi: null },
  { id: "a14", naziv: "Šećer beli", kat: "sirovine", jm: "kg", proizvodi: null },
  { id: "a15", naziv: "Maslac 82%", kat: "mlecni", jm: "kg", proizvodi: null },
  { id: "a16", naziv: "Pavlaka 20%", kat: "mlecni", jm: "L", proizvodi: null },
  { id: "a17", naziv: "Kečap 5kg", kat: "ostalo", jm: "kom", proizvodi: null },
  { id: "a18", naziv: "Senf 5kg", kat: "ostalo", jm: "kom", proizvodi: null },
];

export const MOCK_STANJE = {
  "mp-vr":    { a01:15, a02:0, a03:8, a04:5, a05:12, a06:20, a07:8, a08:3, a09:24, a10:12, a11:36, a12:18, a17:2, a18:1 },
  "mp-nbg":   { a01:8, a02:0, a03:5, a04:2, a05:6, a06:10, a07:4, a08:2, a09:12, a10:6, a11:24, a12:6, a17:1, a18:1 },
  "mp-bb":    { a01:20, a02:0, a03:10, a04:8, a05:15, a06:25, a07:10, a08:4, a09:30, a10:18, a11:48, a12:24, a17:3, a18:2 },
  "mp-p47":   { a01:5, a02:0, a03:3, a04:1, a05:4, a06:8, a07:3, a08:1, a09:6, a10:6, a11:12, a12:6, a17:1, a18:0 },
  "mp-p96":   { a01:12, a02:0, a03:6, a04:4, a05:8, a06:15, a07:6, a08:2, a09:18, a10:12, a11:24, a12:12, a17:2, a18:1 },
  "mp-dr":    { a01:10, a02:0, a03:7, a04:3, a05:10, a06:18, a07:7, a08:3, a09:20, a10:10, a11:30, a12:12, a17:2, a18:1 },
  "cm":       { a01:120, a02:200, a03:80, a04:40, a05:60, a06:150, a07:50, a08:20, a09:240, a10:120, a11:480, a12:120, a13:200, a14:50, a15:20, a16:30, a17:20, a18:15 },
  "pro-pek":  { a01:0, a02:0, a03:0, a04:0, a05:0, a13:150, a14:30, a15:15 },
  "pro-meso": { a06:0, a07:0, a08:0 },
};

export const MOCK_MIN_STANJA = {
  "mp-vr":  { a01:20, a03:10, a06:25, a09:24, a11:36 },
  "mp-nbg": { a01:15, a03:8, a06:20, a09:18, a11:24 },
  "mp-bb":  { a01:25, a03:12, a06:30, a09:30, a11:48 },
  "mp-p47": { a01:10, a03:5, a06:15, a09:12, a11:18 },
  "mp-p96": { a01:15, a03:8, a06:20, a09:18, a11:24 },
  "mp-dr":  { a01:15, a03:8, a06:20, a09:18, a11:30 },
  "cm":     { a01:150, a02:300, a03:100, a06:200, a09:300, a11:500, a13:100, a15:10 },
};

export const MOCK_TREBOVANJA = [
  { id:"T-001", lok:"mp-vr", status:"NOVO", stavke:[{a:"a01",k:30},{a:"a06",k:20}], datum:"23.02 06:30", rok:"08:00", nap:"Hitno za jutro", kreirao:"Ana" },
  { id:"T-002", lok:"mp-nbg", status:"ODOBRENO", stavke:[{a:"a01",k:25},{a:"a03",k:15},{a:"a09",k:24}], datum:"23.02 06:45", rok:"09:00", kreirao:"Mila" },
  { id:"T-003", lok:"mp-p47", status:"U_PRIPREMI", stavke:[{a:"a01",k:20},{a:"a06",k:15},{a:"a09",k:12}], datum:"23.02 05:15", rok:"07:00", nap:"Auto", kreirao:"Sistem" },
  { id:"T-004", lok:"mp-dr", status:"SPREMNO", stavke:[{a:"a03",k:10},{a:"a06",k:20},{a:"a11",k:24}], datum:"23.02 04:30", rok:"07:30", kreirao:"Dejan" },
  { id:"T-005", lok:"mp-bb", status:"POSLATO", stavke:[{a:"a01",k:30},{a:"a04",k:10},{a:"a09",k:36}], datum:"22.02 14:00", rok:null, nap:"Vozač Dejan", kreirao:"Ana" },
  { id:"T-006", lok:"mp-vr", status:"ISPORUCENO", stavke:[{a:"a06",k:25},{a:"a07",k:10}], datum:"22.02 07:30", rok:null, kreirao:"Ana" },
  { id:"T-007", lok:"mp-p96", status:"NOVO", stavke:[{a:"a01",k:15},{a:"a12",k:12}], datum:"23.02 07:00", rok:"09:30", kreirao:"Marko" },
  { id:"T-008", lok:"mp-nbg", status:"ISPORUCENO", stavke:[{a:"a01",k:20},{a:"a03",k:10}], datum:"22.02 06:00", rok:null, kreirao:"Mila" },
  { id:"T-009", lok:"mp-p47", status:"POSLATO", stavke:[{a:"a06",k:15},{a:"a09",k:18}], datum:"22.02 15:00", rok:null, nap:"Vozač Mirko", kreirao:"Sistem" },
];

export const MOCK_NABAVKE = [
  { id:"N-001", dobavljac:"d02", status:"NARUCENO", stavke:[{a:"a09",k:240},{a:"a10",k:120},{a:"a11",k:480},{a:"a12",k:120}], datum:"23.02 07:00", ocekivano:"23.02 14:00", nap:"Redovna isporuka", kreirao:"Marko" },
  { id:"N-002", dobavljac:"d04", status:"POTVRDENO", stavke:[{a:"a13",k:200},{a:"a14",k:50}], datum:"22.02 16:00", ocekivano:"24.02 09:00", kreirao:"Ana" },
  { id:"N-003", dobavljac:"d03", status:"NA_PUTU", stavke:[{a:"a15",k:20},{a:"a16",k:30}], datum:"22.02 10:00", ocekivano:"23.02 11:00", nap:"Vozač Miloš", kreirao:"Ana" },
  { id:"N-004", dobavljac:"d05", status:"ISPORUCENO", stavke:[{a:"a17",k:20},{a:"a18",k:15}], datum:"21.02 14:00", ocekivano:"22.02 09:00", kreirao:"Marko" },
  { id:"N-005", dobavljac:"d02", status:"DRAFT", stavke:[{a:"a09",k:120},{a:"a11",k:240}], datum:"23.02 08:15", kreirao:"Sistem" },
];

export const MOCK_DOBAVLJACI = [
  { id:"d01", naziv:"Pekarica Plus", skr:"PEK+", tip:"pekara", color:"#fbbf24" },
  { id:"d02", naziv:"Coca-Cola HBC", skr:"CCHBC", tip:"pice", color:"#fb7185" },
  { id:"d03", naziv:"Mlekara Šabac", skr:"MLK", tip:"mlecni", color:"#60a5fa" },
  { id:"d04", naziv:"Delta Foods", skr:"DLT", tip:"sirovine", color:"#a78bfa" },
  { id:"d05", naziv:"Frikom", skr:"FRK", tip:"ostalo", color:"#22d3ee" },
];

export const MOCK_BOM = {
  a01: [{ s:"a13", k:0.15, jm:"kg" },{ s:"a14", k:0.02, jm:"kg" },{ s:"a15", k:0.03, jm:"kg" }],
  a02: [{ s:"a13", k:0.12, jm:"kg" },{ s:"a15", k:0.04, jm:"kg" }],
  a03: [{ s:"a13", k:0.35, jm:"kg" },{ s:"a14", k:0.01, jm:"kg" }],
  a04: [{ s:"a13", k:0.10, jm:"kg" },{ s:"a15", k:0.05, jm:"kg" },{ s:"a14", k:0.03, jm:"kg" }],
  a05: [{ s:"a13", k:0.12, jm:"kg" },{ s:"a15", k:0.02, jm:"kg" }],
  a06: [], a07: [], a08: [],
};

export function generateZadaci(stanje) {
  const z = [];
  let n = 1;
  const zId = () => `Z-${String(n++).padStart(3, '0')}`;
  const aktT = MOCK_TREBOVANJA.filter((t) => t.status !== 'ISPORUCENO');

  aktT.forEach((t) => {
    const l = findLok(t.lok);
    let s = 'CEKA', tip = 'obrada';
    if (t.status === 'U_PRIPREMI') { s = 'U_TOKU'; tip = 'pakovanje'; }
    if (t.status === 'SPREMNO') { s = 'ZAVRSENO'; tip = 'pakovanje'; }
    if (t.status === 'POSLATO') { s = 'ZAVRSENO'; tip = 'dostava'; }
    z.push({
      id: zId(), tip, vlasnik: 'cm', lok: t.lok,
      opis: t.status === 'NOVO' ? `Obradi ${t.id} → ${l?.skr}` :
            t.status === 'ODOBRENO' ? `Pripremi ${t.id} → ${l?.skr}` :
            t.status === 'U_PRIPREMI' ? `Pakovanje ${t.id} → ${l?.skr}` :
            t.status === 'SPREMNO' ? `Otpremi ${t.id} → ${l?.skr}` :
            `Dostavljeno ${t.id} → ${l?.skr}`,
      status: s,
      pri: t.status === 'NOVO' ? 'visok' : t.status === 'ODOBRENO' ? 'srednji' : 'normalan',
      rok: t.datum.split(' ')[1] || '08:00',
      stavke: t.stavke.length,
      trebovanjeId: t.id,
    });
  });

  const pot = {};
  aktT.forEach((t) => { t.stavke.forEach((s) => { pot[s.a] = (pot[s.a] || 0) + s.k; }); });

  MOCK_ARTIKLI.filter((a) => a.proizvodi).forEach((a) => {
    const cm = stanje.cm?.[a.id] || 0;
    const nd = pot[a.id] || 0;
    const def = nd - cm;
    if (def > 0) {
      z.push({
        id: zId(), tip: 'proizvodnja', vlasnik: a.proizvodi, lok: a.proizvodi,
        opis: `Proizvesti ${a.naziv} ×${def}`, status: 'CEKA',
        pri: def > cm ? 'hitno' : 'visok', rok: '08:00',
        artId: a.id, kolicina: def, cmStanje: cm, potreba: nd,
      });
    }
    const cmM = MOCK_MIN_STANJA.cm?.[a.id];
    if (cmM && cm < cmM && def <= 0) {
      const d = cmM - cm;
      z.push({
        id: zId(), tip: 'proizvodnja', vlasnik: a.proizvodi, lok: a.proizvodi,
        opis: `Dopuna CM: ${a.naziv} ×${d}`, status: 'CEKA',
        pri: cm < cmM * 0.5 ? 'visok' : 'srednji', rok: '12:00',
        artId: a.id, kolicina: d, cmStanje: cm, potreba: cmM,
      });
    }
  });

  MOCK_ARTIKLI.filter((a) => !a.proizvodi).forEach((a) => {
    const cm = stanje.cm?.[a.id] || 0;
    const cmM = MOCK_MIN_STANJA.cm?.[a.id];
    const nd = pot[a.id] || 0;
    const af = cm - nd;
    if (cmM && af < cmM) {
      const nr = cmM - af;
      z.push({
        id: zId(), tip: 'nabavka', vlasnik: 'cm', lok: 'cm',
        opis: `Naruči: ${a.naziv} ×${nr}`, status: af < 0 ? 'U_TOKU' : 'CEKA',
        pri: af < 0 ? 'hitno' : af < cmM * 0.5 ? 'visok' : 'srednji',
        rok: '10:00', artId: a.id, kolicina: nr, cmStanje: cm,
      });
    }
  });

  return z;
}

export function generateProizvodnjaNalozi(stanje) {
  const nalozi = [];
  let n = 1;
  const pId = () => `P-${String(n++).padStart(3, '0')}`;
  const aktT = MOCK_TREBOVANJA.filter((t) => !['ISPORUCENO', 'POSLATO'].includes(t.status));

  const demandPerArt = {};
  aktT.forEach((t) => {
    t.stavke.forEach((s) => {
      const a = findArt(s.a, MOCK_ARTIKLI);
      if (!a || !a.proizvodi) return;
      if (!demandPerArt[s.a]) demandPerArt[s.a] = [];
      demandPerArt[s.a].push({
        trebId: t.id, lokId: t.lok, kolicina: s.k,
        rok: t.rok, kreirao: t.kreirao, datum: t.datum, status: 'CEKA',
      });
    });
  });

  MOCK_ARTIKLI.filter((a) => a.proizvodi).forEach((a) => {
    const cmQty = stanje.cm?.[a.id] || 0;
    const cmMin = MOCK_MIN_STANJA.cm?.[a.id];
    const trebLines = demandPerArt[a.id] || [];
    const trebTotal = trebLines.reduce((s, l) => s + l.kolicina, 0);
    const deficit = trebTotal - cmQty;

    let lines = [], totalKol = 0, tip = 'auto_treb';
    if (deficit > 0) {
      lines = trebLines.map((l) => ({ ...l }));
      totalKol = trebTotal;
      tip = 'auto_treb';
    } else if (cmMin && cmQty < cmMin) {
      totalKol = cmMin - cmQty;
      tip = 'auto_min';
      lines = [{ trebId: 'MIN', lokId: 'cm', kolicina: totalKol, rok: '12:00', kreirao: 'Sistem', datum: '23.02', status: 'CEKA' }];
    }
    if (totalKol <= 0 && lines.length === 0) return;

    const roks = lines.map((l) => l.rok).filter(Boolean);
    const najranijiRok = roks.sort()[0] || null;
    let pri = 'srednji';
    if (najranijiRok) {
      const [h, m] = najranijiRok.split(':').map(Number);
      const rm = h * 60 + (m || 0);
      const now = new Date();
      const nm = now.getHours() * 60 + now.getMinutes();
      if (rm <= nm) pri = 'hitno';
      else if (rm - nm < 60) pri = 'visok';
    }
    if (deficit > cmQty) pri = 'hitno';

    const bom = (MOCK_BOM[a.id] || []).map((b) => {
      const sir = findArt(b.s, MOCK_ARTIKLI);
      const pot = b.k * totalKol;
      const uPr = stanje[a.proizvodi]?.[b.s] || 0;
      return { ...b, naziv: sir?.naziv || b.s, potrebno: Math.round(pot * 100) / 100, naStanju: uPr, dovoljno: uPr >= pot };
    });

    let status = 'NOVI_NALOG';
    if (a.id === 'a01' && trebLines.length > 2) {
      status = 'U_PROIZVODNJI';
      lines = lines.map((l, i) => (i === 0 ? { ...l, status: 'U_TOKU' } : l));
    }
    if (a.id === 'a03') {
      status = 'ZA_SLANJE';
      lines = lines.map((l) => ({ ...l, status: 'ZAVRSENO' }));
    }

    nalozi.push({
      id: pId(), artId: a.id, naziv: a.naziv, jm: a.jm, proizvodi: a.proizvodi,
      ukupno: totalKol, cmStanje: cmQty, cmMin: cmMin || null,
      status, tip, pri, rok: najranijiRok, bom, lines,
      otkazao: null, razlogOtkaza: null,
    });
  });

  nalozi.push({
    id: pId(), artId: 'a05', naziv: 'Pecivo sir', jm: 'kom', proizvodi: 'pro-pek',
    ukupno: 60, cmStanje: 60, cmMin: null, status: 'ZAVRSEN', tip: 'auto_min',
    pri: 'normalan', rok: null, bom: [],
    lines: [{ trebId: 'MIN', lokId: 'cm', kolicina: 60, rok: null, kreirao: 'Sistem', datum: '23.02 05:00', status: 'ZAVRSENO' }],
    otkazao: null, razlogOtkaza: null,
  });
  nalozi.push({
    id: pId(), artId: 'a04', naziv: 'Kroasan čoko', jm: 'kom', proizvodi: 'pro-pek',
    ukupno: 40, cmStanje: 40, cmMin: null, status: 'OTKAZAN', tip: 'auto_treb',
    pri: 'normalan', rok: null, bom: [], lines: [],
    otkazao: 'Marko', razlogOtkaza: 'Dobavljač isporučio gotove kroasane',
  });

  return nalozi;
}

export function generateMagacinTasks(stanje) {
  const tasks = [];
  let n = 1;
  const mId = () => `M-${String(n++).padStart(3, '0')}`;

  MOCK_TREBOVANJA.forEach((t) => {
    const lok = findLok(t.lok);
    const items = t.stavke.map((s) => ({
      artId: s.a,
      naziv: findArt(s.a, MOCK_ARTIKLI)?.naziv || s.a,
      kolicina: s.k,
      jm: findArt(s.a, MOCK_ARTIKLI)?.jm || 'kom',
    }));

    let magStatus = 'NOVO';
    if (t.status === 'U_PRIPREMI') magStatus = 'PRIPREMA';
    else if (t.status === 'SPREMNO') magStatus = 'SPREMNO';
    else if (t.status === 'POSLATO') magStatus = 'OTPREMLJENO';
    else if (t.status === 'ISPORUCENO') magStatus = 'OTPREMLJENO';

    if (t.status === 'ISPORUCENO') return;

    let pri = 'normalan';
    if (t.rok) {
      const [h] = t.rok.split(':').map(Number);
      const now = new Date().getHours();
      if (h <= now) pri = 'hitno';
      else if (h - now <= 2) pri = 'visok';
      else pri = 'srednji';
    }

    tasks.push({
      id: mId(),
      tip: 'MP',
      trebovanjeId: t.id,
      lokacija: t.lok,
      lokNaziv: lok?.naziv,
      lokSkr: lok?.skr,
      status: magStatus,
      items,
      ukupnoStavki: t.stavke.length,
      pri,
      rok: t.rok || null,
      datum: t.datum,
      kreirao: t.kreirao,
      napomena: t.nap || null,
      vozac: t.status === 'POSLATO' ? 'Dejan' : null,
    });
  });

  const pripremTask = tasks.find((t) => t.status === 'PRIPREMA');
  if (pripremTask) {
    pripremTask.status = 'PAKOVANJE';
  }

  const naPutu = MOCK_NABAVKE.find((n) => n.status === 'NA_PUTU');
  if (naPutu) {
    const dob = MOCK_DOBAVLJACI.find((d) => d.id === naPutu.dobavljac);
    tasks.push({
      id: mId(),
      tip: 'NABAVKA',
      nabavkaId: naPutu.id,
      lokacija: 'cm',
      lokNaziv: dob?.naziv || 'Dobavljač',
      lokSkr: dob?.skr || 'DOB',
      status: 'NOVO',
      items: naPutu.stavke.map((s) => ({
        artId: s.a,
        naziv: findArt(s.a, MOCK_ARTIKLI)?.naziv || s.a,
        kolicina: s.k,
        jm: findArt(s.a, MOCK_ARTIKLI)?.jm || 'kom',
      })),
      ukupnoStavki: naPutu.stavke.length,
      pri: 'visok',
      rok: naPutu.ocekivano?.split(' ')[1] || '11:00',
      datum: naPutu.datum,
      kreirao: naPutu.kreirao,
      napomena: naPutu.nap || null,
      vozac: null,
    });
  }

  tasks.push({
    id: mId(),
    tip: 'PROIZVODNJA',
    lokacija: 'pro-pek',
    lokNaziv: 'Pro-Pekara',
    lokSkr: 'PEK',
    status: 'NOVO',
    items: [
      { artId: 'a03', naziv: 'Hleb beli 500g', kolicina: 80, jm: 'kom' },
    ],
    ukupnoStavki: 1,
    pri: 'srednji',
    rok: '09:00',
    datum: '23.02 08:30',
    kreirao: 'Sistem',
    napomena: 'Iz naloga P-003',
    vozac: null,
  });

  return tasks;
}
