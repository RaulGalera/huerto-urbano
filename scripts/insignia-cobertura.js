const fs = require('fs');

const resumen = JSON.parse(fs.readFileSync(process.argv[2] || 'coverage/coverage-summary.json', 'utf8'));
const pct = Math.round(resumen.total.lines.pct);
const color = pct >= 80 ? 'brightgreen' : pct >= 70 ? 'green' : pct >= 60 ? 'yellow' : pct >= 50 ? 'orange' : 'red';

process.stdout.write(JSON.stringify({ schemaVersion: 1, label: 'cobertura', message: pct + ' %', color }) + '\n');
