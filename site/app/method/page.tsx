import type { Metadata } from 'next';

import { EditorialShell } from '@/components/editorial-shell';

export const metadata: Metadata = {
  title: 'Editorial method',
  description: 'Source boundaries, evidentiary standards, and pilot status for Ultimate Thucydides.',
};

export default function MethodPage() {
  return (
    <EditorialShell
      eyebrow="About this edition"
      title="Editorial method"
      introduction="The pilot is designed around one strict rule: Crawley’s translation and every modern intervention must remain mechanically and visibly separate."
    >
      <section>
        <p className="eyebrow">01 · Source</p>
        <h2>The translation is an immutable layer</h2>
        <p>Richard Crawley’s text comes from Project Gutenberg ebook 7142. The site imports sections 1.1–1.23 directly from the deterministic JSON derivative; it keeps no hand-edited publication copy. Line wrapping changes for the screen, but the words and punctuation do not.</p>
        <p>The preserved Gutenberg archive, plain text, and EPUB remain outside the app. Their recorded SHA-256 hashes and the complete 917-section manifest are the source chain against which future builds are checked.</p>
      </section>

      <section>
        <p className="eyebrow">02 · Apparatus</p>
        <h2>Notes must add evidence, not paraphrase</h2>
        <p>Each note begins with a one-sentence thesis and expands only when the reader asks. It must contribute a consequential linguistic point, material evidence, institutional context, geographic implication, or scholarly disagreement that cannot simply be inferred from the passage.</p>
        <p>The note prose keeps the economy, balance, and cadence of Crawley’s English so that the act of reading is not continually broken. Authorship is never blurred: every note remains boxed, labeled “Added,” cited, and stored outside the translation.</p>
        <p>Every pilot note has a stable ID, section anchor, category, status, exact locator, creation date, and review state. “Needs review” is deliberate: none of the seven notes should be mistaken for completed peer review.</p>
      </section>

      <section>
        <p className="eyebrow">03 · Visual evidence</p>
        <h2>What an image cannot prove belongs in its caption</h2>
        <p>The generated maps use clipped Natural Earth coastlines and Pleiades place records. Interpretive areas are dashed, representative points are not territories, and no route is drawn where the evidence does not justify one.</p>
        <p>Period objects, a site photograph, and public-domain atlas plates appear beside the passages they illuminate. Historical maps are evidence for the history of interpretation, not substitutes for modern archaeology. Every record states its source, rights, modifications, use, and limitations.</p>
      </section>

      <section>
        <p className="eyebrow">04 · Reader privacy</p>
        <h2>Preferences stay on the device</h2>
        <p>Typeface, text size, theme, and reading progress use device-local browser storage. The pilot has no account, database, tracker, analytics service, or cookie banner.</p>
      </section>

      <section>
        <p className="eyebrow">05 · Open decisions</p>
        <h2>Reversible choices in the pilot</h2>
        <p>The interface and commentary are English for this first slice; this does not settle whether the final edition will be bilingual. Dark mode is included as a low-cost accessibility feature. No original-content or code license has been asserted while the project’s licensing decision remains open.</p>
        <p>Source Serif 4, Literata, and Atkinson Hyperlegible Next are self-hosted under the SIL Open Font License. The social preview is an original pilot asset and should follow the project’s eventual media license.</p>
      </section>

      <aside className="method-callout">
        <p className="eyebrow">Current scope</p>
        <p>This remains a first vertical slice rather than the completed Book I, Part 1 milestone. It contains all 23 source sections, seven notes, six object or site images, and seven maps. The visual density now falls within the planned range; note density, rights review, and specialist editorial review remain unfinished.</p>
      </aside>
    </EditorialShell>
  );
}
