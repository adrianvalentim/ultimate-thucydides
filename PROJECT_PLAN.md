# Ultimate Web Thucydides — Project Plan

Last updated: 2026-08-30

## Purpose of this document

This is the shared orientation document for every person or agent working on
the project. Read it before changing source text, editorial content, media,
maps, application code, or generated files.

The project will create a beautiful, free, static web edition of Thucydides'
*History of the Peloponnesian War*, using Richard Crawley's public-domain
English translation and enriching it with substantial modern scholarship,
historically relevant images, archaeological evidence, and purpose-built maps.

The work will proceed one book at a time. Books may be divided into coherent
narrative parts so that research and implementation can remain contextually
focused without losing project-wide consistency.

## Current phase

The current phase is **pilot validation and editorial calibration**.

The source foundation is complete, and a working vertical slice for Book I,
Part 1 now exists under `site/`. It renders all twenty-three sections from the
deterministic source layer with seven added scholarly notes, six images, and
seven maps. Search, typography controls, reading progress, light and dark
themes, responsive note placement, bibliography and method pages, and a
full-size map viewer are implemented.

This is a successful pilot, not a finished scholarly release. The seven notes
remain explicitly `pilot-unreviewed`; several research questions in the Part 1
dossier remain open; and the complete milestone still requires specialist
review and deliberate density calibration. Do not hand-edit generated Crawley
text or treat a successful application build as editorial acceptance.

## Pilot findings and revised house rules

The first pilot established several rules that should govern the rest of the
edition.

### Added prose must belong beside Crawley

Modern notes should be elegant, concise, and compatible in cadence with the
translation around them. Prefer firm nouns and verbs, economical transitions,
and direct statements of evidence and inference. Avoid generic AI prose:
inflated scene-setting, repeated thesis summaries, canned contrasts, vague
claims of complexity, and stock phrases such as “serves as,” “testament to,”
or “it is important to note.”

Stylistic sympathy must never obscure authorship. Modern prose remains visibly
labeled `Added`, stored outside the translation, and cited as modern
commentary. The aim is harmony without impersonation or false antiquarianism.

### Visual richness requires varied scale and placement

The initial sparse treatment did not provide enough visual rhythm. The pilot
now uses thirteen visual records:

| Kind | Count | Pilot treatment |
| --- | ---: | --- |
| Period objects | 5 | margin, half-column float, and full plate |
| Site photographs | 1 | paired archaeological comparison |
| Generated modern or interpretive maps | 4 | full plates at narrative pauses |
| Public-domain historical maps | 3 | margin and full-plate placements |

Future parts should use the same range of treatments: small marginal evidence,
half-column images around which the text may flow, paired comparisons, and
large plates. Visual density should feel generous, but no image is admitted
without a clear relation to the passage, a provenance record, and an account
of what it can and cannot prove.

### Maps require geographic and historiographic review

The first generated Aegean map was geographically wrong because un-clipped
world geometry closed across the local projection. A map is therefore not
validated merely because the generator ran or the SVG rendered. Every new map
must be rendered and checked for coastlines, islands, place positions, labels,
bounds, legends, and uncertainty conventions.

The corrected pilot combines clipped Natural Earth 1:10m geography with
Pleiades place records. Pleiades and AWMC should remain preferred sources for
ancient identifiers and geodata; Wikimedia Commons and institutional
collections are valuable sources for public-domain historical cartography.
Generated reference maps and dated historical maps serve different purposes
and must never be presented as the same kind of evidence. Historical maps are
acts in the history of interpretation: show their maker and date, retain their
original labels, and identify obsolete or conjectural geography in the
caption.

Maps should recur freely when the narrative changes theater or the reader
needs orientation again. “Many maps” means sustained geographic assistance,
not repeated decoration or unwarranted precision.

### Small maps must remain inspectable

A marginal map is useful only if its details can be read. Every small map must
open from a clear button into a full-screen viewer. The default view should fit
the available width and permit vertical scrolling; a native-resolution mode
should permit movement in both axes. Mouse wheel, trackpad, and touch scrolling
must work, and the viewer must retain visible close controls, Escape behavior,
and predictable focus return.

