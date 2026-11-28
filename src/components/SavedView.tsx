import { useState } from 'react';
import { FOIL_FINISHES, PAPER_STOCKS } from '../data/atelierData';
import type { GreetingCardData, StudioThemeId } from '../types';
import { exportCardAsPng } from '../utils/exportCard';
import { ArtworkImage } from './ArtworkImage';

interface SavedViewProps {
  savedCards: GreetingCardData[];
  themeId: StudioThemeId;
  onOpenCard: (card: GreetingCardData) => void;
  onDeleteCard: (id: string) => void;
  onGoToStudio: () => void;
}

export function SavedView({
  savedCards,
  themeId,
  onOpenCard,
  onDeleteCard,
  onGoToStudio,
}: SavedViewProps) {
  const [exportingId, setExportingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = async (card: GreetingCardData) => {
    const text = `To ${card.recipient},\n\n${card.headline}\n\n“${card.message}”\n\n${card.insideMessage}\n\n${card.closingSignature}`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Fallback ignored if clipboard blocked
    }
    setCopiedId(card.id);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleExport = async (card: GreetingCardData) => {
    setExportingId(card.id);
    try {
      await exportCardAsPng(card, 'front', themeId);
    } finally {
      setExportingId(null);
    }
  };

  return (
    <section className="flex flex-col gap-6 pb-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-[28px] lg:text-[34px] leading-tight font-medium text-on-surface">
            Saved Creations
          </h1>
          <p className="text-[14px] leading-[22px] text-on-surface-variant mt-1">
            Your archived letterpress cards, ready to revisit, copy, or export at 3:4 print resolution.
          </p>
        </div>

        <button
          type="button"
          onClick={onGoToStudio}
          className="self-start sm:self-auto px-4 py-2.5 min-h-[42px] rounded-full bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container transition-colors cursor-pointer flex items-center gap-1.5 whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[18px]">add</span>
          <span>Compose New Card</span>
        </button>
      </div>

      {savedCards.length === 0 ? (
        <div className="rounded-2xl bg-surface-container-low border border-outline-variant/25 p-10 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-full bg-surface-container text-primary flex items-center justify-center mb-3">
            <span className="material-symbols-outlined text-[24px]">
              bookmark_border
            </span>
          </div>
          <h2 className="font-serif text-[20px] font-medium text-on-surface">
            Your Studio Archive Is Quiet
          </h2>
          <p className="text-[14px] text-on-surface-variant mt-1 max-w-md">
            Save any bespoke greeting card from the Studio preview stage to build your personal stationery library.
          </p>
          <button
            type="button"
            onClick={onGoToStudio}
            className="mt-5 px-5 py-2.5 rounded-full bg-primary text-on-primary text-[13px] font-semibold hover:bg-primary-container transition-colors cursor-pointer"
          >
            Return to Card Composer
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedCards.map((card) => {
            const foil = FOIL_FINISHES[card.foilFinish] ?? FOIL_FINISHES.gold;
            const paper =
              PAPER_STOCKS[card.paperStock] ?? PAPER_STOCKS['cotton-300'];
            const savedDate = new Date(card.createdAt).toLocaleDateString(
              undefined,
              { month: 'short', day: 'numeric' }
            );

            return (
              <article
                key={card.id}
                className="flex flex-col rounded-2xl bg-surface-container-lowest p-4 shadow-sm border border-outline-variant/20"
              >
                <button
                  type="button"
                  onClick={() => onOpenCard(card)}
                  className="relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-surface-bright cotton-paper-grain p-3.5 flex flex-col justify-between shadow-inner text-center cursor-pointer group"
                >
                  <div className="relative w-full h-[60%] rounded-lg overflow-hidden bg-surface-container">
                    <ArtworkImage
                      src={card.artworkUrl}
                      alt={card.artPrompt || card.motifTitle}
                      title={card.motifTitle}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-bright via-transparent to-transparent opacity-75 pointer-events-none" />
                  </div>

                  <div className="space-y-1 pt-2">
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-tertiary truncate">
                      To {card.recipient}
                    </p>
                    <h2 className="font-serif text-[18px] leading-snug font-medium text-on-surface line-clamp-1">
                      {card.headline}
                    </h2>
                    <p className="font-serif italic text-[12px] leading-[18px] text-on-surface-variant line-clamp-2 px-1">
                      “{card.message}”
                    </p>
                  </div>
                </button>

                <div className="mt-3.5 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-[14px] font-semibold text-on-surface truncate">
                        For {card.recipient}
                      </p>
                      <p className="text-[12px] text-on-surface-variant truncate mt-0.5">
                        {card.occasion} · {foil.label} · {savedDate}
                      </p>
                      <p className="text-[11px] text-tertiary truncate mt-0.5">
                        {paper.label}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => onDeleteCard(card.id)}
                      aria-label={`Remove saved card for ${card.recipient}`}
                      className="p-2 min-w-[36px] min-h-[36px] rounded-full text-tertiary hover:text-error hover:bg-error-container/50 transition-colors cursor-pointer flex items-center justify-center"
                    >
                      <span className="material-symbols-outlined text-[18px]">
                        delete_outline
                      </span>
                    </button>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      type="button"
                      onClick={() => onOpenCard(card)}
                      className="py-2 px-2.5 min-h-[38px] rounded-full bg-primary text-on-primary text-[11px] font-semibold hover:bg-primary-container transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopy(card)}
                      className="py-2 px-2.5 min-h-[38px] rounded-full bg-surface-container text-on-surface text-[11px] font-semibold hover:bg-surface-variant transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copiedId === card.id ? 'Copied' : 'Copy'}
                    </button>
                    <button
                      type="button"
                      disabled={exportingId === card.id}
                      onClick={() => handleExport(card)}
                      className="py-2 px-2.5 min-h-[38px] rounded-full bg-secondary-container text-on-secondary-container text-[11px] font-semibold hover:brightness-95 transition-all cursor-pointer whitespace-nowrap"
                    >
                      {exportingId === card.id ? 'Saving...' : 'Export'}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
