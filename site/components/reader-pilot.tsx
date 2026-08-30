'use client';

import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  Search,
  Sun,
  Type,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { Fragment, useEffect, useMemo, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from '@/components/ui/collapsible';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Slider } from '@/components/ui/slider';
import type {
  BibliographyEntry,
  MapRecord,
  ScholarlyNote,
  VisualRecord,
} from '@/lib/content';
import type { SourceSection } from '@/lib/source';

type ReaderFont = 'source' | 'literata' | 'atkinson';
type SearchFilter = 'all' | 'translation' | 'note' | 'visual';

type SearchResult = {
  id: string;
  section: string;
  type: Exclude<SearchFilter, 'all'>;
  title: string;
  excerpt: string;
};

const parts = [
  ['1', 'Archaeology and method', '1.1–1.23'],
  ['2', 'Epidamnus and Corcyra', '1.24–1.55'],
  ['3', 'Potidaea', '1.56–1.66'],
  ['4', 'Grievances and decision', '1.67–1.88'],
  ['5', 'The Pentecontaetia', '1.89–1.118'],
  ['6', 'Final diplomacy', '1.119–1.138'],
  ['7', 'Pericles’ response', '1.139–1.146'],
] as const;

const fontChoices: { id: ReaderFont; label: string; description: string }[] = [
  { id: 'source', label: 'Source Serif 4', description: 'Measured and classical' },
  { id: 'literata', label: 'Literata', description: 'Open and bookish' },
  { id: 'atkinson', label: 'Atkinson', description: 'Maximum distinction' },
];