## Current source foundation

### Canonical source

The publication source of record is Project Gutenberg ebook 7142:

- Work: *The History of the Peloponnesian War*
- Author: Thucydides
- Translator: Richard Crawley
- Edition page: <https://www.gutenberg.org/ebooks/7142>
- Local provenance record: `source/project-gutenberg-7142/SOURCE.md`

The preserved source artifacts are immutable inputs:

| File | SHA-256 |
| --- | --- |
| `source/project-gutenberg-7142/pg7142.epub` | `c0705ae74f542935e70df8de9006cc583111942c8392982b4c4dfdb2dfb76550` |
| `source/project-gutenberg-7142/pg7142-h.zip` | `74e6fb00de85f81429f9e0cc90b9bad1b0d69cf7879fae6c00b275cc2ed71746` |
| `source/project-gutenberg-7142/pg7142.txt` | `b7df28eabde17b252e38e808c5d9c287ac69d9503e2958ba74bd316922963b14` |

Project Gutenberg states that this edition is public domain in the United
States and advises users elsewhere to check the law in their jurisdiction.
Keep that rights statement and the source provenance visible in the eventual
site.

### Supplied boundary guide

The original files in `books/` contain a numbered Crawley text with all 917
traditional section markers. They are retained as a boundary guide only.
Their prose is not the publication source of record.

### Deterministic derivatives

`scripts/split-gutenberg.py` uses the supplied files only to locate section
boundaries. Every emitted word and punctuation mark comes from the preserved
Gutenberg HTML archive.

Generated material lives under `derived/project-gutenberg-7142/`:

- `books/book-{1..8}.md`: readable book-level Markdown;
- `books/book-{1..8}.json`: structured section data for software;
- `book-1-parts/*.md`: the seven proposed Book I working parts;
- `manifest.json`: source hashes, boundary-guide hashes, generated-file
  hashes, section counts, and validation results.

Regeneration command:

```sh
python3 scripts/split-gutenberg.py \
  --source-zip source/project-gutenberg-7142/pg7142-h.zip \
  --boundary-dir books \
  --output-dir derived/project-gutenberg-7142
```

The generated baseline currently validates:

| Book | Sections |
| --- | ---: |
| I | 146 |
| II | 103 |
| III | 116 |
| IV | 135 |
| V | 116 |
| VI | 105 |
| VII | 87 |
| VIII | 109 |
| **Total** | **917** |

All eight books have complete normalized-token coverage of their Gutenberg
source. Book I's parts form a complete, ordered partition of sections
1.1–1.146.

### Public-domain reading companion library

`source/reading-companions/` preserves a curated research library of ten
historical companion sets: Arnold/Tiddeman, Forbes on Book I, Jowett, the
four-volume Smith Loeb, Cornford, Grundy, Bury, Jebb on the speeches, Lamb,
and Grote's Peloponnesian War volumes.

The collection follows United States public-domain policy at the user's
direction. Every exact retained edition was first published no later than
1923; later revised reprints are not accepted merely because the original
work is old. `CATALOG.json` records selection value, limits, and upstream URLs;
`manifest.json` fixes hashes, sizes, and PDF page counts. Validate it with:

```sh
python3 scripts/validate-reading-companions.py
```

These works are research leads and evidence for the history of Thucydidean
interpretation. They are not substitutes for current scholarship. Any claim
drawn from them must still pass the project's modern citation and uncertainty
standards.

## Non-negotiable editorial principles

### 1. Preserve Crawley mechanically

The translation is an immutable source layer. Do not silently modernize,
correct, abridge, rearrange, or paraphrase it.

If an apparent error warrants discussion, preserve the reading and attach a
clearly labeled editorial note. Any future decision to publish a corrected
reading must be explicit, documented, reversible, and separate from the source
field.

After any change to extraction or rendering, prove source fidelity again. Do
not rely on visual inspection alone.

### 2. Keep source and interventions separate

The site must distinguish at least four layers:

1. Crawley's translation;
2. modern scholarly commentary;
3. maps and geographic data;
4. visual evidence and its interpretation.

