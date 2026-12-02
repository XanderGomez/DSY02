// Run once, as a project administrator, outside the Electron app.
import { execFileSync } from 'node:child_process';
import { buildSampleCredit } from './fixtures/sampleCredit.ts';

const project = process.argv[2];
if (!project || !/^[a-z][a-z0-9-]+$/.test(project)) {
  throw new Error('Usage: node scripts/seed-firestore.mjs PROJECT_ID');
}
const docs = `projects/${project}/databases/(default)/documents`;
const token = execFileSync('gcloud', ['auth', 'print-access-token'], { encoding: 'utf8' }).trim();
function create(collection, id, record) {
  const fields = Object.fromEntries(Object.entries(record).map(([key, value]) => {
    if (key === 'recordedAt') return [key, { timestampValue: value }];
    if (typeof value === 'number') return [key, { integerValue: String(value) }];
    return [key, { stringValue: value }];
  }));
  return { update: { name: `${docs}/${collection}/${id}`, fields }, currentDocument: { exists: false } };
}
const { customers, transactions } = buildSampleCredit();
const writes = [
  create('setup', 'demo-v1', { version: 1 }),
  ...customers.map((row) => create('customers', row.id, row)),
  ...transactions.map((row) => create('transactions', row.id, row)),
];
const response = await fetch(`https://firestore.googleapis.com/v1/${docs}:commit`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
  body: JSON.stringify({ writes }),
});
if (!response.ok) throw new Error(`Seed failed; no documents were added: ${await response.text()}`);
console.log(`Created ${customers.length} demo customers and ${transactions.length} receipts in ${project}.`);
