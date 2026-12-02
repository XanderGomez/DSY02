// Run on the trusted build machine. Only picker labels and login emails enter the app.
import { execFileSync } from 'node:child_process';
import { existsSync, writeFileSync, renameSync } from 'node:fs';

if (existsSync('.env.local')) process.loadEnvFile('.env.local');
async function request(url, options) {
  const res = await fetch(url, { ...options, signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`Directory sync failed (${res.status}): ${(await res.json()).error?.message ?? res.statusText}`);
  return res.json();
}

async function syncDirectory() {
  const projectId = process.env.VITE_FIREBASE_PROJECT_ID;
  if (!projectId || !/^[a-z][a-z0-9-]+$/.test(projectId)) throw new Error('Set VITE_FIREBASE_PROJECT_ID in .env.local first.');
  const token = execFileSync(process.env.STAFF_SYNC_GCLOUD || 'gcloud', ['auth', 'print-access-token', '--quiet'], {
    encoding: 'utf8', timeout: 20000, env: process.env, stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
  const headers = { Authorization: `Bearer ${token}`, 'x-goog-user-project': projectId };
  const employees = [];
  let skipped = 0;
  let pageToken;
  do {
    const profiles = new URL(`https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/staff`);
    profiles.searchParams.set('pageSize', '100');
    for (const field of ['name', 'id']) profiles.searchParams.append('mask.fieldPaths', field);
    if (pageToken) profiles.searchParams.set('pageToken', pageToken);
    const page = await request(profiles, { headers });
    pageToken = page.nextPageToken;
    const docs = page.documents ?? [];
    if (!docs.length) continue;
    const uids = docs.map((row) => row.name.split('/').at(-1));
    const lookup = await request(`https://identitytoolkit.googleapis.com/v1/projects/${projectId}/accounts:lookup?fields=users(localId,email,disabled)`, {
      method: 'POST', headers: { ...headers, 'Content-Type': 'application/json' }, body: JSON.stringify({ localId: uids }),
    });
    const accounts = new Map((lookup.users ?? []).map((account) => [account.localId, account]));
    docs.forEach((row, index) => {
      const account = accounts.get(uids[index]);
      const name = row.fields?.name?.stringValue;
      const id = row.fields?.id?.stringValue;
      if (account?.disabled || !account?.email || !name?.trim() || !id?.trim()) { skipped++; return; }
      if (employees.some((employee) => employee.id === id)) throw new Error('Employee IDs must be unique. Check the staff profiles and sync again.');
      employees.push({ id, name, email: account.email });
    });
  } while (pageToken);
  employees.sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  const path = 'src/renderer/features/session/staff-directory.local.json';
  writeFileSync(path + '.tmp', JSON.stringify({ projectId, employees }, null, 2) + '\n', { mode: 0o600 });
  renameSync(path + '.tmp', path);
  console.log(`Synced ${employees.length} approved employees; skipped ${skipped} incomplete or inactive profiles.`);
}

try {
  await syncDirectory();
} catch (error) {
  if (!process.argv.includes('--startup')) throw error;
  console.warn('Staff directory refresh failed: ' + error.message.split('\n')[0]);
  console.warn('Continuing with the last synced directory. Email sign-in is also available.');
}
