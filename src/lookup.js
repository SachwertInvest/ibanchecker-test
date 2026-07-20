/**
 * BIC-Lookup aus lokalen Bankverzeichnis-Tabellen (data/<land>.json).
 * Die Tabellen werden durch scripts/update-directories.js aus den
 * offiziellen, kostenlosen Quellen der Nationalbanken erzeugt.
 */

const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.IBAN_DATA_DIR || path.join(__dirname, '..', 'data');

// Länder, deren Verzeichnis in einer anderen Datei liegt (LI ist im SIX-Stamm der CH enthalten)
const FILE_ALIAS = { LI: 'CH' };

const cache = new Map();

function loadDirectory(countryCode) {
  const fileCode = FILE_ALIAS[countryCode] || countryCode;
  if (cache.has(fileCode)) return cache.get(fileCode);

  const file = path.join(DATA_DIR, `${fileCode.toLowerCase()}.json`);
  let directory = null;
  if (fs.existsSync(file)) {
    directory = JSON.parse(fs.readFileSync(file, 'utf8'));
  }
  cache.set(fileCode, directory);
  return directory;
}

/** Leert den Cache (z. B. nach einem Verzeichnis-Update ohne Neustart). */
function clearCache() {
  cache.clear();
}

/**
 * Sucht BIC + Bankname zum nationalen Bankcode.
 * @returns {{found: boolean, bic?: string, bankName?: string,
 *            directoryDate?: string, source?: string, reason?: string}}
 */
function lookupBic(countryCode, bankCode) {
  const directory = loadDirectory(countryCode);
  if (!directory) {
    return { found: false, reason: 'NO_DIRECTORY_FOR_COUNTRY' };
  }
  const entry = directory.banks[bankCode];
  if (!entry) {
    return { found: false, reason: 'BANK_CODE_NOT_IN_DIRECTORY' };
  }
  return {
    found: true,
    bic: entry.bic,
    bankName: entry.name,
    directoryDate: directory.meta.retrievedAt,
    source: directory.meta.source,
  };
}

/** Übersicht: welche Länderverzeichnisse liegen lokal vor. */
function directoryStatus() {
  const result = {};
  if (!fs.existsSync(DATA_DIR)) return result;
  for (const file of fs.readdirSync(DATA_DIR)) {
    if (!file.endsWith('.json')) continue;
    const dir = JSON.parse(fs.readFileSync(path.join(DATA_DIR, file), 'utf8'));
    result[file.replace('.json', '').toUpperCase()] = {
      banks: Object.keys(dir.banks).length,
      retrievedAt: dir.meta.retrievedAt,
      source: dir.meta.source,
      seed: dir.meta.seed || false,
    };
  }
  return result;
}

module.exports = { lookupBic, directoryStatus, clearCache };