These layers should remain separate in both storage and presentation. Added
material must never look as if it were written by Thucydides or Crawley.

### 3. Every note must earn its place

A note qualifies only when it adds something a careful reader could not simply
infer from the passage. Strong notes may add:

- modern historical, archaeological, epigraphic, or material evidence;
- a consequential scholarly disagreement;
- political, institutional, military, economic, religious, or social context;
- an important geographic, logistical, or chronological implication;
- a Greek-language or translation issue that materially affects meaning;
- analysis of Thucydides' method, selection, framing, or rhetoric;
- a necessary correction to an obsolete assumption embedded in Crawley's era.

Reject notes that merely:

- paraphrase the passage;
- define an obvious word;
- summarize the narrative;
- supply trivia without interpretive value;
- moralize, force a modern analogy, or present speculation as fact.

Length is not the measure of substance. A note should be as concise as its
argument permits, but it must state its claim, why the claim matters, its
evidence, and any relevant uncertainty.

The house voice for added notes is restrained and Crawley-compatible: lucid,
compact, and slightly formal without needless archaism. Review prose for
formulaic AI phrasing as well as factual accuracy. A note that is sound but
stylistically alien to the book is not yet ready.

### 4. Substantiate modern claims

Every substantive modern claim needs a precise source. Prefer exact edition
and page references, DOI links, stable institutional URLs, excavation reports,
museum records, or durable dataset identifiers.

When scholarship disagrees, describe the disagreement and its evidentiary
basis instead of manufacturing a false consensus. Separate evidence from
inference and identify reconstructions as reconstructions.

Do not copy modern commentary from the previous Landmark Thucydides project or
from another copyrighted edition. Reuse only general workflow and architecture
lessons: immutable source text, separate apparatus layers, repeated maps,
stable anchors, and provenance-aware captions.

### 5. Treat visuals as evidence

Images are not decorative filler. Each visual must have a clear relationship
to the nearby passage and a caption that explains that relationship.

Always distinguish among:

- an object made in or near Thucydides' period;
- archaeological remains or an excavation photograph;
- a present-day landscape;
- a modern scholarly reconstruction;
- a historical map;
- a later artwork or act of reception.

Later art must never be silently presented as visual evidence for fifth-century
BCE reality.

Richness should come from evidence at several scales, not from a succession of
identical full-width illustrations. Use marginal, half-column, paired, and
plate layouts according to the function of the image and the rhythm of the
passage. A small object may be more useful beside the sentence it illuminates;
a landscape, comparative pair, or theater map may deserve a larger pause.

### 6. Make uncertainty visible

Ancient geography, force sizes, routes, identifications, dates, and
archaeological interpretations are often uncertain. Use direct prose and
visual conventions such as dashed routes, approximate areas, or confidence
labels rather than false precision.

## Intended reading experience

The interface should feel like a first-rate scholarly reading edition, not a
dashboard and not a marketing site.

### Desktop

- A restrained left rail for book, part, and section navigation.
- A central reading column approximately 65–72 characters wide.
- A right margin for collapsed scholarly note cards aligned with their
  passages.
- Images and maps placed at meaningful narrative pauses, with selected objects
  or historical maps in the margin and occasional half-column images around
  which the prose may flow; larger visual plates may span the reading column
  and margin.
- A slim, persistent toolbar for search, typography, and location.

A collapsed note should expose a title and one-sentence thesis. Expanding it
should reveal the complete note, citations, relevant visual material, and
related places or people. Readers must be able to collapse it again without
losing their location.

### Mobile

- One primary reading column.
- Marginal notes moved immediately beneath their anchored passage.
- Marginal maps moved beneath their passage without losing their full-size
  viewing action.
- The same collapsed/expanded model as desktop.
- Touch targets, focus order, and navigation designed for small screens rather
  than merely compressed from desktop.

### Reader capabilities

