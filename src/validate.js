/**
 * IBAN-Validierung: Normalisierung, Länderformat, BBAN-Struktur, MOD-97-Prüfsumme.
 * Rein algorithmisch – keine externen Abhängigkeiten, gültig für alle IBAN-Länder.
 */

const { REGISTRY } = require('./registry');

/** Entfernt Leerzeichen/Bindestriche, wandelt in Großbuchstaben. */
function normalize(input) {
  return String(input || '').replace(/[\s-]/g, '').toUpperCase();
}

/** MOD-97-10 Prüfung nach ISO 7064 (BigInt-frei, chunk-basiert). */
function mod97(iban) {
  const rearranged = iban.slice(4) + iban.slice(0, 4);
  let remainder = 0;
  for (const ch of rearranged) {
    const code = ch.charCodeAt(0);
    const value = code >= 65 ? String(code - 55) : ch; // A=10 … Z=35
    for (const digit of value) {
      remainder = (remainder * 10 + (digit.charCodeAt(0) - 48)) % 97;
    }
  }
  return remainder;
}

/**
 * Validiert eine IBAN.
 * @returns {{valid: boolean, iban?: string, countryCode?: string, bankCode?: string,
 *            sepa?: boolean, electronicFormat?: string, printFormat?: string, error?: string}}
 */
function validateIban(input) {
  const iban = normalize(input);

  if (iban.length < 4) {
    return { valid: false, error: 'IBAN_TOO_SHORT' };
  }
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]+$/.test(iban)) {
    return { valid: false, error: 'INVALID_CHARACTERS' };
  }

  const countryCode = iban.slice(0, 2);
  const spec = REGISTRY[countryCode];
  if (!spec) {
    return { valid: false, countryCode, error: 'UNKNOWN_COUNTRY' };
  }
  if (iban.length !== spec.length) {
    return {
      valid: false,
      countryCode,
      error: 'INVALID_LENGTH',
      detail: `Erwartet ${spec.length} Zeichen für ${countryCode}, erhalten ${iban.length}.`,
    };
  }

  const bban = iban.slice(4);
  if (!spec.bbanRegex.test(bban)) {
    return { valid: false, countryCode, error: 'INVALID_BBAN_STRUCTURE' };
  }
  if (mod97(iban) !== 1) {
    return { valid: false, countryCode, error: 'INVALID_CHECKSUM' };
  }

  const [offset, len] = spec.bankCode;
  return {
    valid: true,
    iban,
    countryCode,
    bankCode: bban.slice(offset, offset + len),
    sepa: spec.sepa,
    electronicFormat: iban,
    printFormat: iban.replace(/(.{4})/g, '$1 ').trim(),
  };
}

module.exports = { validateIban, normalize };
