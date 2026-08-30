import bibliographyData from '../data/bibliography.json';
import mapsData from '../data/maps.json';
import notesData from '../data/notes.json';
import visualsData from '../data/visuals.json';

export type Citation = {
  key: string;
  locator: string;
};

export type ScholarlyNote = {
  id: string;
  section: string;
  title: string;
  thesis: string;
  body: string[];
  category: string;
  status: string;
  citations: Citation[];
  people: string[];
  places: string[];
  author: string;
  reviewer: string | null;
  reviewStatus: string;
  created: string;
  revised: string;
};

export type BibliographyEntry = {
  id: string;
  type: string;
  author: string;
  title: string;
  year?: number;
  pages?: string;
  publisher?: string;
  translator?: string;
  containerTitle?: string;
  editors?: string;
  edition?: string;
  identifier?: string;
  doi?: string;
  url: string;
  license?: string;
  access?: string;
  accessed?: string;
  date?: string;
  culture?: string;
  objectNumber?: string;
  version?: string;
};

export type VisualRecord = {
  id: string;
  type: string;
  title: string;
  description: string;
  publicPath: string;
  alt: string;
  caption: string;
  creditLine: string;
  modifications: string;
  limitations: string;
  canonicalUrl: string;
  width: number;
  height: number;
  layout: 'margin' | 'float-right' | 'plate' | 'pair';
  placements: { book: number; part: number; afterSection: string }[];
};

export type MapRecord = {
  id: string;
  title: string;
  description: string;
  type: string;
  publicPath: string;
  alt: string;
  caption: string;
  uncertainty: string;
  license: string;
  licenseUrl: string;
  creditLine: string;
  modifications: string;
  canonicalUrl?: string;
  creator?: string;
  creationDate?: string;
  width: number;
  height: number;
  layout: 'margin' | 'plate';
  placements: { book: number; part: number; afterSection: string }[];
};

export const notes = notesData as ScholarlyNote[];
export const bibliography = bibliographyData as BibliographyEntry[];
export const visuals = visualsData as VisualRecord[];
export const maps = mapsData as MapRecord[];