export function ReaderPilot({
  sections,
  notes,
  bibliography,
  visuals,
  maps,
}: {
  sections: SourceSection[];
  notes: ScholarlyNote[];
  bibliography: BibliographyEntry[];
  visuals: VisualRecord[];
  maps: MapRecord[];
}) {
  const [activeSection, setActiveSection] = useState('1.1');
  const [resumeSection, setResumeSection] = useState<string | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchFilter>('all');
  const [readerFont, setReaderFont] = useState<ReaderFont>('source');
  const [fontSize, setFontSize] = useState(19);
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [settingsReady, setSettingsReady] = useState(false);
  const [activeMap, setActiveMap] = useState<MapRecord | null>(null);

  const notesBySection = useMemo(() => {
    const grouped = new Map<string, ScholarlyNote[]>();
    for (const note of notes) {
      const current = grouped.get(note.section) ?? [];
      current.push(note);
      grouped.set(note.section, current);
    }
    return grouped;
  }, [notes]);

  const bibliographyById = useMemo(
    () => new Map(bibliography.map((entry) => [entry.id, entry])),
    [bibliography],
  );

  const searchResults = useMemo<SearchResult[]>(() => {
    const normalized = query.trim().toLocaleLowerCase();
    if (normalized.length < 2) return [];

    const translationResults: SearchResult[] = sections
      .filter((section) => section.text.toLocaleLowerCase().includes(normalized))
      .map((section) => ({
        id: section.id,
        section: section.id,
        type: 'translation',
        title: `Section ${section.id}`,
        excerpt: excerptAround(section.text, normalized),
      }));

    const noteResults: SearchResult[] = notes
      .filter((note) =>
        [note.title, note.thesis, ...note.body]
          .join(' ')
          .toLocaleLowerCase()
          .includes(normalized),
      )
      .map((note) => ({
        id: note.id,
        section: note.section,
        type: 'note',
        title: note.title,
        excerpt: excerptAround(`${note.thesis} ${note.body.join(' ')}`, normalized),
      }));

    const visualResults: SearchResult[] = [
      ...maps.map((map) => ({
        id: map.id,
        section: map.placements[0]?.afterSection ?? '1.1',
        type: 'visual',
        title: map.title,
        excerpt: `${map.description} ${map.caption}`,
      })),
      ...visuals.map((visual) => ({
        id: visual.id,
        section: visual.placements[0]?.afterSection ?? '1.1',
        type: 'visual',
        title: visual.title,
        excerpt: `${visual.description} ${visual.caption}`,
      })),
    ].filter((item) =>
      `${item.title} ${item.excerpt}`.toLocaleLowerCase().includes(normalized),
    ) as SearchResult[];

    return [...translationResults, ...noteResults, ...visualResults]
      .filter((result) => filter === 'all' || result.type === filter)
      .slice(0, 20);
  }, [filter, maps, notes, query, sections, visuals]);

  useEffect(() => {
    let savedFont: ReaderFont | undefined;
    let savedSize: number | undefined;
    let savedTheme: 'light' | 'dark' | undefined;
    let savedProgress: string | null = null;
    try {
      const savedSettings = window.localStorage.getItem('ultimate-thucydides-settings');
      if (savedSettings) {
        const parsed = JSON.parse(savedSettings) as {
          font?: ReaderFont;
          size?: number;
          theme?: 'light' | 'dark';
        };
        if (parsed.font && fontChoices.some((font) => font.id === parsed.font)) {
          savedFont = parsed.font;
        }
        if (parsed.size && parsed.size >= 16 && parsed.size <= 25) {
          savedSize = parsed.size;
        }
        if (parsed.theme === 'dark' || parsed.theme === 'light') {
          savedTheme = parsed.theme;
          document.documentElement.classList.toggle('dark', parsed.theme === 'dark');
        }
      }
      savedProgress = window.localStorage.getItem('ultimate-thucydides-progress');
    } catch {
      // Device-local preferences are optional; reading remains fully functional.
    }
    queueMicrotask(() => {
      if (savedFont) setReaderFont(savedFont);
      if (savedSize) setFontSize(savedSize);
      if (savedTheme) setTheme(savedTheme);
      if (savedProgress && sections.some((section) => section.id === savedProgress)) {
        setResumeSection(savedProgress);
      }
      setSettingsReady(true);
    });
  }, [sections]);

  useEffect(() => {
    if (!settingsReady) return;
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem(
      'ultimate-thucydides-settings',
      JSON.stringify({ font: readerFont, size: fontSize, theme }),
    );
  }, [fontSize, readerFont, settingsReady, theme]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (!visible) return;
        const id = visible.target.id;
        setActiveSection(id);
        try {
          window.localStorage.setItem('ultimate-thucydides-progress', id);
        } catch {
          // Progress persistence is optional.
        }
      },
      { rootMargin: '-18% 0px -68% 0px', threshold: 0 },
    );

    const sectionElements = sections
      .map((section) => document.getElementById(section.id))
      .filter((element): element is HTMLElement => Boolean(element));
    sectionElements.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [sections]);

  const activeIndex = sections.findIndex((section) => section.id === activeSection);
  const progress = ((Math.max(activeIndex, 0) + 1) / sections.length) * 100;

  return (
    <div
      className="reader-app min-h-screen bg-[var(--background)] text-[var(--foreground)]"
      data-reader-font={readerFont}
      style={{ '--reader-size': `${fontSize}px` } as React.CSSProperties}
    >
      <header className="reader-toolbar sticky top-0 z-40 border-b bg-[color:var(--toolbar)] backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1480px] items-center gap-2 px-3 sm:px-5">
          <MobileNavigation sections={sections} activeSection={activeSection} />
          <a className="hidden items-center gap-2.5 sm:flex" href="#reader-top" aria-label="Ultimate Thucydides">
            <span className="grid size-7 place-items-center rounded-full border border-[var(--rule)] text-[var(--primary)]">
              <BookOpen className="size-3.5" />
            </span>
            <span className="font-[family-name:var(--reader-font)] text-[15px] font-semibold tracking-[0.01em]">Ultimate Thucydides</span>
          </a>

          <div className="mx-1 hidden h-5 w-px bg-[var(--border)] sm:block" />
          <a className="truncate text-xs text-[var(--ink-soft)] hover:text-[var(--foreground)]" href="#reader-top">
            Book I <span aria-hidden="true">·</span> Archaeology and method
          </a>

          <div className="ml-auto flex items-center gap-0.5">
            <SearchPanel
              open={searchOpen}
              setOpen={setSearchOpen}
              query={query}
              setQuery={setQuery}
              filter={filter}
              setFilter={setFilter}
              results={searchResults}
            />
            <TypographyPanel
              readerFont={readerFont}
              setReaderFont={setReaderFont}
              fontSize={fontSize}
              setFontSize={setFontSize}
              theme={theme}
              setTheme={setTheme}
            />
          </div>
        </div>
        <div className="h-px bg-[var(--border)]">
          <div className="h-full bg-[var(--primary)] transition-[width]" style={{ width: `${progress}%` }} />
        </div>
      </header>

      <div id="reader-top" className="mx-auto grid max-w-[1480px] grid-cols-1 md:grid-cols-[218px_minmax(0,1fr)]">
        <DesktopNavigation sections={sections} activeSection={activeSection} />

        <main className="min-w-0 px-5 pb-24 pt-11 sm:px-8 lg:px-12 xl:px-16">
          <div className="reader-grid mb-14 border-b border-[var(--rule)] pb-9">
            <div>
              <p className="eyebrow">Book I · Part 1 of 7</p>
              <h1 className="mt-4 max-w-2xl font-[family-name:var(--reader-font)] text-[clamp(2.65rem,6vw,5.7rem)] leading-[.94] font-medium tracking-[-0.045em]">
                Archaeology<br className="hidden sm:block" /> and method
              </h1>
              <p className="mt-6 max-w-[62ch] text-sm leading-6 text-[var(--ink-soft)]">
                Thucydides reconstructs the growth of Greek power, then explains how he will distinguish report from evidence. Crawley’s translation appears unchanged; every modern intervention is labeled.
              </p>
              <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--muted-foreground)]">
                <span>23 sections</span>
                <span>7 pilot notes</span>
                <span>{visuals.length + maps.length} visual records</span>
              </div>
              {resumeSection && resumeSection !== '1.1' ? (
                <a className="mt-7 inline-flex items-center gap-2 border-b border-[var(--primary)] pb-1 text-xs font-semibold text-[var(--primary)]" href={`#${resumeSection}`}>
                  Resume at {resumeSection} <ChevronRight className="size-3.5" />
                </a>
              ) : null}
            </div>
            <aside className="part-intro-card mt-9 xl:mt-0">
              <p className="eyebrow">Pilot status</p>
              <p className="mt-3 font-[family-name:var(--reader-font)] text-xl leading-snug">A working vertical slice, built to test source fidelity, scholarly separation, and reading rhythm.</p>
              <p className="mt-4 text-xs leading-5 text-[var(--ink-soft)]">Notes are explicitly unreviewed. The finished milestone will require specialist review and denser visual evidence.</p>
            </aside>
          </div>

          <article aria-label="Richard Crawley translation">
            {sections.map((section) => {
              const sectionNotes = notesBySection.get(section.id) ?? [];
              const sectionVisuals = visuals.filter((visual) =>
                visual.placements.some((placement) => placement.afterSection === section.id),
              );
              const marginVisuals = sectionVisuals.filter(
                (visual) => visual.layout === 'margin',
              );
              const inlineVisuals = sectionVisuals.filter(
                (visual) => visual.layout === 'float-right',
              );
              const pairedVisuals = sectionVisuals.filter(
                (visual) => visual.layout === 'pair',
              );
              const plateVisuals = sectionVisuals.filter(
                (visual) => visual.layout === 'plate',
              );
              const sectionMaps = maps.filter((map) =>
                map.placements.some((placement) => placement.afterSection === section.id),
              );
              const marginMaps = sectionMaps.filter((map) => map.layout === 'margin');
              const plateMaps = sectionMaps.filter((map) => map.layout === 'plate');
              const hasMargin =
                sectionNotes.length > 0 || marginVisuals.length > 0 || marginMaps.length > 0;
              return (
                <Fragment key={section.id}>
                  <section id={section.id} className="reader-grid scroll-mt-24 pb-12">
                    <div className="source-passage">
                      <div className="section-marker">
                        <a href={`#${section.id}`} aria-label={`Permanent link to section ${section.id}`}>{section.id}</a>
                        <span />
                        <span>Crawley</span>
                      </div>
                      {inlineVisuals.map((visual) => (
                        <InlineVisual key={visual.id} visual={visual} />
                      ))}
                      <div className="source-text">
                        {section.text.split('\n\n').map((paragraph, index) => (
                          <p key={`${section.id}-${index}`}>{paragraph.replaceAll('\n', ' ')}</p>
                        ))}
                      </div>
                    </div>
                    {hasMargin ? (
                      <aside className="note-stack" aria-label={`Added material for section ${section.id}`}>
                        {sectionNotes.map((note) => (
                          <ScholarlyNoteCard key={note.id} note={note} bibliography={bibliographyById} />
                        ))}
                        {marginVisuals.map((visual) => (
                          <MarginVisualCard key={visual.id} visual={visual} />
                        ))}
                        {marginMaps.map((map) => (
                          <MarginMapCard
                            key={map.id}
                            map={map}
                            onOpen={() => setActiveMap(map)}
                          />
                        ))}
                      </aside>
                    ) : null}
                  </section>
                  {pairedVisuals.length > 0 ? (
                    <VisualPairPlate visuals={pairedVisuals} />
                  ) : null}
                  {plateVisuals.map((visual) => (
                    <ObjectPlate key={visual.id} visual={visual} />
                  ))}
                  {plateMaps.map((map) => (
                    <MapPlate key={map.id} map={map} />
                  ))}
                </Fragment>
              );
            })}
          </article>

          <nav aria-label="Part navigation" className="reader-grid mt-8 border-t border-[var(--rule)] pt-8">
            <a href="#reader-top" className="group flex items-center gap-3 text-sm">
              <span className="grid size-9 place-items-center border border-[var(--rule)] group-hover:border-[var(--primary)]"><ChevronLeft className="size-4" /></span>
              <span><span className="block text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--muted-foreground)]">Beginning</span>Part introduction</span>
            </a>
            <div className="mt-6 text-left opacity-55 xl:mt-0 xl:text-right" aria-disabled="true">
              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--muted-foreground)]">Next · planned</span>
              <span className="mt-1 block font-[family-name:var(--reader-font)] text-lg">Epidamnus and Corcyra</span>
            </div>
          </nav>

          <footer className="reader-grid mt-16 border-t pt-8 text-xs leading-5 text-[var(--muted-foreground)]">
            <p>Richard Crawley translation from Project Gutenberg ebook 7142. Public domain in the United States; readers elsewhere should check local law.</p>
            <p className="mt-4 xl:mt-0 xl:text-right"><Link className="underline underline-offset-4 hover:text-[var(--foreground)]" href="/method">Editorial method</Link> · <Link className="underline underline-offset-4 hover:text-[var(--foreground)]" href="/bibliography">Bibliography & credits</Link></p>
          </footer>
        </main>
      </div>
      <MapViewer
        key={activeMap?.id ?? 'closed-map-viewer'}
        map={activeMap}
        onClose={() => setActiveMap(null)}
      />
    </div>
  );
}

