import type { Metadata } from 'next';
import { ExternalLink } from 'lucide-react';

import { EditorialShell } from '@/components/editorial-shell';
import { bibliography, maps, visuals } from '@/lib/content';

export const metadata: Metadata = {
  title: 'Bibliography & credits',
  description: 'Sources, datasets, rights, and credits for the Ultimate Thucydides pilot.',
};

export default function BibliographyPage() {
  return (
    <EditorialShell
      eyebrow="Sources and provenance"
      title="Bibliography & credits"
      introduction="Every modern claim in the pilot resolves to one of these records. Citations in the reader add the exact pages or record fields used."
    >
      <ol className="bibliography-list">
        {bibliography.map((entry, index) => (
          <li id={entry.id} key={entry.id} className="scroll-mt-24">
            <span className="bibliography-number">{String(index + 1).padStart(2, '0')}</span>
            <div>
              <p className="eyebrow">{entry.type.replaceAll('-', ' ')}</p>
              <h2>{entry.title}</h2>
              <p>{formatEntry(entry)}</p>
              <a href={entry.url} target="_blank" rel="noreferrer">Open source record <ExternalLink className="size-3" /></a>
            </div>
          </li>
        ))}
      </ol>

      <section>
        <p className="eyebrow">Visual evidence</p>
        <h2>Objects and archaeological photography</h2>
        <div className="media-credit-list">
          {visuals.map((visual) => (
            <article key={visual.id}>
              <h3>{visual.title}</h3>
              <p>{visual.creditLine}</p>
              <p>{visual.modifications}</p>
              <a href={visual.canonicalUrl} target="_blank" rel="noreferrer">Open source record <ExternalLink className="size-3" /></a>
            </article>
          ))}
        </div>
      </section>

      <section>
        <p className="eyebrow">Cartography</p>
        <h2>Generated and historical maps</h2>
        <div className="media-credit-list">
          {maps.map((map) => (
            <article key={map.id}>
              <h3>{map.title}</h3>
              <p>{map.creditLine}</p>
              <p>{map.modifications}</p>
              {map.canonicalUrl ? (
                <a href={map.canonicalUrl} target="_blank" rel="noreferrer">Open source record <ExternalLink className="size-3" /></a>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      <section>
        <p className="eyebrow">Typography</p>
        <h2>Self-hosted reading fonts</h2>
        <p>Source Serif 4, Literata, and Atkinson Hyperlegible Next are distributed under the SIL Open Font License 1.1. Their license texts ship beside the local font files.</p>
      </section>
    </EditorialShell>
  );
}

function formatEntry(entry: (typeof bibliography)[number]) {
  return [
    entry.author,
    entry.year ? `(${entry.year})` : entry.date,
    entry.containerTitle ? `In ${entry.containerTitle}` : undefined,
    entry.editors ? `ed. ${entry.editors}` : undefined,
    entry.publisher,
    entry.pages ? `pp. ${entry.pages}` : undefined,
    entry.translator ? `trans. ${entry.translator}` : undefined,
    entry.edition,
    entry.identifier,
    entry.objectNumber ? `Object ${entry.objectNumber}` : undefined,
    entry.version ? `version ${entry.version}` : undefined,
    entry.doi ? `DOI ${entry.doi}` : undefined,
    entry.license,
  ]
    .filter(Boolean)
    .join('. ')
    .concat('.');
}
