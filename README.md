# IBAN-Service

Eigenentwicklung als Ersatz für die externe IBAN-Check-API (iban-bic-api.de) im Rahmen der FNX→SI-Migration.

**Leistungsumfang:**

- IBAN-Validierung für alle ~85 IBAN-Länder (Länge, länderspezifische BBAN-Struktur, MOD-97-Prüfsumme nach ISO 13616/7064)
- BIC- und Banknamen-Ermittlung aus offiziellen, kostenlosen Bankverzeichnissen
- Zero Dependencies im Laufzeit-Service, Cloud-Run-tauglich

**Bewusste Grenze:** Eine Existenzprüfung des Kontos leistet weder dieser Service noch die bisherige externe API – das wäre nur über Verfahren wie Cent-Überweisung oder Kontoblick möglich.

## Schnellstart

```bash
npm start                      # Service auf Port 8080
npm test                       # Testsuite (59 Tests)
npm run update                 # Bankverzeichnisse aktualisieren (alle Länder)
node scripts/update-directories.js DE AT   # nur bestimmte Länder
```

## API

### `GET /validate?iban=DE89370400440532013000`

```json
{
  "valid": true,
  "iban": "DE89370400440532013000",
  "countryCode": "DE",
  "bankCode": "37040044",
  "sepa": true,
  "printFormat": "DE89 3704 0044 0532 0130 00",
  "bic": "COBADEFFXXX",
  "bankName": "Commerzbank Köln",
  "bicLookup": { "found": true, "source": "Deutsche Bundesbank – Bankleitzahlendatei", "directoryDate": "…" },
  "bicRequired": false
}
```

Fehlerfälle liefern `valid: false` mit `error`: `INVALID_CHECKSUM`, `INVALID_LENGTH`, `INVALID_BBAN_STRUCTURE`, `INVALID_CHARACTERS`, `UNKNOWN_COUNTRY`.

`POST /validate` mit Body `{"iban": "..."}` funktioniert ebenfalls.
`GET /status` zeigt geladene Verzeichnisse inkl. Datenstand, `GET /health` für Liveness-Probes.

### Bedeutung für das Marktplatz-Formular

- `valid` → Feld-Validierung
- `bic` / `bankName` → automatisches Befüllen der Formularfelder
- `bicRequired: false` → SEPA-Land: BIC-Feld kann leer bleiben oder ausgeblendet werden („IBAN only", SEPA-VO 260/2012)
- `bicLookup.found: false` bei gültiger IBAN → IBAN akzeptieren, BIC-Feld manuell befüllbar lassen

## Datenquellen für den BIC-Lookup

| Land | Quelle | Format | Turnus |
| --- | --- | --- | --- |
| DE | [Deutsche Bundesbank – Bankleitzahlendatei](https://www.bundesbank.de/de/aufgaben/unbarer-zahlungsverkehr/serviceangebot/bankleitzahlen/download-bankleitzahlen-602592) | CSV | quartalsweise |
| AT | [OeNB – SEPA-Zahlungsverkehrsverzeichnis](https://www.oenb.at/Statistik/Klassifikationen/SEPA-Zahlungsverkehrs-Verzeichnis.html) | CSV | laufend |
| CH+LI | [SIX Interbank Clearing – Bank Master](https://www.six-group.com/en/products-services/banking-services/interbank-clearing/online-services/download-bank-master.html) | JSON | täglich |
| NL | Betaalvereniging Nederland – BIC-lijst | XLSX¹ | laufend |
| BE | Nationale Bank van België – Identificatiecodes | XLSX¹ | laufend |

¹ benötigt `npm install xlsx` (nur für das Update-Script, nicht für den Service).

Für alle übrigen Länder wird die IBAN vollständig validiert; die BIC-Lookup-Antwort ist dann `found: false, reason: "NO_DIRECTORY_FOR_COUNTRY"`. Im SEPA-Raum ist das unkritisch (BIC nicht erforderlich). Weitere Länder lassen sich als Adapter in `scripts/update-directories.js` ergänzen, sofern eine freie offizielle Quelle existiert.

**Hinweis:** Die mitgelieferten `data/*.json` sind Seed-Beispieldaten (`"seed": true`). Vor Produktivbetrieb einmal `npm run update` ausführen.

## Aktualisierung im Betrieb (Cloud Run)

1. `npm run update` per **Cloud Scheduler + Cloud Run Job** wöchentlich ausführen (DE-Datei wechselt quartalsweise, der Rest häufiger).
2. Ergebnis-JSONs in einen **GCS-Bucket** schreiben (`IBAN_DATA_DIR` konfigurierbar) oder ein neues Container-Image bauen und deployen.
3. Die Bundesbank stellt die Folgedatei ca. 3–4 Wochen vor Gültigkeitsbeginn bereit; das Script liest immer den aktuellen Link von der Downloadseite (URLs wechseln pro Quartal).
4. Bei Layout-Änderungen der Quelldateien bricht das Script mit klarer Fehlermeldung ab statt fehlerhafte Tabellen zu schreiben; der Service läuft mit dem letzten Stand weiter.

## Architektur

```
src/registry.js   IBAN-Formatregeln aller Länder (SWIFT IBAN Registry)
src/validate.js   Normalisierung, Struktur- und MOD-97-Prüfung
src/lookup.js     BIC-Lookup aus data/<land>.json (mit In-Memory-Cache)
src/server.js     HTTP-API (node:http, keine Dependencies)
scripts/update-directories.js   Verzeichnis-Downloader/-Parser je Land
data/             erzeugte Lookup-Tabellen
```