function DesktopNavigation({
  sections,
  activeSection,
}: {
  sections: SourceSection[];
  activeSection: string;
}) {
  return (
    <aside className="sticky top-[3.55rem] hidden h-[calc(100vh-3.55rem)] overflow-y-auto border-r bg-[var(--rail)]/60 px-5 py-7 md:block">
      <p className="eyebrow">Contents</p>
      <div className="mt-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--foreground)]">Book I</p>
        <p className="mt-1 text-xs leading-5 text-[var(--ink-soft)]">The causes of the war</p>
      </div>
      <nav className="mt-6" aria-label="Book I parts">
        {parts.map(([number, title, range]) => (
          <a
            key={number}
            href={number === '1' ? '#reader-top' : undefined}
            aria-disabled={number !== '1'}
            className={`grid grid-cols-[22px_1fr] gap-2 border-l py-2.5 pl-3 ${number === '1' ? 'border-[var(--primary)] text-[var(--foreground)]' : 'border-[var(--border)] text-[var(--muted-foreground)] opacity-62'}`}
          >
            <span className="text-[10px] font-bold">{number}</span>
            <span><span className="block text-xs leading-4">{title}</span><span className="mt-0.5 block text-[9px] tracking-wide">{range}</span></span>
          </a>
        ))}
      </nav>
      <p className="eyebrow mt-8">Sections</p>
      <nav aria-label="Sections 1.1 through 1.23" className="mt-4 grid grid-cols-4 gap-1.5">
        {sections.map((section) => (
          <a
            key={section.id}
            href={`#${section.id}`}
            aria-current={activeSection === section.id ? 'location' : undefined}
            className={`grid h-8 place-items-center border text-[10px] tabular-nums transition-colors ${activeSection === section.id ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--rule)]'}`}
          >
            {section.number}
          </a>
        ))}
      </nav>
      <div className="mt-8 border-t pt-5 text-[11px] leading-5 text-[var(--ink-soft)]">
        <Link className="block hover:text-[var(--primary)]" href="/method">Editorial method</Link>
        <Link className="block hover:text-[var(--primary)]" href="/bibliography">Bibliography & credits</Link>
      </div>
    </aside>
  );
}