- Stable addresses such as `/book/1/part/2/#1.37`.
- Previous/next section and part navigation.
- Search across translation, notes, people, places, and captions.
- Search filters by book and content type.
- Three carefully selected, self-hosted reading fonts.
- Adjustable font size and a comfortable responsive line height.
- Device-local persistence for typography and reading progress.
- Keyboard navigation and screen-reader support.
- Clickable small maps with a scrollable full-screen viewer and a
  native-resolution option.
- Reduced-motion support and WCAG-compliant contrast.
- No account, database, tracker, cookie banner, or analytics by default.

## Current content and application architecture

The pilot has established the following working boundaries. Editorial content
remains framework-independent; `site/data/` is a generated application mirror,
not an authoring location.

```text
source/
  project-gutenberg-7142/       # immutable downloaded artifacts

derived/
  project-gutenberg-7142/       # deterministic generated source views

content/
  books/
    1/
      book.json
      dossier.md
      parts/
        01-archaeology-and-method/
          notes/
          placements.json
  bibliography/
  people/
  places/
  chronology/
  visuals/
  maps/

scripts/
  split-gutenberg.py
  sync-site-data.mjs
  validate-content.*
  build-search.*

site/
  app/                           # routes and shared styles
  components/                    # reader and interface primitives
  data/                          # generated mirror of canonical content
  public/
    media/                       # optimized web derivatives only
  scripts/                       # site preparation and validation
```

Source artifacts and generated source views should not be mixed with authored
editorial content.

### Note record

Each note should eventually carry:

- stable note ID;
- book and section anchor;
- title;
- one-sentence thesis;
- substantive body;
- note category;
- bibliography keys and exact locators;
- relevant people and place IDs;
- consensus, debated, or speculative status where relevant;
- author, reviewer, and review status;
- creation and revision dates.

### Visual record

Every image, map, or reconstruction should carry:

- stable visual ID;
- title and description;
- creator and creation date;
- holding institution or original publisher;
- canonical source URL;
- copyright or public-domain statement;
- license name and license URL;
- required credit line;
- record of crops, color changes, labels, or other modifications;
- local original and web-derivative checksums where retained;
- intrinsic width, height, and intended layout;
- alt text;
- interpretive caption;
- evidentiary limitations;
- book, part, and section placements.

Do not hotlink production images. Preserve source metadata, publish optimized
local derivatives, and keep archival originals or reproducible source records
separately from the deployed site.

### Map record

Maps should be generated as static, accessible assets. Pleiades is the
preferred starting point for ancient-place identifiers and coordinates;
Natural Earth can provide public-domain base geography, and AWMC data should
be evaluated when it supplies a stronger ancient-geographic layer. Record
dataset versions and attribution requirements. Clip source geometry to the
declared map bounds before projection, and inspect the rendered result rather
than trusting coordinate calculations alone.

Map layers may include:

- named places mentioned in the current passage;
- alliances or political control for a defined date;
- routes, campaigns, and naval movements;
- terrain, coastlines, passes, and distances that affect the narrative;
- uncertainty geometry and explanatory legends.

Repeat a useful map when the narrative returns to a theater. Do not require the
reader to remember a map encountered hundreds of sections earlier.

Historical maps belong in the same registry but must use a distinct type. A
historical map record should add creator, date, original publisher or holding
institution, canonical record, rights status, and a caption explaining its
historiographic value and limitations. Margin-map placements must support the
full-size, scrollable viewing interaction described above.

## Book-by-book working method

Each book is an independent editorial program with shared global registries.
Do not attempt to keep all eight books' research in one working context.

For each book:

1. Verify its generated source, section count, and source hash chain.
2. Produce a book dossier covering narrative units, chronology, people,
   places, institutions, major scholarly questions, archaeology, and visual
   opportunities.
3. Divide the book into coherent working parts only after reading its
   structure.
4. Research and annotate one part at a time.
5. Update global people, place, chronology, bibliography, and visual
   registries as the part develops.
6. Review the complete book for duplicated explanations, inconsistent names,
   contradictory claims, missing maps, and uneven note density.
7. Run source, citation, rights, accessibility, search, and build validation.
8. Publish the book only after the whole-book review passes.

Agent handoffs should include the current part dossier, open questions,
citations gathered, rejected candidates with reasons, asset provenance, and
validation results. Do not leave important reasoning only in chat history.

