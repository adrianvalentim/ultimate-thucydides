# Public-domain Thucydides reading companions

This collection preserves a deliberately small set of high-value historical
companions to Thucydides. It is organized for research and source comparison,
not as a body of current scholarship.

Downloaded: 2026-08-30

## Rights scope

The collection follows **United States public-domain policy**, at the user's
direction. Every exact edition retained here was first published no later than
1923. The U.S. Copyright Office states that all works published in the United
States before January 1, 1931 are in the public domain as of 2026.

- Authority: https://www.copyright.gov/circs/circ15a.pdf
- Jurisdiction warning: copyright status can differ outside the United States.
- Scan warning: do not substitute a later revised reprint merely because an
  earlier form of the work is public domain. The exact downloaded edition must
  be checked.

## What is here

| Work | Best use | Important limit |
| --- | --- | --- |
| Arnold and Tiddeman, 3 vols. | Full historical, geographical, philological commentary and maps | Mixed later editions (1868, 1882, 1890); many conclusions are obsolete |
| Forbes, *Thucydides Book I*, Part I | Deep Book I introduction, Greek text, and maps; especially useful for the current Book I milestone | This scan is Part I only, not the separate notes volume |
| Jowett, 2 vols. (1900) | Alternate English translation, inscription essay, geography note, and historical index | The 1900 revisers explicitly omitted Jowett's separate notes |
| Smith, Loeb, 4 vols. (1919-1923) | Facing Greek and English, compact introduction, maps, and passage comparison | Old translation and light apparatus; cite Thucydides by book and section |
| Cornford, *Thucydides Mythistoricus* (1907) | Influential challenge to a purely scientific reading of Thucydides; tragedy and narrative design | Strong, controversial thesis; use as an argument, not settled fact |
| Grundy, *Thucydides and the History of His Age* (1911) | Life, text, economics, strategy, topography, and sustained counterweight to Cornford | Early twentieth-century reconstruction; verify against modern work |
| Bury, *The Ancient Greek Historians* (1909) | Thucydides' historiography, speeches, composition, and comparison with Herodotus | Only part of the book concerns Thucydides |
| Jebb, “The Speeches of Thucydides” (in *Essays and Addresses*, 1907) | Focused analysis and complete table of the speeches | Relevant essay is pp. 359-445; the downloaded volume contains unrelated essays too |
| Lamb, *Clio Enthroned* (1914) | Prose form, rhetoric, drama, characterization, and style | Public domain here under the stated U.S. rule; not modern scholarship |
| Grote, *History of Greece*, vols. 6-8 | Continuous nineteenth-century narrative context for the war | Interpretive history, not a section-by-section commentary |

## Organization

```text
reading-companions/
  CATALOG.json                 # machine-readable selection and provenance
  manifest.json                # fixed file hashes, sizes, and PDF page counts
  apparatus/                   # translations, Greek text, indices, maps
  commentary/                  # section- or book-oriented commentary
  context/                     # continuous historical narrative
  studies/                     # historiography, rhetoric, method, interpretation
```

Each work has a `SOURCE.md` record. Internet Archive works retain the scan PDF
and the repository's OCR text. The OCR is a discovery aid only: it contains
recognition errors, especially in Greek, names, punctuation, and page headers.
Quote and cite from the scan, not from unverified OCR.

The Smith/Loeb PDFs come from Loebolus's public-domain collection. They were
visually checked against the first-edition sequence listed by Loebolus:
1919 (Books I-II), 1920 (III-IV), 1921 (V-VI), and 1923 (VII-VIII).

## How to use these in the project

1. Start with the Crawley section under study; do not replace the canonical
   translation with any companion text.
2. Use Arnold, Forbes, Jowett, and Smith to find older textual, geographic, and
   historical questions tied to the passage.
3. Use Cornford, Grundy, Bury, Jebb, and Lamb to identify interpretive problems
   and competing models.
4. Treat every factual claim as a research lead. Verify it with modern,
   precisely cited scholarship before it enters authored commentary.
5. Keep the companion's argument distinct from evidence and from the project's
   own inference.
6. Cite ancient passages by book and section; add the companion's volume and
   printed page when citing its own argument.

## Validation

From the project root:

```sh
python3 scripts/validate-reading-companions.py
```

The validator checks the expected file set, SHA-256 hashes, file signatures,
PDF page counts, EPUB ZIP integrity, and minimum text sizes. macOS `._*`
sidecars are ignored and should not be committed or treated as source files.
