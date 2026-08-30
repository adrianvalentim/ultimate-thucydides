import { ReaderPilot } from '@/components/reader-pilot';
import { bibliography, maps, notes, visuals } from '@/lib/content';
import { partOneSections } from '@/lib/source';

export default function PartOnePage() {
  return (
    <ReaderPilot
      sections={partOneSections}
      notes={notes}
      bibliography={bibliography}
      visuals={visuals}
      maps={maps}
    />
  );
}