function MobileNavigation({
  sections,
  activeSection,
}: {
  sections: SourceSection[];
  activeSection: string;
}) {
  return (
    <Sheet>
      <SheetTrigger
        render={<Button variant="ghost" size="icon" className="md:hidden" aria-label="Open contents" />}
      >
        <Menu />
      </SheetTrigger>
      <SheetContent side="left" className="w-[min(88vw,360px)] gap-0 bg-[var(--popover)]">
        <SheetHeader className="border-b px-5 py-5">
          <SheetTitle className="font-[family-name:var(--reader-font)] text-xl">Book I</SheetTitle>
          <SheetDescription>Archaeology and method · 1.1–1.23</SheetDescription>
        </SheetHeader>
        <div className="overflow-y-auto px-5 py-6">
          <p className="eyebrow">Sections</p>
          <nav aria-label="Sections" className="mt-4 grid grid-cols-4 gap-2">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                aria-current={activeSection === section.id ? 'location' : undefined}
                className={`grid h-10 place-items-center border text-xs ${activeSection === section.id ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)]'}`}
              >
                {section.number}
              </a>
            ))}
          </nav>
          <div className="mt-8 border-t pt-5 text-sm leading-9">
            <Link className="block" href="/method">Editorial method</Link>
            <Link className="block" href="/bibliography">Bibliography & credits</Link>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function ScholarlyNoteCard({
  note,
  bibliography,
}: {
  note: ScholarlyNote;
  bibliography: Map<string, BibliographyEntry>;
}) {
  return (
    <Collapsible id={note.id} className="scholarly-note scroll-mt-24" data-scholarship="true">
      <CollapsibleTrigger className="group w-full px-4 py-4 text-left sm:px-5">
        <div className="flex items-center gap-2">
          <span className="eyebrow">Added · {note.category.replaceAll('-', ' ')}</span>
          <ChevronDown className="ml-auto size-4 text-[var(--muted-foreground)] transition-transform group-aria-expanded:rotate-180" />
        </div>
        <h2 className="mt-2 font-[family-name:var(--reader-font)] text-xl leading-tight font-semibold">{note.title}</h2>
        <p className="mt-2 text-xs leading-5 text-[var(--ink-soft)]">{note.thesis}</p>
      </CollapsibleTrigger>
      <CollapsibleContent className="border-t px-4 pb-5 pt-4 sm:px-5">
        <div className="space-y-3 text-sm leading-6 text-[var(--ink-soft)]">
          {note.body.map((paragraph) => <p key={paragraph.slice(0, 36)}>{paragraph}</p>)}
        </div>
        <div className="mt-5 flex flex-wrap gap-1.5">
          <Badge variant="outline" className="rounded-sm text-[9px] uppercase tracking-wide">{note.status}</Badge>
          <Badge variant="outline" className="rounded-sm text-[9px] uppercase tracking-wide">Needs review</Badge>
        </div>
        <div className="mt-5 border-t pt-4">
          <p className="eyebrow">Sources</p>
          <ol className="mt-2 space-y-2 text-[11px] leading-4 text-[var(--ink-soft)]">
            {note.citations.map((citation) => {
              const entry = bibliography.get(citation.key);
              return (
                <li key={`${citation.key}-${citation.locator}`}>
                  <Link className="underline decoration-[var(--rule)] underline-offset-2 hover:text-[var(--primary)]" href={`/bibliography#${citation.key}`}>
                    {entry?.author ?? citation.key}, {citation.locator}
                  </Link>
                </li>
              );
            })}
          </ol>
        </div>
      </CollapsibleContent>
    </Collapsible>
  );
}

