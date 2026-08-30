import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputDir = path.join(root, 'site/data');
const files = {
  'book-1.json': 'derived/project-gutenberg-7142/books/book-1.json',
  'bibliography.json': 'content/bibliography/bibliography.json',
  'maps.json': 'content/maps/maps.json',
  'notes.json': 'content/books/1/parts/01-archaeology-and-method/notes/notes.json',
  'visuals.json': 'content/visuals/visuals.json',
};

fs.mkdirSync(outputDir, { recursive: true });
const provenance = { generated: true, generatedAt: '2026-08-30', files: {} };

for (const [outputName, sourceName] of Object.entries(files)) {
  const sourcePath = path.join(root, sourceName);
  const outputPath = path.join(outputDir, outputName);
  fs.copyFileSync(sourcePath, outputPath);
  provenance.files[outputName] = {
    source: sourceName,
    sha256: crypto.createHash('sha256').update(fs.readFileSync(sourcePath)).digest('hex'),
  };
}

fs.writeFileSync(
  path.join(outputDir, 'provenance.json'),
  `${JSON.stringify(provenance, null, 2)}\n`,
);
console.log(`Synced ${Object.keys(files).length} data files to site/data`);
