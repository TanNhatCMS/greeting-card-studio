import { useState } from 'react';
import { ART_MOTIFS, FOIL_FINISHES, GALLERY_EDITIONS } from '../data/atelierData';
import type { GalleryEdition, Occasion } from '../types';
import { ArtworkImage } from './ArtworkImage';

interface GalleryViewProps {
  onSelectEdition: (edition: GalleryEdition) => void;
}

const FILTER_OPTIONS: ('All' | Occasion)[] = [
  'All',
  'Birthday',
  'Thank You',
  'Congrats',
  'New Home',
  'Get Well',
];

export function GalleryView({ onSelectEdition }: GalleryViewProps) {
  const [filter, setFilter] = useState<'All' | Occasion>('All');

  const filteredEditions =
    filter === 'All'
      ? GALLERY_EDITIONS
      : GALLERY_EDITIONS.filter((ed) => ed.occasion === filter);

  return (
    <section className="flex flex-col gap-6 pb-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-[28px] lg:text-[34px] leading-tight font-medium text-on-surface text-balance">
            Atelier Edition Gallery
          </h1>
          <p className="text-[14px] leading-[22px] text-on-surface-variant mt-1">
            Curated 3:4 botanical letterpress templates ready to personalize in the Studio.
          </p>
        </div>

        <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {FILTER_OPTIONS.map((option) => {
            const active = filter === option;
            return (
              <button
                key={option}
                type="button"
                onClick={() => setFilter(option)}
                className={`px-3.5 py-2 min-h-[38px] rounded-full text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container text-on-surface hover:bg-surface-variant'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredEditions.map((edition) => {
          const motif =
            ART_MOTIFS.find((m) => m.id === edition.motifId) ?? ART_MOTIFS[0];
          const foil = FOIL_FINISHES[edition.foilFinish];

          return (
            <article
              key={edition.id}
              className="group flex flex-col rounded-2xl bg-surface-container-lowest p-4 shadow-sm border border-outline-variant/20 hover:shadow-md transition-shadow"
            >
              <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-surface-bright cotton-paper-grain p-3.5 flex flex-col justify-between shadow-inner">
                <div className="relative w-full h-[62%] rounded-lg overflow-hidden bg-surface-container">
                  <ArtworkImage
                    src={motif.imageUrl}
                    alt={motif.alt}
                    title={motif.title}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-bright via-transparent to-transparent opacity-75 pointer-events-none" />
                </div>

                <div className="text-center space-y-1 pt-2">
                  <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-tertiary">
                    To {edition.recipient}
                  </p>
                  <h2 className="font-serif text-[18px] leading-snug font-medium text-on-surface line-clamp-1">
                    {edition.headline}
                  </h2>
                  <p className="font-serif italic text-[12px] leading-[18px] text-on-surface-variant line-clamp-2 px-1">
                    “{edition.message}”
                  </p>
                </div>
              </div>

              <div className="mt-3.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-[15px] font-semibold text-on-surface truncate">
                    {edition.title}
                  </h3>
                  <p className="text-[12px] text-on-surface-variant truncate mt-0.5">
                    {edition.occasion} · {edition.tone} · {foil.label}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectEdition(edition)}
                  className="px-4 py-2 min-h-[40px] rounded-full bg-primary text-on-primary text-[12px] font-semibold hover:bg-primary-container transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  Use in Studio
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
