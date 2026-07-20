/**
 * IBAN-Service – REST-API (zero dependencies, Cloud-Run-tauglich).
 *
 *   GET /validate?iban=DE89370400440532013000
 *   GET /health
 *   GET /status      – geladene Bankverzeichnisse + Stand
 */

const http = require('http');
const { validateIban } = require('./validate');
const { lookupBic, directoryStatus } = require('./lookup');

const PORT = process.env.PORT || 8080;

function json(res, status, body) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
  });
  res.end(JSON.stringify(body));
}

function handleValidate(iban, res) {
  if (!iban) return json(res, 400, { error: 'Parameter "iban" fehlt.' });

  const result = validateIban(iban);
  if (!result.valid) return json(res, 200, result);

  const bic = lookupBic(result.countryCode, result.bankCode);
  return json(res, 200, {
    ...result,
    bic: bic.found ? bic.bic : null,
    bankName: bic.found ? bic.bankName : null,
    bicLookup: bic.found
      ? { found: true, source: bic.source, directoryDate: bic.directoryDate }
      : { found: false, reason: bic.reason },
    // Hinweis für das Frontend: im SEPA-Raum ist die BIC-Angabe nicht erforderlich ("IBAN only")
    bicRequired: !result.sepa,
  });
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === '/health') return json(res, 200, { status: 'ok' });
  if (url.pathname === '/status') return json(res, 200, { directories: directoryStatus() });
  if (url.pathname === '/validate' && req.method === 'GET') {
    return handleValidate(url.searchParams.get('iban'), res);
  }
  if (url.pathname === '/validate' && req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => (body += chunk));
    req.on('end', () => {
      try {
        return handleValidate(JSON.parse(body).iban, res);
      } catch {
        return json(res, 400, { error: 'Ungültiger JSON-Body. Erwartet: {"iban": "..."}' });
      }
    });
    return;
  }
  return json(res, 404, { error: 'Not found. Endpunkte: /validate, /health, /status' });
});

server.listen(PORT, () => console.log(`IBAN-Service läuft auf Port ${PORT}`));
