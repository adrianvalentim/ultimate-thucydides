import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const workspaceSyncScript = path.resolve(siteRoot, '../scripts/sync-site-data.mjs');

// In the editorial workspace, refresh the deployment copies before Vite starts.
// A standalone checkout already contains these committed files, so it only
// needs the completeness check below.
if (fs.existsSync(workspaceSyncScript)) {
  await import(pathToFileURL(workspaceSyncScript).href);
}

const requiredDataFiles = [
  'bibliography.json',
  'book-1.json',
  'maps.json',
  'notes.json',
  'provenance.json',
  'visuals.json',
];

const missingDataFiles = requiredDataFiles.filter(
  (filename) => !fs.existsSync(path.join(siteRoot, 'data', filename)),
);

if (missingDataFiles.length > 0) {
  throw new Error(
    `Missing required site data: ${missingDataFiles.join(', ')}. ` +
      'Restore the committed data directory or run the workspace sync script.',
  );
}

console.log(`Verified ${requiredDataFiles.length} required site data files`);