function MapPlate({ map }: { map: MapRecord }) {
  return (
    <figure id={map.id} className="visual-plate scroll-mt-24">
      <div className="map-image-wrap">
        <Image
          src={map.publicPath}
          alt={map.alt}
          loading="lazy"
          width={map.width}
          height={map.height}
          unoptimized={map.publicPath.endsWith('.svg')}
          className="block h-auto w-full"
        />
      </div>
      <figcaption className="visual-caption">
        <p className="eyebrow">Added · {mapKindLabel(map)}</p>
        <h2>{map.title}</h2>
        <p>{map.caption}</p>
        <p className="visual-limit">Limit: {map.uncertainty}</p>
        {map.canonicalUrl ? (
          <a className="visual-credit inline-flex items-center gap-1 underline underline-offset-3" href={map.canonicalUrl} target="_blank" rel="noreferrer">
            {map.creditLine} <ExternalLink className="size-3" />
          </a>
        ) : (
          <p className="visual-credit">{map.creditLine}</p>
        )}
      </figcaption>
    </figure>
  );
}

function ObjectPlate({ visual }: { visual: VisualRecord }) {
  return (
    <figure id={visual.id} className="visual-plate object-plate scroll-mt-24">
      <div className="object-image-wrap" style={{ aspectRatio: `${visual.width} / ${visual.height}` }}>
        <Image src={visual.publicPath} alt={visual.alt} loading="lazy" width={visual.width} height={visual.height} className="block h-full w-full object-contain" />
      </div>
      <figcaption className="visual-caption self-center">
        <p className="eyebrow">Added · {visualKindLabel(visual)}</p>
        <h2>{visual.title}</h2>
        <p>{visual.caption}</p>
        <p className="visual-limit">Limit: {visual.limitations}</p>
        <a className="visual-credit inline-flex items-center gap-1 underline underline-offset-3" href={visual.canonicalUrl} target="_blank" rel="noreferrer">
          {visual.creditLine} <ExternalLink className="size-3" />
        </a>
      </figcaption>
    </figure>
  );
}

