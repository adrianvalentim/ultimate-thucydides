import bookOne from '../data/book-1.json';

export type SourceSection = {
  id: string;
  number: number;
  text: string;
};

export const partOneSections = (bookOne.sections as SourceSection[]).slice(0, 23);
