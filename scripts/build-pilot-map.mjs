import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourcePath = path.join(
  root,
  'source/natural-earth-v5.1.2/ne_10m_land.geojson',
);
const placesPath = path.join(root, 'content/places/places.json');
const outputDir = path.join(root, 'site/public/media');

const land = JSON.parse(fs.readFileSync(sourcePath, 'utf8'));
const registeredPlaces = JSON.parse(fs.readFileSync(placesPath, 'utf8'));
const places = new Map(registeredPlaces.map((place) => [place.id, place]));

const width = 1100;
const height = 680;
const inset = 24;

const maps = [
  {
    filename: 'aegean-context.svg',
    title: 'The Aegean world of the Archaeology',
    description:
      'A modern reference map of the Aegean and the principal places invoked in Thucydides Book One, sections one through twenty-three.',
    bounds: { west: 19, east: 28.2, south: 34.2, north: 41.2 },
    placeIds: [
      'athens',
      'corinth',
      'mycenae',
      'sparta',
      'delos',
      'crete',
      'phthiotis',
      'troy',
    ],
    seaLabels: [
      { label: 'AEGEAN SEA', coordinates: [25.1, 38.15], rotate: -8 },
      { label: 'IONIAN SEA', coordinates: [20.3, 36.1] },
    ],
    legend: 'Ancient places · representative points',
  },
  {
    filename: 'minos-island-world.svg',
    title: 'Minos and the island world',
    description:
      'A map locating Crete, Delos, and the Cyclades, with a deliberately schematic area showing the island world over which Thucydides says Minos extended his rule.',
    bounds: { west: 22.1, east: 29.3, south: 34.2, north: 39.6 },
    placeIds: ['crete', 'delos', 'athens'],
    areas: [
      {
        center: [25.3, 37.05],
        radii: [1.65, 1.2],
        label: 'CYCLADES\nSCHEMATIC AREA',
        labelOffsetY: 58,
      },
    ],
    seaLabels: [{ label: 'AEGEAN SEA', coordinates: [27.35, 38.55], rotate: -8 }],
    legend: 'Dashed area is interpretive, not a frontier',
  },
  {
    filename: 'trojan-comparison.svg',
    title: 'The places in the Trojan comparison',
    description:
      'A map locating Mycenae, Sparta, Athens, and Troy, the places used in Thucydides’ comparison between visible cities and remembered power.',
    bounds: { west: 20.5, east: 27.6, south: 35.6, north: 41.1 },
    placeIds: ['mycenae', 'sparta', 'athens', 'troy'],
    seaLabels: [{ label: 'AEGEAN SEA', coordinates: [25.05, 38.45], rotate: -8 }],
    legend: 'Locations compared in sections 1.9–1.11 · no route shown',
  },
  {
    filename: 'early-naval-powers.svg',
    title: 'Early naval powers named by Thucydides',
    description:
      'A map locating Corinth, Corcyra, Samos, and Phocaea, the communities named in Thucydides’ account of early Greek fleets.',
    bounds: { west: 18.6, east: 28.2, south: 35.7, north: 40.2 },
    placeIds: ['corinth', 'corcyra', 'samos', 'phocaea'],
    seaLabels: [
      { label: 'IONIAN SEA', coordinates: [19.4, 37.25] },
      { label: 'AEGEAN SEA', coordinates: [24.6, 38.45], rotate: -8 },
    ],
    legend: 'Places named in section 1.13 · chronology remains debated',
  },
];

function project([longitude, latitude], bounds) {
  const drawableWidth = width - inset * 2;
  const drawableHeight = height - inset * 2;
  const x = inset + ((longitude - bounds.west) / (bounds.east - bounds.west)) * drawableWidth;
  const y = inset + ((bounds.north - latitude) / (bounds.north - bounds.south)) * drawableHeight;
  return [x, y];
}

function intersectVertical(start, end, longitude) {
  const ratio = (longitude - start[0]) / (end[0] - start[0]);
  return [longitude, start[1] + ratio * (end[1] - start[1])];
}

