/** Testsuite: Validierung aller wichtigen Länder + BIC-Lookup + Fehlerfälle. */

const assert = require('assert');
const { validateIban } = require('../src/validate');
const { lookupBic } = require('../src/lookup');

let passed = 0;
let failed = 0;
function test(name, fn) {
  try { fn(); passed++; console.log(`  ✔ ${name}`); }
  catch (err) { failed++; console.error(`  ✖ ${name}: ${err.message}`); }
}

console.log('Gültige IBANs (offizielle Beispiel-IBANs):');
const validIbans = {
  DE: 'DE89370400440532013000',
  AT: 'AT611904300234573201',
  CH: 'CH9300762011623852957',
  NL: 'NL91ABNA0417164300',
  BE: 'BE68539007547034',
  FR: 'FR1420041010050500013M02606',
  GB: 'GB29NWBK60161331926819',
  IT: 'IT60X0542811101000000123456',
  ES: 'ES9121000418450200051332',
  PL: 'PL61109010140000071219812874',
  LU: 'LU280019400644750000',
  LI: 'LI21088100002324013AA',
  DK: 'DK5000400440116243',
  SE: 'SE4550000000058398257466',
  NO: 'NO9386011117947',
  FI: 'FI2112345600000785',
  PT: 'PT50000201231234567890154',
  IE: 'IE29AIBK93115212345678',
  CZ: 'CZ6508000000192000145399',
  SK: 'SK3112000000198742637541',
  HU: 'HU42117730161111101800000000',
  RO: 'RO49AAAA1B31007593840000',
  BG: 'BG80BNBG96611020345678',
  HR: 'HR1210010051863000160',
  SI: 'SI56263300012039086',
  GR: 'GR1601101250000000012300695',
  TR: 'TR330006100519786457841326',
  SA: 'SA0380000000608010167519',
  AE: 'AE070331234567890123456',
  BR: 'BR1800360305000010009795493C1',
  QA: 'QA58DOHB00001234567890ABCDEFG',
  UA: 'UA213223130000026007233566001',
  RS: 'RS35260005601001611379',
  IS: 'IS140159260076545510730339',
  MT: 'MT84MALT011000012345MTLCAST001S',
  CY: 'CY17002001280000001200527600',
  LT: 'LT121000011101001000',
  LV: 'LV80BANK0000435195001',
  EE: 'EE382200221020145685',
  GI: 'GI75NWBK000000007099453',
  MC: 'MC5811222000010123456789030',
  IL: 'IL620108000000099999999',
  KZ: 'KZ86125KZT5004100100',
  GE: 'GE29NB0000000101904917',
  XK: 'XK051212012345678906',
};
for (const [cc, iban] of Object.entries(validIbans)) {
  test(`${cc}: ${iban}`, () => {
    const r = validateIban(iban);
    assert.strictEqual(r.valid, true, JSON.stringify(r));
    assert.strictEqual(r.countryCode, cc === 'LI' ? 'LI' : cc);
  });
}

console.log('\nUngültige IBANs:');
test('Falsche Prüfsumme wird erkannt', () => {
  assert.strictEqual(validateIban('DE21370400440532013000').valid, false);
  assert.strictEqual(validateIban('DE21370400440532013000').error, 'INVALID_CHECKSUM');
});
test('Falsche Länge wird erkannt', () => {
  assert.strictEqual(validateIban('DE8937040044053201300').error, 'INVALID_LENGTH');
});
test('Unbekanntes Land wird erkannt', () => {
  assert.strictEqual(validateIban('ZZ89370400440532013000').error, 'UNKNOWN_COUNTRY');
});
test('Buchstaben im DE-BBAN werden erkannt', () => {
  assert.strictEqual(validateIban('DE89370400AA0532013000').valid, false);
});
test('Leere Eingabe wird erkannt', () => {
  assert.strictEqual(validateIban('').valid, false);
});
test('Kleinschreibung und Leerzeichen werden normalisiert', () => {
  assert.strictEqual(validateIban('de89 3704 0044 0532 0130 00').valid, true);
});

console.log('\nBankcode-Extraktion:');
test('DE: BLZ wird korrekt extrahiert', () => {
  assert.strictEqual(validateIban('DE89370400440532013000').bankCode, '37040044');
});
test('AT: BLZ wird korrekt extrahiert', () => {
  assert.strictEqual(validateIban('AT611904300234573201').bankCode, '19043');
});
test('NL: Bankkürzel wird korrekt extrahiert', () => {
  assert.strictEqual(validateIban('NL91ABNA0417164300').bankCode, 'ABNA');
});
test('IT: ABI wird korrekt extrahiert (nach CIN)', () => {
  assert.strictEqual(validateIban('IT60X0542811101000000123456').bankCode, '05428');
});

console.log('\nBIC-Lookup (Seed-Daten):');
test('DE 37040044 → COBADEFFXXX', () => {
  const r = lookupBic('DE', '37040044');
  assert.strictEqual(r.found, true);
  assert.strictEqual(r.bic, 'COBADEFFXXX');
});
test('NL ABNA → ABNANL2A', () => {
  const r = lookupBic('NL', 'ABNA');
  assert.strictEqual(r.bic, 'ABNANL2A');
});
test('Unbekannter Bankcode → found:false mit Grund', () => {
  const r = lookupBic('DE', '99999999');
  assert.strictEqual(r.found, false);
  assert.strictEqual(r.reason, 'BANK_CODE_NOT_IN_DIRECTORY');
});
test('Land ohne Verzeichnis → found:false mit Grund', () => {
  const r = lookupBic('FR', '20041');
  assert.strictEqual(r.reason, 'NO_DIRECTORY_FOR_COUNTRY');
});

console.log(`\n${passed} Tests bestanden, ${failed} fehlgeschlagen.`);
process.exit(failed ? 1 : 0);