function MarginVisualCard({ visual }: { visual: VisualRecord }) {
  return (
    <figure id={visual.id} className="margin-evidence scroll-mt-24">
      <div className="margin-evidence-image" style={{ aspectRatio: `${visual.width} / ${visual.height}` }}>
        <Image src={visual.publicPath} alt={visual.alt} loading="lazy" width={visual.width} height={visual.height} className="block h-full w-full object-contain" />
      </div>
      <figcaption>
        <p className="eyebrow">Added · {visualKindLabel(visual)}</p>
        <h3>{visual.title}</h3>
        <p>{visual.caption}</p>
        <p className="margin-limit">Limit: {visual.limitations}</p>
        <a className="visual-credit inline-flex items-center gap-1 underline underline-offset-3" href={visual.canonicalUrl} target="_blank" rel="noreferrer">
          {visual.creditLine} <ExternalLink className="size-3" />
        </a>
      </figcaption>
    </figure>
  );
}

function MarginMapCard({
  map,
  onOpen,
}: {
  map: MapRecord;
  onOpen: () => void;
}) {
  return (
    <figure id={map.id} className="margin-evidence margin-map scroll-mt-24">
      <button
        type="button"
        className="margin-evidence-image margin-map-trigger"
        style={{ aspectRatio: `${map.width} / ${map.height}` }}
        onClick={onOpen}
        aria-label={`View ${map.title} at full size`}
      >
        <Image src={map.publicPath} alt={map.alt} loading="lazy" width={map.width} height={map.height} className="block h-full w-full object-cover" />
        <span className="margin-map-open" aria-hidden="true">
          <Maximize2 className="size-3" /> View full map
        </span>
      </button>
      <figcaption>
        <p className="eyebrow">Added · {mapKindLabel(map)}</p>
        <h3>{map.title}</h3>
        <p>{map.caption}</p>
        <p className="margin-limit">Limit: {map.uncertainty}</p>
        {map.canonicalUrl ? (
          <a className="visual-credit inline-flex items-center gap-1 underline underline-offset-3" href={map.canonicalUrl} target="_blank" rel="noreferrer">
            {map.creditLine} <ExternalLink className="size-3" />
          </a>
        ) : null}
      </figcaption>
    </figure>
  );
}