function intersectHorizontal(start, end, latitude) {
  const ratio = (latitude - start[1]) / (end[1] - start[1]);
  return [start[0] + ratio * (end[0] - start[0]), latitude];
}

function clipAgainst(points, isInside, intersection) {
  if (points.length === 0) return [];
  const output = [];
  let previous = points.at(-1);
  let previousInside = isInside(previous);

  for (const current of points) {
    const currentInside = isInside(current);
    if (currentInside !== previousInside) output.push(intersection(previous, current));
    if (currentInside) output.push(current);
    previous = current;
    previousInside = currentInside;
  }
  return output;
}

function clipRing(ring, bounds) {
  let points = ring;
  points = clipAgainst(
    points,
    ([longitude]) => longitude >= bounds.west,
    (start, end) => intersectVertical(start, end, bounds.west),
  );
  points = clipAgainst(
    points,
    ([longitude]) => longitude <= bounds.east,
    (start, end) => intersectVertical(start, end, bounds.east),
  );
  points = clipAgainst(
    points,
    ([, latitude]) => latitude >= bounds.south,
    (start, end) => intersectHorizontal(start, end, bounds.south),
  );
  points = clipAgainst(
    points,
    ([, latitude]) => latitude <= bounds.north,
    (start, end) => intersectHorizontal(start, end, bounds.north),
  );
  return points.length >= 3 ? points : [];
}

