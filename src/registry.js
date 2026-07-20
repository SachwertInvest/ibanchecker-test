/**
 * IBAN-Registry: Formatregeln aller IBAN-Länder (Basis: SWIFT IBAN Registry).
 *
 * Pro Land:
 *   length   – Gesamtlänge der IBAN
 *   bban     – Struktur des BBAN in SWIFT-Notation (n = Ziffer, a = Großbuchstabe, c = alphanumerisch)
 *   bankCode – [offset, länge] des nationalen Bankcodes innerhalb des BBAN (für BIC-Lookup)
 *   sepa     – Teilnahme am SEPA-Raum (dort gilt "IBAN only", BIC ist optional)
 */

const REGISTRY = {
  AD: { length: 24, bban: '4n4n12c', bankCode: [0, 4], sepa: true },
  AE: { length: 23, bban: '3n16n', bankCode: [0, 3], sepa: false },
  AL: { length: 28, bban: '8n16c', bankCode: [0, 3], sepa: false },
  AT: { length: 20, bban: '5n11n', bankCode: [0, 5], sepa: true },
  AZ: { length: 28, bban: '4a20c', bankCode: [0, 4], sepa: false },
  BA: { length: 20, bban: '3n3n8n2n', bankCode: [0, 3], sepa: false },
  BE: { length: 16, bban: '3n7n2n', bankCode: [0, 3], sepa: true },
  BG: { length: 22, bban: '4a4n2n8c', bankCode: [0, 4], sepa: true },
  BH: { length: 22, bban: '4a14c', bankCode: [0, 4], sepa: false },
  BI: { length: 27, bban: '5n5n11n2n', bankCode: [0, 5], sepa: false },
  BR: { length: 29, bban: '8n5n10n1a1c', bankCode: [0, 8], sepa: false },
  BY: { length: 28, bban: '4c4n16c', bankCode: [0, 4], sepa: false },
  CH: { length: 21, bban: '5n12c', bankCode: [0, 5], sepa: true },
  CR: { length: 22, bban: '4n14n', bankCode: [0, 4], sepa: false },
  CY: { length: 28, bban: '3n5n16c', bankCode: [0, 3], sepa: true },
  CZ: { length: 24, bban: '4n6n10n', bankCode: [0, 4], sepa: true },
  DE: { length: 22, bban: '8n10n', bankCode: [0, 8], sepa: true },
  DJ: { length: 27, bban: '5n5n11n2n', bankCode: [0, 5], sepa: false },
  DK: { length: 18, bban: '4n9n1n', bankCode: [0, 4], sepa: true },
  DO: { length: 28, bban: '4c20n', bankCode: [0, 4], sepa: false },
  EE: { length: 20, bban: '2n2n11n1n', bankCode: [0, 2], sepa: true },
  EG: { length: 29, bban: '4n4n17n', bankCode: [0, 4], sepa: false },
  ES: { length: 24, bban: '4n4n1n1n10n', bankCode: [0, 4], sepa: true },
  FI: { length: 18, bban: '3n11n', bankCode: [0, 3], sepa: true },
  FK: { length: 18, bban: '2a12n', bankCode: [0, 2], sepa: false },
  FO: { length: 18, bban: '4n9n1n', bankCode: [0, 4], sepa: false },
  FR: { length: 27, bban: '5n5n11c2n', bankCode: [0, 5], sepa: true },
  GB: { length: 22, bban: '4a6n8n', bankCode: [0, 4], sepa: true },
  GE: { length: 22, bban: '2a16n', bankCode: [0, 2], sepa: false },
  GI: { length: 23, bban: '4a15c', bankCode: [0, 4], sepa: true },
  GL: { length: 18, bban: '4n9n1n', bankCode: [0, 4], sepa: false },
  GR: { length: 27, bban: '3n4n16c', bankCode: [0, 3], sepa: true },
  GT: { length: 28, bban: '4c20c', bankCode: [0, 4], sepa: false },
  HN: { length: 28, bban: '4a20n', bankCode: [0, 4], sepa: false },
  HR: { length: 21, bban: '7n10n', bankCode: [0, 7], sepa: true },
  HU: { length: 28, bban: '3n4n1n15n1n', bankCode: [0, 3], sepa: true },
  IE: { length: 22, bban: '4a6n8n', bankCode: [0, 4], sepa: true },
  IL: { length: 23, bban: '3n3n13n', bankCode: [0, 3], sepa: false },
  IQ: { length: 23, bban: '4a3n12n', bankCode: [0, 4], sepa: false },
  IS: { length: 26, bban: '4n2n6n10n', bankCode: [0, 4], sepa: true },
  IT: { length: 27, bban: '1a5n5n12c', bankCode: [1, 5], sepa: true },
  JO: { length: 30, bban: '4a4n18c', bankCode: [0, 4], sepa: false },
  KW: { length: 30, bban: '4a22c', bankCode: [0, 4], sepa: false },
  KZ: { length: 20, bban: '3n13c', bankCode: [0, 3], sepa: false },
  LB: { length: 28, bban: '4n20c', bankCode: [0, 4], sepa: false },
  LC: { length: 32, bban: '4a24c', bankCode: [0, 4], sepa: false },
  LI: { length: 21, bban: '5n12c', bankCode: [0, 5], sepa: true },
  LT: { length: 20, bban: '5n11n', bankCode: [0, 5], sepa: true },
  LU: { length: 20, bban: '3n13c', bankCode: [0, 3], sepa: true },
  LV: { length: 21, bban: '4a13c', bankCode: [0, 4], sepa: true },
  LY: { length: 25, bban: '3n3n15n', bankCode: [0, 3], sepa: false },
  MC: { length: 27, bban: '5n5n11c2n', bankCode: [0, 5], sepa: true },
  MD: { length: 24, bban: '2c18c', bankCode: [0, 2], sepa: false },
  ME: { length: 22, bban: '3n13n2n', bankCode: [0, 3], sepa: false },
  MK: { length: 19, bban: '3n10c2n', bankCode: [0, 3], sepa: false },
  MN: { length: 20, bban: '4n12n', bankCode: [0, 4], sepa: false },
  MR: { length: 27, bban: '5n5n11n2n', bankCode: [0, 5], sepa: false },
  MT: { length: 31, bban: '4a5n18c', bankCode: [0, 4], sepa: true },
  MU: { length: 30, bban: '4a2n2n12n3n3a', bankCode: [0, 4], sepa: false },
  NI: { length: 28, bban: '4a20n', bankCode: [0, 4], sepa: false },
  NL: { length: 18, bban: '4a10n', bankCode: [0, 4], sepa: true },
  NO: { length: 15, bban: '4n6n1n', bankCode: [0, 4], sepa: true },
  OM: { length: 23, bban: '3n16c', bankCode: [0, 3], sepa: false },
  PK: { length: 24, bban: '4a16c', bankCode: [0, 4], sepa: false },
  PL: { length: 28, bban: '8n16n', bankCode: [0, 8], sepa: true },
  PS: { length: 29, bban: '4a21c', bankCode: [0, 4], sepa: false },
  PT: { length: 25, bban: '4n4n11n2n', bankCode: [0, 4], sepa: true },
  QA: { length: 29, bban: '4a21c', bankCode: [0, 4], sepa: false },
  RO: { length: 24, bban: '4a16c', bankCode: [0, 4], sepa: true },
  RS: { length: 22, bban: '3n13n2n', bankCode: [0, 3], sepa: false },
  RU: { length: 33, bban: '9n5n15c', bankCode: [0, 9], sepa: false },
  SA: { length: 24, bban: '2n18c', bankCode: [0, 2], sepa: false },
  SC: { length: 31, bban: '4a2n2n16n3a', bankCode: [0, 4], sepa: false },
  SD: { length: 18, bban: '2n12n', bankCode: [0, 2], sepa: false },
  SE: { length: 24, bban: '3n16n1n', bankCode: [0, 3], sepa: true },
  SI: { length: 19, bban: '5n8n2n', bankCode: [0, 5], sepa: true },
  SK: { length: 24, bban: '4n6n10n', bankCode: [0, 4], sepa: true },
  SM: { length: 27, bban: '1a5n5n12c', bankCode: [1, 5], sepa: true },
  SO: { length: 23, bban: '4n3n12n', bankCode: [0, 4], sepa: false },
  ST: { length: 25, bban: '4n4n11n2n', bankCode: [0, 4], sepa: false },
  SV: { length: 28, bban: '4a20n', bankCode: [0, 4], sepa: false },
  TL: { length: 23, bban: '3n14n2n', bankCode: [0, 3], sepa: false },
  TN: { length: 24, bban: '2n3n13n2n', bankCode: [0, 2], sepa: false },
  TR: { length: 26, bban: '5n1c16c', bankCode: [0, 5], sepa: false },
  UA: { length: 29, bban: '6n19c', bankCode: [0, 6], sepa: false },
  VA: { length: 22, bban: '3n15n', bankCode: [0, 3], sepa: true },
  VG: { length: 24, bban: '4a16n', bankCode: [0, 4], sepa: false },
  XK: { length: 20, bban: '4n10n2n', bankCode: [0, 4], sepa: false },
};

/** Kompiliert eine SWIFT-Strukturnotation ("8n10n") zu einer RegExp. */
function compileBban(spec) {
  const CLASSES = { n: '[0-9]', a: '[A-Z]', c: '[A-Z0-9]' };
  const re = spec.replace(/(\d+)([nac])/g, (_, count, cls) => `${CLASSES[cls]}{${count}}`);
  return new RegExp(`^${re}$`);
}

// Regexes einmalig kompilieren
for (const entry of Object.values(REGISTRY)) {
  entry.bbanRegex = compileBban(entry.bban);
}

module.exports = { REGISTRY };
