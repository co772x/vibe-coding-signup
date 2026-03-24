const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DB_FILE = path.join(__dirname, 'signups.json');
const SHEET_ID = '1ym-gv5vXOtcs6OXpcnKnmKJk_yzVabcIQRZeeyjHFps';

let signups = [];
try { signups = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8')); } catch {}

function appendToSheet(entry) {
  try {
    const row = [
      entry.timestamp,
      entry.name,
      entry.email,
      entry.phone,
      entry.org,
      entry.experience,
      entry.expectation,
    ].map(v => v.replace(/\|/g, ' ')).join('|');
    execSync(
      `GOG_KEYRING_PASSWORD=openclaw GOG_ACCOUNT=idieonce@gmail.com gog sheets append "${SHEET_ID}" "시트1!A:G" '${row}'`,
      { timeout: 15000 }
    );
    console.log(`[SHEETS] Synced: ${entry.name}`);
  } catch (e) {
    console.error(`[SHEETS] Failed: ${e.message}`);
  }
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') { res.writeHead(204); res.end(); return; }

  if (req.url === '/api/signup' && req.method === 'POST') {
    let body = '';
    req.on('data', c => body += c);
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        const entry = {
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
          name: (data.name || '').replace(/"/g, ''),
          email: (data.email || '').replace(/"/g, ''),
          phone: (data.phone || '').replace(/"/g, ''),
          org: (data.org || '').replace(/"/g, ''),
          experience: (data.experience || '').replace(/"/g, ''),
          expectation: (data.expectation || '').replace(/"/g, ''),
        };
        signups.push(entry);
        fs.writeFileSync(DB_FILE, JSON.stringify(signups, null, 2));
        console.log(`[SIGNUP] ${entry.name} <${entry.email}>`);
        // Async sync to Google Sheets
        appendToSheet(entry);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, count: signups.length }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ error: e.message }));
      }
    });
    return;
  }

  if (req.url === '/api/signups' && req.method === 'GET') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ count: signups.length, signups }));
    return;
  }

  let filePath = req.url === '/' ? '/index.html' : req.url;
  filePath = path.join(__dirname, filePath);
  const ext = path.extname(filePath);
  const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript' };
  
  fs.readFile(filePath, (err, data) => {
    if (err) { res.writeHead(404); res.end('Not Found'); return; }
    res.writeHead(200, { 'Content-Type': types[ext] || 'text/plain' });
    res.end(data);
  });
});

const PORT = 6262;
server.listen(PORT, '127.0.0.1', () => {
  console.log(`Signup server on http://127.0.0.1:${PORT}`);
  console.log(`Google Sheets sync: ${SHEET_ID}`);
});