function MapViewer({
  map,
  onClose,
}: {
  map: MapRecord | null;
  onClose: () => void;
}) {
  const [actualSize, setActualSize] = useState(false);

  return (
    <Sheet
      open={Boolean(map)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent
        side="bottom"
        className="map-viewer-sheet !inset-0 !h-[100dvh] !w-screen !max-w-none !gap-0 !border-0 !p-0"
      >
        {map ? (
          <>
            <SheetHeader className="map-viewer-header">
              <div>
                <p className="eyebrow">Added · {mapKindLabel(map)}</p>
                <SheetTitle className="map-viewer-title">{map.title}</SheetTitle>
                <p className="map-viewer-guidance">
                  {actualSize
                    ? 'Native resolution · scroll horizontally and vertically to explore'
                    : 'Fitted to width · scroll vertically to continue through the map'}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="map-viewer-size-toggle"
                aria-pressed={actualSize}
                onClick={() => setActualSize((current) => !current)}
              >
                {actualSize ? <Minimize2 /> : <Maximize2 />}
                {actualSize ? 'Fit width' : 'Native size'}
              </Button>
              <SheetDescription className="sr-only">
                Full-size, scrollable view of {map.title}. Press Escape or use the close button to return to the text.
              </SheetDescription>
            </SheetHeader>
            <section
              className="map-viewer-stage"
              aria-label={`Scrollable map: ${map.title}`}
            >
              <div className={`map-viewer-canvas${actualSize ? ' is-actual' : ''}`}>
                <Image
                  src={map.publicPath}
                  alt={map.alt}
                  width={map.width}
                  height={map.height}
                  unoptimized={map.publicPath.endsWith('.svg')}
                  className="map-viewer-image"
                  style={actualSize ? { width: `${map.width}px` } : { maxWidth: `${map.width}px` }}
                  draggable={false}
                  priority
                />
              </div>
            </section>
            <footer className="map-viewer-footer">
              <p>{map.caption}</p>
              <a href={map.publicPath} target="_blank" rel="noreferrer">
                Open image alone <ExternalLink className="size-3" />
              </a>
            </footer>
          </>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function InlineVisual({ visual }: { visual: VisualRecord }) {
  return (
    <figure id={visual.id} className="inline-visual scroll-mt-24">
      <Image src={visual.publicPath} alt={visual.alt} loading="lazy" width={visual.width} height={visual.height} className="block h-auto w-full" />
      <figcaption>
        <p className="eyebrow">Added · {visualKindLabel(visual)}</p>
        <h3>{visual.title}</h3>
        <p>{visual.caption}</p>
        <a className="visual-credit inline-flex items-center gap-1 underline underline-offset-3" href={visual.canonicalUrl} target="_blank" rel="noreferrer">
          Source <ExternalLink className="size-3" />
        </a>
      </figcaption>
    </figure>
  );
}

function VisualPairPlate({ visuals }: { visuals: VisualRecord[] }) {
  return (
    <section className="evidence-pair-plate" aria-label="Paired archaeological evidence">
      <header>
        <p className="eyebrow">Added · Archaeological comparison</p>
        <h2>Two kinds of evidence at Mycenae</h2>
      </header>
      <div className="evidence-pair-grid">
        {visuals.map((visual) => (
          <figure id={visual.id} key={visual.id} className="evidence-pair-item scroll-mt-24">
            <div className="evidence-pair-image">
              <Image src={visual.publicPath} alt={visual.alt} loading="lazy" width={visual.width} height={visual.height} className="block h-full w-full object-cover" />
            </div>
            <figcaption>
              <p className="eyebrow">{visualKindLabel(visual)}</p>
              <h3>{visual.title}</h3>
              <p>{visual.caption}</p>
              <p className="margin-limit">Limit: {visual.limitations}</p>
              <a className="visual-credit inline-flex items-center gap-1 underline underline-offset-3" href={visual.canonicalUrl} target="_blank" rel="noreferrer">
                {visual.creditLine} <ExternalLink className="size-3" />
              </a>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function visualKindLabel(visual: VisualRecord) {
  return visual.type === 'site-photograph' ? 'Site photograph' : 'Period object';
}

function mapKindLabel(map: MapRecord) {
  return map.type === 'historical-map' ? 'Historical map' : 'Modern reference map';
}

function SearchPanel({
  open,
  setOpen,
  query,
  setQuery,
  filter,
  setFilter,
  results,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  query: string;
  setQuery: (query: string) => void;
  filter: SearchFilter;
  setFilter: (filter: SearchFilter) => void;
  results: SearchResult[];
}) {
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Search this part" />}>
        <Search />
      </SheetTrigger>
      <SheetContent className="w-[min(94vw,520px)] gap-0 bg-[var(--popover)] sm:max-w-[520px]">
        <SheetHeader className="border-b px-5 py-5">
          <SheetTitle className="font-[family-name:var(--reader-font)] text-xl">Search Part 1</SheetTitle>
          <SheetDescription>Translation, notes, maps, and captions—indexed locally in this pilot.</SheetDescription>
        </SheetHeader>
        <div className="border-b px-5 py-4">
          <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try “navy”, “Mycenae”, or “evidence”" aria-label="Search query" className="h-10 rounded-sm bg-[var(--background)]" />
          <div className="mt-3 flex flex-wrap gap-1.5" aria-label="Search filters">
            {(['all', 'translation', 'note', 'visual'] as SearchFilter[]).map((item) => (
              <button key={item} onClick={() => setFilter(item)} className={`border px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.1em] ${filter === item ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]' : 'border-[var(--border)] text-[var(--ink-soft)]'}`}>
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-y-auto px-5 py-3">
          {query.trim().length < 2 ? (
            <p className="py-10 text-center text-sm text-[var(--muted-foreground)]">Enter at least two characters.</p>
          ) : results.length ? (
            <ul className="divide-y">
              {results.map((result) => (
                <li key={`${result.type}-${result.id}`}>
                  <a href={`#${result.type === 'translation' ? result.section : result.id}`} onClick={() => setOpen(false)} className="block py-4">
                    <span className="eyebrow">{result.type} · {result.section}</span>
                    <span className="mt-1 block font-[family-name:var(--reader-font)] text-lg font-semibold">{result.title}</span>
                    <span className="mt-1.5 block text-xs leading-5 text-[var(--ink-soft)]">{result.excerpt}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-10 text-center text-sm text-[var(--muted-foreground)]">No results in this pilot.</p>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function TypographyPanel({
  readerFont,
  setReaderFont,
  fontSize,
  setFontSize,
  theme,
  setTheme,
}: {
  readerFont: ReaderFont;
  setReaderFont: (font: ReaderFont) => void;
  fontSize: number;
  setFontSize: (size: number) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
}) {
  return (
    <Sheet>
      <SheetTrigger render={<Button variant="ghost" size="icon" aria-label="Reading settings" />}>
        <Type />
      </SheetTrigger>
      <SheetContent className="w-[min(92vw,400px)] gap-0 bg-[var(--popover)] sm:max-w-[400px]">
        <SheetHeader className="border-b px-5 py-5">
          <SheetTitle className="font-[family-name:var(--reader-font)] text-xl">Reading settings</SheetTitle>
          <SheetDescription>Stored only on this device.</SheetDescription>
        </SheetHeader>
        <div className="px-5 py-6">
          <p className="eyebrow">Typeface</p>
          <div className="mt-3 space-y-2">
            {fontChoices.map((font) => (
              <button key={font.id} onClick={() => setReaderFont(font.id)} className="flex w-full items-center border border-[var(--border)] px-4 py-3 text-left hover:border-[var(--rule)]">
                <span className="flex-1" data-reader-font={font.id}>
                  <span className="block font-[family-name:var(--reader-font)] text-lg">{font.label}</span>
                  <span className="block text-[11px] text-[var(--muted-foreground)]">{font.description}</span>
                </span>
                {readerFont === font.id ? <Check className="size-4 text-[var(--primary)]" /> : null}
              </button>
            ))}
          </div>
          <div className="mt-8">
            <div className="flex items-center"><p className="eyebrow">Text size</p><span className="ml-auto text-xs tabular-nums text-[var(--ink-soft)]">{fontSize}px</span></div>
            <Slider className="mt-5" min={16} max={25} step={1} value={[fontSize]} onValueChange={(value) => setFontSize(typeof value === 'number' ? value : value[0])} aria-label="Reading text size" />
          </div>
          <div className="mt-8">
            <p className="eyebrow">Theme</p>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <button onClick={() => setTheme('light')} className={`flex items-center justify-center gap-2 border px-3 py-3 text-xs ${theme === 'light' ? 'border-[var(--primary)]' : 'border-[var(--border)]'}`}><Sun className="size-4" /> Light</button>
              <button onClick={() => setTheme('dark')} className={`flex items-center justify-center gap-2 border px-3 py-3 text-xs ${theme === 'dark' ? 'border-[var(--primary)]' : 'border-[var(--border)]'}`}><Moon className="size-4" /> Dark</button>
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function excerptAround(text: string, normalizedQuery: string) {
  const flattened = text.replaceAll(/\s+/g, ' ').trim();
  const index = flattened.toLocaleLowerCase().indexOf(normalizedQuery);
  const start = Math.max(0, index - 68);
  const end = Math.min(flattened.length, index + normalizedQuery.length + 105);
  return `${start > 0 ? '…' : ''}${flattened.slice(start, end)}${end < flattened.length ? '…' : ''}`;
}
