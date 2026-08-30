# Ultimate Thucydides

Ultimate Thucydides is a public development project for a free, static web
edition of Thucydides' *History of the Peloponnesian War*. It preserves Richard
Crawley's public-domain English translation as an immutable source layer and
places a clearly identified modern scholarly apparatus beside it: concise
commentary, maps, material and archaeological evidence, historical images,
bibliography, and explicit accounts of uncertainty.

The aim is not to replace Thucydides with a summary or silently modernize
Crawley. It is to make a demanding ancient work easier to navigate and richer
to study while keeping translation, modern interpretation, geographic data,
and visual evidence visibly and technically separate.

## Status

The project is in **pilot validation and editorial calibration**, not at a
finished scholarly release.

A working vertical slice covers Book I, sections 1.1-1.23. It currently
includes the complete source text for those sections, seven pilot scholarly
notes, six images, seven maps, search, reading-progress and typography
controls, light and dark themes, responsive note placement, bibliography and
method pages, and a full-size map viewer. The notes remain explicitly
`pilot-unreviewed`; specialist review, open research questions, interaction
testing, and editorial acceptance still stand between the pilot and a
publishable first part.

## What it is going to be

The completed edition is intended to include all eight books, developed and
reviewed one book at a time:

1. Complete Book I through seven coherent working parts.
2. Extend the established source, editorial, map, visual, and bibliography
   systems through Books II-VIII.
3. Review each completed book for source fidelity, citation quality, rights,
   accessibility, geographic accuracy, consistency, and performance before
   publication.
4. Finish with corpus-wide search, chronology, people and place registries,
   cross-book consistency review, permanent credits, and durable methodology
   and rights pages.

The final reading experience should feel like a serious scholarly edition,
not a dashboard: a calm central text, navigation by book/part/section,
passage-aligned notes, inspectable maps, varied evidence-rich images, stable
section URLs, local search, and accessible controls. It is designed to remain
fast and durable, with no account, database, tracker, cookie banner, or
analytics by default.

## Editorial commitments

- **Preserve Crawley mechanically.** Generated text is checked against fixed
  source artifacts; apparent errors are discussed in notes rather than
  silently rewritten.
- **Label every intervention.** Modern prose remains marked `Added` and stored
  outside the translation source.
- **Separate evidence from inference.** Disagreement, reconstruction, and
  uncertainty are named rather than flattened into false certainty.
- **Make notes earn their place.** Notes must contribute evidence, a real
  scholarly problem, or material context—not paraphrase the passage.
- **Treat visuals as evidence.** Every admitted image and map needs provenance,
  rights information, a passage-level purpose, and an account of its limits.
- **Keep the system reproducible.** Source hashes, deterministic derivatives,
  generated app data, and validators make the publication chain inspectable.

The fuller editorial and technical contract lives in
[`PROJECT_PLAN.md`](PROJECT_PLAN.md).

## Repository map

```text
source/   preserved public-domain inputs and provenance records
derived/  deterministic views of the Crawley source
content/  authored notes, bibliography, places, maps, and visual records
scripts/  extraction, synchronization, map generation, and validation
site/     the TypeScript/React reading application
```

`site/data/` is generated from the canonical records outside the app and
should not be edited by hand.

## Run the pilot locally

Requirements: Node.js 22.13 or newer and npm. Python 3 is also used by the
source and research-library tooling.

```sh
cd site
npm ci
npm run check
npm run dev
```

The application uses React, TypeScript, Vinext, and Vite, targeting the
configured Sites/Cloudflare static deployment workflow. The production build
refreshes the generated site data and validates the pilot content first.

From the repository root, the historical reading-companion collection has its
own integrity check:

```sh
python3 scripts/validate-reading-companions.py
```

## Sources and rights

The canonical translation source is [Project Gutenberg ebook
7142](https://www.gutenberg.org/ebooks/7142). Project Gutenberg identifies the
edition as public domain in the United States and advises readers elsewhere to
check the law in their jurisdiction. Preserved artifacts and exact hashes are
documented in
[`source/project-gutenberg-7142/SOURCE.md`](source/project-gutenberg-7142/SOURCE.md).

The historical companion library retains exact pre-1931 editions selected
under United States public-domain rules. Natural Earth geography is public
domain; fonts and individual visual assets retain their own recorded terms.
Public-domain and third-party status is item-specific and does not
automatically apply to original code, commentary, metadata, or maps in this
repository.

An open license for the project's original material has not yet been selected.
Public repository access is therefore not, by itself, a grant of reuse rights
for material that is not already public domain or separately licensed. This
will be resolved before a complete public edition is declared released.

## A note on trust

The pilot is public so its methods, sources, and unfinished judgments can be
inspected. Public does not mean finished: `pilot-unreviewed` material should be
read as work awaiting specialist and editorial review, not as settled
scholarship.
