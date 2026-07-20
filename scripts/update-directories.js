#!/usr/bin/env node
/**
 * Lädt die offiziellen, kostenlosen Bankverzeichnisse und erzeugt die
 * Lookup-Tabellen in data/<land>.json.
 *
 * Quellen (alle offiziell und kostenfrei):
 *   DE      Deutsche Bundesbank – Bankleitzahlendatei (quartalsweise)
 *   AT      Oesterreichische Nationalbank – SEPA-Zahlungsverkehrsverzeichnis
 *   CH+LI   SIX Interbank Clearing – Bank Master (täglich aktualisiert)
 *   NL      Betaalvereniging Nederland – BIC-Lijst        (benötigt: npm i xlsx)
 *   BE      Nationale Bank van België – Identificatiecodes (benötigt: npm i xlsx)
 *
 * Aufruf:  node scripts/update-directories.js [DE AT CH NL BE]
 * Ohne Argumente werden alle Quellen aktualisiert.
 * Für den Betrieb: per Cron / Cloud Scheduler wöchentlich ausführen.
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.IBAN_DATA_DIR || path.join(__dirname, '..', 'data');

const SOURCES = {
  DE: {
    // Die Datei-URL wechselt quartalsweise -> aktuelle URL von der Downloadseite lesen
    page: 'https://www.bundesbank.de/de/aufgaben/unbarer-zahlungsverkehr/serviceangebot/bankleitzahlen/download-bankleitzahlen-602592',
    linkPattern: /href="(\/resource\/blob\/[^"]*blz-aktuell-csv-data\.csv)"/,
    base: 'https://www.bundesbank.de',
    label: 'Deutsche Bundesbank – Bankleitzahlendatei',
  },
  AT: {
    file: 'https://www.oenb.at/docroot/downloads_observ/sepa-zv-vz_gesamt.csv',
    label: 'OeNB – SEPA-Zahlungsverkehrsverzeichnis',
  },
  CH: {
    page: 'https://www.six-group.com/en/products-services/banking-services/interbank-clearing/online-services/download-bank-master.html',
    linkPattern: /href="([^"]*bcbankenstamm[^"]*\.json)"/i,
    base: 'https://www.six-group.com',
    label: 'SIX Interbank Clearing – Bank Master (CH/LI)',
  },
  NL: {
    file: 'https://www.betaalvereniging.nl/wp-content/uploads/BIC-lijst-NL.xlsx',
    label: 'Betaalvereniging Nederland – BIC-lijst',
  },
  BE: {
    file: 'https://www.nbb.be/doc/be/be/protocol/current_codes.xlsx',
    label: 'Nationale Bank van België – Identificatiecodes',
  },
};

async function fetchBuffer(url) {
  const res = await fetch(url, { headers: { 'User-Agent': 'iban-service-updater/1.0' } });
  if (!res.ok) throw new Error(`HTTP ${res.status} für ${url}`);
  return Buffer.from(await res.arrayBuffer());
}

/** Ermittelt die aktuelle Datei-URL über die Downloadseite (für wechselnde URLs). */
async function resolveFileUrl(source) {
  if (source.file) return source.file;
  const html = (await fetchBuffer(source.page)).toString('utf8');
  const match = html.match(source.linkPattern);
  if (!match) throw new Error(`Kein Download-Link auf ${source.page} gefunden – linkPattern prüfen.`);
  return match[1].startsWith('http') ? match[1] : source.base + match[1];
}

/** Einfacher CSV-Parser (Semikolon, unterstützt "..."-Quoting). */
function parseCsv(text, delimiter = ';') {
  return text.split(/\r?\n/).filter(Boolean).map((line) => {
    const fields = [];
    let field = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (inQuotes) {
        if (ch === '"' && line[i + 1] === '"') { field += '"'; i++; }
        else if (ch === '"') inQuotes = false;
        else field += ch;
      } else if (ch === '"') inQuotes = true;
      else if (ch === delimiter) { fields.push(field); field = ''; }
      else field += ch;
    }
    fields.push(field);
    return fields;
  });
}

function writeDirectory(countryCode, banks, sourceLabel) {
  const out = {
    meta: {
      source: sourceLabel,
      retrievedAt: new Date().toISOString(),
      count: Object.keys(banks).length,
    },
    banks,
  };
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const file = path.join(DATA_DIR, `${countryCode.toLowerCase()}.json`);
  fs.writeFileSync(file, JSON.stringify(out));
  console.log(`✔ ${countryCode}: ${out.meta.count} Institute → ${file}`);
}

