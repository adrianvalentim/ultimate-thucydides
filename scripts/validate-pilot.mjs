import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const failures = [];

function readJson(relativePath) {
  return JSON.parse(fs.readFileSync(path.join(root, relativePath), 'utf8'));
}

function sha256(relativePath) {
  return crypto
    .createHash('sha256')
    .update(fs.readFileSync(path.join(root, relativePath)))
    .digest('hex');
}

function expect(condition, message) {
  if (!condition) failures.push(message);
}

const expectedSourceHashes = {
  'source/project-gutenberg-7142/pg7142.epub':
    'c0705ae74f542935e70df8de9006cc583111942c8392982b4c4dfdb2dfb76550',
  'source/project-gutenberg-7142/pg7142-h.zip':
    '74e6fb00de85f81429f9e0cc90b9bad1b0d69cf7879fae6c00b275cc2ed71746',
  'source/project-gutenberg-7142/pg7142.txt':
    'b7df28eabde17b252e38e808c5d9c287ac69d9503e2958ba74bd316922963b14',
};

for (const [relativePath, expectedHash] of Object.entries(expectedSourceHashes)) {
  expect(fs.existsSync(path.join(root, relativePath)), `missing source artifact: ${relativePath}`);
  if (fs.existsSync(path.join(root, relativePath))) {
    expect(sha256(relativePath) === expectedHash, `source hash mismatch: ${relativePath}`);
  }
}

const manifest = readJson('derived/project-gutenberg-7142/manifest.json');
const allSections = [];
for (let book = 1; book <= 8; book += 1) {
  const record = readJson(`derived/project-gutenberg-7142/books/book-${book}.json`);
  allSections.push(...record.sections);
  expect(
    record.sections.length === manifest.validation.books[String(book)].expectedSections,
    `wrong section count for book ${book}`,
  );
  expect(
    sha256(`derived/project-gutenberg-7142/books/book-${book}.json`) ===
      manifest.generatedFiles[`books/book-${book}.json`],
    `generated hash mismatch for book ${book}`,
  );
}

const allSectionIds = allSections.map((section) => section.id);
expect(allSectionIds.length === 917, `expected 917 sections, found ${allSectionIds.length}`);
expect(new Set(allSectionIds).size === 917, 'section IDs are not unique');

const bookOne = readJson('derived/project-gutenberg-7142/books/book-1.json');
const pilotSections = bookOne.sections.slice(0, 23);
expect(pilotSections.length === 23, 'pilot does not contain 23 source sections');
for (let index = 0; index < pilotSections.length; index += 1) {
  expect(pilotSections[index].id === `1.${index + 1}`, `pilot section order fails at ${index + 1}`);
  expect(typeof pilotSections[index].text === 'string' && pilotSections[index].text.length > 0, `empty text at 1.${index + 1}`);
}

const bibliography = readJson('content/bibliography/bibliography.json');
const bibliographyIds = new Set(bibliography.map((entry) => entry.id));
const notes = readJson('content/books/1/parts/01-archaeology-and-method/notes/notes.json');
const noteIds = notes.map((note) => note.id);
expect(notes.length === 7, `expected 7 pilot notes, found ${notes.length}`);
expect(new Set(noteIds).size === notes.length, 'note IDs are not unique');

const pilotSectionIds = new Set(pilotSections.map((section) => section.id));
for (const note of notes) {
  expect(pilotSectionIds.has(note.section), `note ${note.id} has missing anchor ${note.section}`);
  expect(note.reviewStatus === 'pilot-unreviewed', `note ${note.id} lacks pilot review state`);
  expect(note.thesis.trim().length > 0, `note ${note.id} has no thesis`);
  expect(Array.isArray(note.body) && note.body.length > 0, `note ${note.id} has no body`);
  expect(Array.isArray(note.citations) && note.citations.length > 0, `note ${note.id} has no citations`);
  for (const citation of note.citations) {
    expect(bibliographyIds.has(citation.key), `note ${note.id} has unresolved citation ${citation.key}`);
    expect(citation.locator.trim().length > 0, `note ${note.id} has an empty locator`);
  }
}