function ringPath(ring, bounds) {
  return ring
    .map((coordinate, index) => {
      const [x, y] = project(coordinate, bounds);
      return `${index === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ') + ' Z';
}

function buildLandPath(bounds) {
  return land.features
    .flatMap(({ geometry }) => {
      if (geometry.type === 'Polygon') return [geometry.coordinates];
      if (geometry.type === 'MultiPolygon') return geometry.coordinates;
      return [];
    })
    .map((polygon) =>
      polygon
        .map((ring) => clipRing(ring, bounds))
        .filter((ring) => ring.length >= 3)
        .map((ring) => ringPath(ring, bounds))
        .join(' '),
    )
    .filter(Boolean)
    .join(' ');
}

function gridLines(bounds) {
  const meridians = [];
  const parallels = [];
  for (let longitude = Math.ceil(bounds.west); longitude <= bounds.east; longitude += 2) {
    const [x] = project([longitude, bounds.south], bounds);
    meridians.push(`<line x1="${x.toFixed(1)}" y1="${inset}" x2="${x.toFixed(1)}" y2="${height - inset}" />`);
  }
  for (let latitude = Math.ceil(bounds.south); latitude <= bounds.north; latitude += 2) {
    const [, y] = project([bounds.west, latitude], bounds);
    parallels.push(`<line x1="${inset}" y1="${y.toFixed(1)}" x2="${width - inset}" y2="${y.toFixed(1)}" />`);
  }
  return `${meridians.join('')}${parallels.join('')}`;
}

function placeMarks(placeIds, bounds) {
  return placeIds
    .map((id) => {
      const place = places.get(id);
      if (!place) throw new Error(`Unknown map place: ${id}`);
      const [x, y] = project(place.coordinates, bounds);
      const placement = place.mapPlacement ?? {};
      const labelX = x + (placement.dx ?? 14);
      const labelY = y + (placement.dy ?? -14);
      const anchor = placement.anchor ?? 'start';
      return `<g class="place">
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" />
        <line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${labelX.toFixed(1)}" y2="${(labelY - 5).toFixed(1)}" />
        <text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="${anchor}">${escapeXml(place.label)}</text>
      </g>`;
    })
    .join('');
}

function areaMarks(areas = [], bounds) {
  return areas
    .map((area) => {
      const [cx, cy] = project(area.center, bounds);
      const [east] = project([area.center[0] + area.radii[0], area.center[1]], bounds);
      const [, south] = project([area.center[0], area.center[1] - area.radii[1]], bounds);
      const lines = area.label
        .split('\n')
        .map((line, index) => `<tspan x="${cx.toFixed(1)}" dy="${index === 0 ? 0 : 17}">${escapeXml(line)}</tspan>`)
        .join('');
      return `<g class="area">
        <ellipse cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" rx="${Math.abs(east - cx).toFixed(1)}" ry="${Math.abs(south - cy).toFixed(1)}" />
        <text x="${cx.toFixed(1)}" y="${(cy + (area.labelOffsetY ?? 0)).toFixed(1)}" text-anchor="middle">${lines}</text>
      </g>`;
    })
    .join('');
}

function seaLabels(labels = [], bounds) {
  return labels
    .map((item) => {
      const [x, y] = project(item.coordinates, bounds);
      const transform = item.rotate ? ` transform="rotate(${item.rotate} ${x.toFixed(1)} ${y.toFixed(1)})"` : '';
      return `<text class="sea-label" x="${x.toFixed(1)}" y="${y.toFixed(1)}"${transform}>${escapeXml(item.label)}</text>`;
    })
    .join('');
}

function escapeXml(value) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

function renderMap(config) {
  const landPath = buildLandPath(config.bounds);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" role="img" aria-labelledby="title description">
  <title id="title">${escapeXml(config.title)}</title>
  <desc id="description">${escapeXml(config.description)}</desc>
  <metadata>Natural Earth 5.1.2 1:10m land, public domain; Pleiades place records, CC BY 3.0; generated by Ultimate Thucydides.</metadata>
  <style>
    .frame { fill: none; stroke: #807564; stroke-width: 1; }
    .grid { stroke: #f4f0e7; stroke-width: 1; opacity: .42; }
    .land { fill: #ddd3c1; stroke: #807564; stroke-width: 1.05; fill-rule: evenodd; }
    .place circle { fill: #7e2f26; stroke: #fff8e9; stroke-width: 2; }
    .place line { stroke: #7e2f26; stroke-width: 1; opacity: .78; }
    .place text { fill: #29271f; font-family: Georgia, serif; font-size: 18px; font-weight: 600; paint-order: stroke; stroke: #f4f0e7; stroke-width: 4; stroke-linejoin: round; }
    .sea-label { fill: #4f6b70; font-family: Georgia, serif; font-size: 18px; letter-spacing: .1em; }
    .area ellipse { fill: #7e2f26; fill-opacity: .1; stroke: #7e2f26; stroke-width: 2; stroke-dasharray: 8 7; }
    .area text { fill: #703229; font-family: Arial, sans-serif; font-size: 12px; font-weight: 700; letter-spacing: .1em; paint-order: stroke; stroke: #f4f0e7; stroke-width: 3; }
    .legend-box { fill: #f4f0e7; fill-opacity: .9; stroke: #b9ad97; }
    .legend-text { fill: #4f4a41; font-family: Arial, sans-serif; font-size: 11px; letter-spacing: .04em; }
  </style>
  <rect width="${width}" height="${height}" fill="#aebfc0" />
  <g class="grid">${gridLines(config.bounds)}</g>
  <path class="land" d="${landPath}" />
${areaMarks(config.areas, config.bounds)}
${seaLabels(config.seaLabels, config.bounds)}
${placeMarks(config.placeIds, config.bounds)}
  <g transform="translate(42 ${height - 55})">
    <rect class="legend-box" x="0" y="0" width="${Math.min(520, config.legend.length * 6.6 + 28).toFixed(0)}" height="28" />
    <text class="legend-text" x="14" y="18">${escapeXml(config.legend)}</text>
  </g>
  <rect class="frame" x="${inset}" y="${inset}" width="${width - inset * 2}" height="${height - inset * 2}" />
</svg>
`;
}

fs.mkdirSync(outputDir, { recursive: true });
for (const config of maps) {
  const outputPath = path.join(outputDir, config.filename);
  fs.writeFileSync(outputPath, renderMap(config));
  console.log(`Wrote ${path.relative(root, outputPath)}`);
}