// ---------------------------------------------------------------- DE
async function updateDE() {
  const url = await resolveFileUrl(SOURCES.DE);
  const csv = (await fetchBuffer(url)).toString('latin1');
  const rows = parseCsv(csv);
  const header = rows[0].map((h) => h.toLowerCase());
  const iBlz = header.findIndex((h) => h.includes('bankleitzahl'));
  const iMerkmal = header.findIndex((h) => h.includes('merkmal'));
  const iBic = header.findIndex((h) => h === 'bic' || h.includes('bic'));
  const iName = header.findIndex((h) => h.includes('kurzbezeichnung'));

  const banks = {};
  for (const row of rows.slice(1)) {
    const blz = row[iBlz];
    // Merkmal 1 = zahlungsdienstleisterführender Datensatz (führend pro BLZ)
    if (!blz || row[iMerkmal] !== '1') continue;
    const bic = (row[iBic] || '').trim();
    if (!bic) continue;
    banks[blz] = { bic, name: (row[iName] || '').trim() };
  }
  writeDirectory('DE', banks, SOURCES.DE.label);
}

// ---------------------------------------------------------------- AT
async function updateAT() {
  const csv = (await fetchBuffer(SOURCES.AT.file)).toString('latin1');
  const rows = parseCsv(csv);
  const headerIdx = rows.findIndex((r) => r.some((c) => c.toLowerCase().includes('bankleitzahl')));
  if (headerIdx < 0) throw new Error('AT: Header mit "Bankleitzahl" nicht gefunden.');
  const header = rows[headerIdx].map((h) => h.toLowerCase());
  const iBlz = header.findIndex((h) => h.includes('bankleitzahl'));
  const iBic = header.findIndex((h) => h.includes('swift') || h.includes('bic'));
  const iName = header.findIndex((h) => h.includes('bankenname') || h.includes('name'));

  const banks = {};
  for (const row of rows.slice(headerIdx + 1)) {
    const blz = (row[iBlz] || '').trim();
    const bic = (row[iBic] || '').trim();
    if (!/^\d{5}$/.test(blz) || !bic) continue;
    banks[blz] = { bic, name: (row[iName] || '').trim() };
  }
  writeDirectory('AT', banks, SOURCES.AT.label);
}

// ---------------------------------------------------------------- CH + LI (SIX Bank Master)
async function updateCH() {
  const url = await resolveFileUrl(SOURCES.CH);
  const entries = JSON.parse((await fetchBuffer(url)).toString('utf8'));
  const list = Array.isArray(entries) ? entries : entries.entries || entries.data || [];

  const banks = {};
  for (const e of list) {
    const iid = String(e.iid ?? e.IID ?? e.bcNr ?? '').trim();
    const bic = String(e.bic ?? e.BIC ?? e.swift ?? '').trim();
    const branch = String(e.branchId ?? e.branchID ?? '0000');
    if (!iid || !bic) continue;
    if (branch !== '0000' && branch !== '') continue; // nur Hauptsitz
    // IBAN-Bankcode ist die 5-stellige, führend mit Nullen aufgefüllte IID
    const key = iid.padStart(5, '0');
    banks[key] = { bic, name: String(e.bankOrInstitutionName ?? e.name ?? '').trim() };
  }
  writeDirectory('CH', banks, SOURCES.CH.label); // deckt CH und LI ab (FILE_ALIAS in lookup.js)
}

// ---------------------------------------------------------------- NL / BE (XLSX, optionale Abhängigkeit)
async function updateXlsx(countryCode, source, mapRow) {
  let XLSX;
  try { XLSX = require('xlsx'); }
  catch { throw new Error(`${countryCode}: Paket "xlsx" fehlt – bitte "npm install xlsx" ausführen.`); }

  const buf = await fetchBuffer(source.file);
  const wb = XLSX.read(buf);
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false });

  const banks = {};
  for (const row of rows) {
    const mapped = mapRow(row);
    if (mapped) banks[mapped.code] = { bic: mapped.bic, name: mapped.name };
  }
  writeDirectory(countryCode, banks, source.label);
}

const updateNL = () =>
  updateXlsx('NL', SOURCES.NL, (row) => {
    // Spalten: Identifier (4 Buchstaben), BIC, Name
    const [code, bic, name] = row.map((c) => String(c || '').trim());
    return /^[A-Z]{4}$/.test(code) && /^[A-Z0-9]{8,11}$/.test(bic)
      ? { code, bic, name }
      : null;
  });

const updateBE = () =>
  updateXlsx('BE', SOURCES.BE, (row) => {
    // Spalten: Protokollnummer (3 Ziffern), BIC, Name
    const [code, bic, name] = row.map((c) => String(c || '').trim());
    return /^\d{3}$/.test(code) && /^[A-Z0-9]{8,11}$/.test(bic)
      ? { code, bic, name }
      : null;
  });

// ---------------------------------------------------------------- main
const UPDATERS = { DE: updateDE, AT: updateAT, CH: updateCH, NL: updateNL, BE: updateBE };

(async () => {
  const requested = process.argv.slice(2).map((c) => c.toUpperCase());
  const countries = requested.length ? requested : Object.keys(UPDATERS);

  let failures = 0;
  for (const cc of countries) {
    if (!UPDATERS[cc]) { console.error(`✖ Unbekanntes Land: ${cc}`); failures++; continue; }
    try {
      await UPDATERS[cc]();
    } catch (err) {
      failures++;
      console.error(`✖ ${cc}: ${err.message}`);
    }
  }
  process.exit(failures ? 1 : 0);
})();