## Book I working partition

The current generated partition is:

| Part | Sections | Working title |
| --- | --- | --- |
| 1 | 1.1–1.23 | Archaeology and method |
| 2 | 1.24–1.55 | Epidamnus and Corcyra |
| 3 | 1.56–1.66 | Potidaea |
| 4 | 1.67–1.88 | Grievances, speeches, and the Spartan decision |
| 5 | 1.89–1.118 | The Pentecontaetia and the deeper cause |
| 6 | 1.119–1.138 | Final diplomacy, sacred curses, Pausanias, and Themistocles |
| 7 | 1.139–1.146 | Ultimatums and Pericles' response |

These are editorial work units and routes, not changes to Thucydides'
numbering. They may be revised if the Book I dossier demonstrates a stronger
narrative division, but any revision must still partition sections 1.1–1.146
completely, uniquely, and in order.

## First product milestone

The first complete milestone is **Book I, Part 1: sections 1.1–1.23**.

Pilot status: **functionally implemented; editorial review still open**. The
current slice contains the complete source text, seven substantial notes, six
images, and seven maps. The visual count is within the initial calibration;
the note count is intentionally below it because the first pass tested note
quality and voice before broadening coverage. The open questions in the Part 1
dossier should govern any further additions.

This unit is large enough to test the complete editorial and technical system:
historical method, Homeric evidence, settlement, seafaring, piracy, early
state formation, chronology, archaeology, maps, and the problem of comparing
literary claims with material remains.

The milestone includes:

- a finished desktop and mobile reading experience;
- stable section links and part navigation;
- search and typography controls;
- a complete Part 1 research dossier;
- substantial marginal notes with precise citations;
- period objects, site photographs, purpose-built maps, and clearly identified
  historical cartography;
- varied marginal, flowing, paired, and plate layouts;
- full-size, scrollable inspection of small maps;
- a bibliography and editorial-method page;
- complete media rights and provenance records;
- automated proof that the rendered Crawley text remains faithful;
- accessibility, responsive-layout, link, search, and static-build checks.

As an initial density calibration—not a quota—Part 1 may still reasonably grow
toward approximately 12–20 substantial notes and 8–15 visual items. The pilot
has shown that visual variety matters as much as count, and that seven strong,
well-placed notes are preferable to formulaic padding. Quality governs: remove
anything included merely to reach a number.

Do not build an empty generic shell first. The first meaningful preview should
use real sections, real note examples, a real map, and a properly licensed
visual so that the design is tested against the actual product.

## Technical direction established by the pilot

The working reader is a TypeScript and React application under `site/`, built
with Vinext and Vite for the Sites/Cloudflare runtime. It uses semantic HTML,
local structured content, self-hosted open-license fonts, and small client-side
features for search, notes, typography, progress, panels, and the map viewer.
No CMS, database, account system, or analytics service is required.

The established direction is:

- canonical source and editorial records remain outside the application and
  are synchronized deterministically into `site/data/`;
- content validation runs before each development or production build;
- interface controls use the existing accessible component primitives and
  Lucide icons;
- images and maps are local assets with recorded dimensions, hashes, rights,
  modifications, captions, and limitations;
- search remains local to the edition; a build-time index can replace the
  pilot index when the corpus grows;
- the output remains compatible with the configured Sites/Cloudflare build;
- publication is a separate, explicitly authorized step from local validation.

Retain this stack through Book I unless a demonstrated limitation justifies a
migration. Whatever the rendering framework, the content model and source
fidelity guarantees remain independent of it.

## Implementation phases

### Phase 0 — Source and project foundation

- Preserve and document the Gutenberg artifacts.
- Maintain deterministic splitting and validation.
- Establish source/editorial/media directory boundaries.
- Establish project-wide editorial, citation, and naming conventions.
- Decide the interface/commentary language and open-license policy.

Status: source preservation and deterministic splitting are complete; the
remaining licensing and publication governance decisions are open.

### Phase 1 — Book I, Part 1 vertical slice

