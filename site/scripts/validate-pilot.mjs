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

const expectedBookOneHash =
  '74b67a9d7f82548e53a3c9468cd5e61f77a9ea1e19a4a498e79c0296fd62f012';
const provenance = readJson('data/provenance.json');
const bookOne = readJson('data/book-1.json');
const bibliography = readJson('data/bibliography.json');
const notes = readJson('data/notes.json');
const visualRecords = readJson('data/visuals.json');
const maps = readJson('data/maps.json');

expect(sha256('data/book-1.json') === expectedBookOneHash, 'Book I source hash mismatch');
expect(
  provenance.files['book-1.json'].sha256 === expectedBookOneHash,
  'Book I provenance hash mismatch',
);
expect(bookOne.sections.length === 146, `expected 146 Book I sections, found ${bookOne.sections.length}`);

const pilotSections = bookOne.sections.slice(0, 23);
for (let index = 0; index < pilotSections.length; index += 1) {
  expect(pilotSections[index].id === `1.${index + 1}`, `pilot order fails at 1.${index + 1}`);
  expect(pilotSections[index].text.trim().length > 0, `empty source text at 1.${index + 1}`);
}

const bibliographyIds = new Set(bibliography.map((entry) => entry.id));
const pilotIds = new Set(pilotSections.map((section) => section.id));
expect(notes.length === 7, `expected 7 notes, found ${notes.length}`);
expect(new Set(notes.map((note) => note.id)).size === notes.length, 'note IDs are not unique');
for (const note of notes) {
  expect(pilotIds.has(note.section), `note ${note.id} has missing anchor ${note.section}`);
  expect(note.reviewStatus === 'pilot-unreviewed', `note ${note.id} lacks review state`);
  expect(note.thesis.trim().length > 0 && note.body.length > 0, `note ${note.id} lacks content`);
  for (const citation of note.citations) {
    expect(bibliographyIds.has(citation.key), `unresolved citation ${citation.key}`);
    expect(citation.locator.trim().length > 0, `empty citation locator in ${note.id}`);
  }
}

for (const visual of visualRecords) {
  const relativePath = visual.publicPath.replace(/^\//, 'public/');
  expect(fs.existsSync(path.join(root, relativePath)), `missing visual ${relativePath}`);
  if (fs.existsSync(path.join(root, relativePath))) {
    expect(sha256(relativePath) === visual.sha256, `visual hash mismatch ${visual.id}`);
  }
  expect(visual.alt.trim().length > 0 && visual.limitations.trim().length > 0, `incomplete visual record ${visual.id}`);
}

for (const map of maps) {
  const mapPath = map.publicPath.replace(/^\//, 'public/');
  expect(fs.existsSync(path.join(root, mapPath)), `missing map ${mapPath}`);
  if (fs.existsSync(path.join(root, mapPath))) {
    expect(sha256(mapPath) === map.sha256, `map hash mismatch ${map.id}`);
  }
  expect(map.uncertainty.trim().length > 0, `map ${map.id} lacks uncertainty statement`);
  expect(map.creditLine.trim().length > 0, `map ${map.id} lacks a credit line`);
}

const requiredAssets = [
  'public/og.png',
  'public/fonts/source-serif-4-latin.woff2',
  'public/fonts/source-serif-4-greek.woff2',
  'public/fonts/literata-latin.woff2',
  'public/fonts/atkinson-hyperlegible-next-latin.woff2',
  'public/fonts/OFL-Atkinson-Hyperlegible-Next.txt',
  'public/fonts/OFL-Literata.txt',
  'public/fonts/OFL-Source-Serif-4.txt',
];
for (const asset of requiredAssets) {
  expect(fs.existsSync(path.join(root, asset)), `missing site asset ${asset}`);
}

console.log(`book_one_sections=${bookOne.sections.length}`);
console.log(`pilot_sections=${pilotSections.length}`);
console.log(`pilot_notes=${notes.length}`);
console.log(`visual_records=${visualRecords.length + maps.length}`);
console.log(`bibliography_records=${bibliography.length}`);
console.log(`validation_failures=${failures.length}`);

if (failures.length) {
  for (const failure of failures) console.error(`FAIL: ${failure}`);
  process.exitCode = 1;
}