const placements = readJson('content/books/1/parts/01-archaeology-and-method/placements.json');
expect(placements.range === '1.1–1.23', 'placement range is wrong');
expect(placements.notes.length === notes.length, 'not all notes are placed');
for (const noteId of placements.notes) {
  expect(noteIds.includes(noteId), `placement references unknown note ${noteId}`);
}

const visuals = readJson('content/visuals/visuals.json');
const maps = readJson('content/maps/maps.json');
for (const visual of visuals) {
  expect(fs.existsSync(path.join(root, visual.localPath)), `missing visual asset ${visual.localPath}`);
  if (fs.existsSync(path.join(root, visual.localPath))) {
    expect(sha256(visual.localPath) === visual.sha256, `visual hash mismatch ${visual.id}`);
  }
  expect(visual.publicPath.startsWith('/media/'), `visual ${visual.id} is not locally served`);
  expect(visual.alt.trim().length > 0 && visual.limitations.trim().length > 0, `visual ${visual.id} lacks alt text or limitations`);
}

for (const map of maps) {
  const mapLocalPath = `site/public${map.publicPath}`;
  expect(fs.existsSync(path.join(root, mapLocalPath)), `missing map asset ${mapLocalPath}`);
  if (fs.existsSync(path.join(root, mapLocalPath))) {
    expect(sha256(mapLocalPath) === map.sha256, `map hash mismatch ${map.id}`);
  }
  expect(map.uncertainty.trim().length > 0, `map ${map.id} lacks uncertainty statement`);
  expect(map.creditLine.trim().length > 0, `map ${map.id} lacks a credit line`);
}

const placedVisualIds = placements.visuals.map((placement) => placement.id);
const registeredVisualIds = [...visuals, ...maps].map((record) => record.id);
expect(
  placedVisualIds.length === registeredVisualIds.length,
  'placement registry does not include every visual and map',
);
for (const visualId of placedVisualIds) {
  expect(registeredVisualIds.includes(visualId), `placement references unknown visual ${visualId}`);
}

const requiredSiteAssets = [
  'site/public/og.png',
  'site/public/fonts/source-serif-4-latin.woff2',
  'site/public/fonts/source-serif-4-greek.woff2',
  'site/public/fonts/literata-latin.woff2',
  'site/public/fonts/atkinson-hyperlegible-next-latin.woff2',
  'site/public/fonts/OFL-Atkinson-Hyperlegible-Next.txt',
  'site/public/fonts/OFL-Literata.txt',
  'site/public/fonts/OFL-Source-Serif-4.txt',
];
for (const asset of requiredSiteAssets) {
  expect(fs.existsSync(path.join(root, asset)), `missing site asset ${asset}`);
}

const sourceModule = fs.readFileSync(path.join(root, 'site/lib/source.ts'), 'utf8');
const readerRoute = fs.readFileSync(path.join(root, 'site/app/book/1/part/1/page.tsx'), 'utf8');
expect(
  sourceModule.includes("../data/book-1.json"),
  'site source module is not linked to its generated deployment copy',
);
expect(
  sha256('site/data/book-1.json') === manifest.generatedFiles['books/book-1.json'],
  'site deployment copy does not match the deterministic Book I derivative',
);
expect(readerRoute.includes('sections={partOneSections}'), 'reader route does not render the complete pilot source range');

console.log(`source_artifacts=${Object.keys(expectedSourceHashes).length}`);
console.log(`sections_total=${allSectionIds.length}`);
console.log(`pilot_sections=${pilotSections.length}`);
console.log(`pilot_notes=${notes.length}`);
console.log(`visual_records=${visuals.length + maps.length}`);
console.log(`bibliography_records=${bibliography.length}`);
console.log(`validation_failures=${failures.length}`);

if (failures.length) {
  for (const failure of failures) console.error(`FAIL: ${failure}`);
  process.exitCode = 1;
}