- Produce the Part 1 dossier.
- Define note, bibliography, people, place, visual, and map schemas.
- Research and review representative real content.
- Build the reader around that content.
- Validate the complete vertical slice on desktop and mobile.

Status: the functional pilot is complete. Remaining work is specialist review,
resolution of the dossier's open research questions, interaction checks across
representative screen sizes, and the user's editorial acceptance of the
revised density and house voice.

### Phase 2 — Complete Book I

- Work through Parts 2–7 separately.
- Reuse global entities and avoid repeated basic explanations.
- Review note density and visual coverage across the whole book.
- Publish Book I as the first complete book release.

### Phase 3 — Books II–VIII

- Create a fresh dossier and part structure for each book.
- Reuse the stable reader and editorial system.
- Perform whole-book review and publication after each book.

### Phase 4 — Corpus completion

- Cross-book consistency review.
- Global chronology, people, places, maps, and bibliography.
- Final search tuning and navigation.
- Performance and accessibility audit across representative routes.
- Permanent credits, rights, methodology, and source pages.

## Validation gates

No part or book is complete until the relevant gates pass.

### Source integrity

- Preserved source hashes still match `SOURCE.md`.
- All 917 section IDs remain unique and ordered.
- Generated sections retain complete normalized-token coverage.
- Book I parts cover 1.1–1.146 exactly once and in order.
- No editorial content has entered a source-text field.

### Scholarship

- Every substantive claim has a precise citation.
- Every citation resolves to a bibliography record.
- Evidence and inference are separated.
- Disputed claims are represented as disputed.
- Notes add value beyond paraphrase or obvious explanation.
- Added prose is concise, Crawley-compatible, and free of formulaic AI
  phrasing while remaining visibly separate from the translation.
- Greek and translation commentary has been checked carefully.

### Visual rights and provenance

- Every published asset has a canonical source record.
- Copyright status and license terms have been checked per item.
- Required attribution is rendered.
- Crops and modifications are disclosed.
- Alt text and interpretive captions are complete.
- Reconstructions, present landscapes, later art, and ancient evidence are
  clearly distinguished.
- Production pages do not depend on third-party hotlinks.
- Generated maps have passed rendered geographic review: bounds, clipping,
  coastlines, islands, place positions, labels, legends, and uncertainty.
- Historical maps display their maker and date and are not presented as
  neutral reconstructions of antiquity.

### Product quality

- Stable section URLs and cross-links work.
- Search returns the correct passage and content type.
- Note expansion is keyboard- and touch-accessible.
- Focus returns predictably when overlays or panels close.
- Text reflows cleanly at narrow widths and enlarged font sizes.
- Contrast, headings, landmarks, and alt text are accessible.
- Images are responsive and lazy-loaded where appropriate.
- Small-map triggers are keyboard- and touch-accessible; the full-size viewer
  allows vertical movement in fitted mode and two-axis movement at native
  resolution.
- Static build, internal-link checks, and representative page checks pass.

## Open decisions

Resolve these with the user before the affected implementation work:

1. Will the interface and modern commentary be English-only, Portuguese-only,
   or bilingual?
2. May notes discuss and quote short portions of the ancient Greek when this
   materially clarifies or corrects Crawley?
3. What open license should apply to original commentary, maps, metadata, and
   code? A likely starting point is CC BY 4.0 for original editorial content
   and a permissive software license for code.

Until these are resolved, make reversible choices and do not encode an
unstated answer into large amounts of content or application architecture.

The publication-boundary decision was resolved on 2026-08-30: the source
repository is public so that its methods, provenance, generated layers, and
unfinished editorial judgments can be inspected. Deployment of the built
static edition remains a separate, explicitly authorized publication step.

The pilot has resolved the theme question: light and dark reading themes are
both implemented and should remain supported.

## Definition of success

The finished site should let a reader experience Crawley's Thucydides without
alteration while gaining a materially deeper understanding of geography,
institutions, war, evidence, and scholarly debate. It should be visually rich
without becoming decorative, academically serious without becoming opaque,
and technically simple enough to remain a fast, durable, freely hosted static
edition.
