import { useState } from 'react';
import { ART_MOTIFS, OCCASIONS, TONES } from '../data/atelierData';
import type { ArtMotif, GreetingCardData, Occasion, SentimentTone } from '../types';
import { ArtworkImage } from './ArtworkImage';

interface CardComposerProps {
  card: GreetingCardData;
  isGeneratingCard: boolean;
  isRegeneratingText: boolean;
  onUpdateField: <K extends keyof GreetingCardData>(
    key: K,
    value: GreetingCardData[K]
  ) => void;
  onSelectMotif: (motif: ArtMotif) => void;
  onRegenerateText: () => void;
  onGenerateCard: () => void;
}

export function CardComposer({
  card,
  isGeneratingCard,
  isRegeneratingText,
  onUpdateField,
  onSelectMotif,
  onRegenerateText,
  onGenerateCard,
}: CardComposerProps) {
  const [motifDrawerOpen, setMotifDrawerOpen] = useState(false);

  const selectedMotif =
    ART_MOTIFS.find((m) => m.id === card.motifId) ?? ART_MOTIFS[0];

  const isBusy = isGeneratingCard || isRegeneratingText;

  return (
    <section
      id="composerSection"
      aria-label="Card Atelier and Prompt Engine"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-col">
        <h2 className="font-serif text-[22px] leading-[30px] font-medium text-on-surface">
          Card Atelier &amp; Prompt Engine
        </h2>
        <p className="text-[14px] leading-[22px] text-on-surface-variant mt-0.5">
          Tailor sentiment, occasion, and bespoke cover motifs.
        </p>
      </div>

      {/* Occasion Selector */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[10px] leading-[14px] font-bold uppercase tracking-[0.08em] text-on-surface-variant">
          Occasion
        </label>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1 -mx-4 px-4 lg:mx-0 lg:px-0 lg:flex-wrap">
          {OCCASIONS.map((occasion: Occasion) => {
            const active = card.occasion === occasion;
            return (
              <button
                key={occasion}
                type="button"
                onClick={() => onUpdateField('occasion', occasion)}
                className={`flex-shrink-0 px-4 py-2 min-h-[38px] rounded-full text-[12px] leading-[16px] font-semibold tracking-[0.04em] transition-all cursor-pointer active:scale-95 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  active
                    ? 'bg-primary text-on-primary shadow-sm'
                    : 'bg-surface-container text-on-surface hover:bg-surface-variant'
                }`}
              >
                {occasion}
              </button>
            );
          })}
        </div>
      </div>

      {/* Sentiment Tone Chips */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[10px] leading-[14px] font-bold uppercase tracking-[0.08em] text-on-surface-variant">
          Sentiment Tone
        </label>
        <div className="flex gap-2">
          {TONES.map((tone: SentimentTone) => {
            const active = card.tone === tone;
            return (
              <button
                key={tone}
                type="button"
                onClick={() => onUpdateField('tone', tone)}
                className={`flex-1 py-2 px-3 min-h-[38px] rounded-full text-[12px] leading-[16px] font-semibold tracking-[0.04em] flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-95 whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary ${
                  active
                    ? 'bg-secondary text-on-secondary shadow-sm'
                    : 'bg-surface-container text-on-surface hover:bg-surface-variant'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    active ? 'bg-secondary-fixed' : 'bg-outline'
                  }`}
                />
                <span>{tone}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Recipient & Sender Input Group */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="flex flex-col gap-1">
          <label
            htmlFor="recipient-input"
            className="text-[10px] leading-[14px] font-bold uppercase tracking-[0.08em] text-on-surface-variant"
          >
            Recipient
          </label>
          <div className="bg-surface-container-lowest rounded-xl p-2.5 shadow-sm border border-outline-variant/25 focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/15 transition-all flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-tertiary">
              person
            </span>
            <input
              id="recipient-input"
              type="text"
              value={card.recipient}
              onChange={(e) => onUpdateField('recipient', e.target.value)}
              placeholder="Name"
              className="w-full bg-transparent text-[14px] leading-[22px] text-on-surface focus:outline-none placeholder:text-tertiary/70"
            />
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <label
            htmlFor="sender-input"
            className="text-[10px] leading-[14px] font-bold uppercase tracking-[0.08em] text-on-surface-variant"
          >
            Sender
          </label>
          <div className="bg-surface-container-lowest rounded-xl p-2.5 shadow-sm border border-outline-variant/25 focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/15 transition-all flex items-center gap-2">
            <span className="material-symbols-outlined text-[18px] text-tertiary">
              favorite
            </span>
            <input
              id="sender-input"
              type="text"
              value={card.sender}
              onChange={(e) => onUpdateField('sender', e.target.value)}
              placeholder="Your name"
              className="w-full bg-transparent text-[14px] leading-[22px] text-on-surface focus:outline-none placeholder:text-tertiary/70"
            />
          </div>
        </div>
      </div>

      {/* Personal Memories / Note Prompt */}
      <div className="flex flex-col gap-1">
        <div className="flex items-center justify-between">
          <label
            htmlFor="memories-textarea"
            className="text-[10px] leading-[14px] font-bold uppercase tracking-[0.08em] text-on-surface-variant"
          >
            Personal Anecdotes &amp; Memories
          </label>
          <span className="text-[10px] leading-[14px] font-semibold tracking-[0.04em] text-tertiary">
            AI Assisted
          </span>
        </div>

        <div className="bg-surface-container-lowest rounded-xl p-3 shadow-sm border border-outline-variant/25 focus-within:border-primary/60 focus-within:ring-2 focus-within:ring-primary/15 transition-all flex flex-col gap-2">
          <textarea
            id="memories-textarea"
            rows={3}
            value={card.memories}
            onChange={(e) => onUpdateField('memories', e.target.value)}
            placeholder="Share a few cherished moments, places, or inside jokes..."
            className="w-full bg-transparent text-[14px] leading-[22px] text-on-surface focus:outline-none resize-none placeholder:text-tertiary/70"
          />

          <div className="flex items-center justify-between pt-1.5 border-t border-surface-container">
            <button
              type="button"
              onClick={() => onUpdateField('handLettered', !card.handLettered)}
              className="flex items-center gap-1.5 text-[11px] font-semibold text-tertiary hover:text-on-surface transition-colors cursor-pointer py-1"
            >
              <span className="material-symbols-outlined text-[15px] text-secondary">
                {card.handLettered ? 'history_edu' : 'title'}
              </span>
              <span>
                {card.handLettered ? 'Hand-lettered format' : 'Editorial serif format'}
              </span>
            </button>

            <button
              type="button"
              disabled={isBusy}
              onClick={onRegenerateText}
              className="text-[11px] font-bold text-primary hover:underline disabled:opacity-50 flex items-center gap-1 cursor-pointer py-1"
            >
              <span
                className={`material-symbols-outlined text-[14px] ${
                  isRegeneratingText ? 'animate-spin' : ''
                }`}
              >
                refresh
              </span>
              <span>
                {isRegeneratingText ? 'Composing...' : 'Regenerate text'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Visual Art Seed Selector */}
      <div className="flex flex-col gap-1.5">
        <label className="text-[10px] leading-[14px] font-bold uppercase tracking-[0.08em] text-on-surface-variant">
          Art Motif Seed
        </label>

        <div className="bg-surface-container-low rounded-xl border border-outline-variant/25 shadow-sm overflow-hidden">
          <div className="p-3 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMotifDrawerOpen((prev) => !prev)}
              className="flex items-center gap-2.5 min-w-0 flex-1 text-left cursor-pointer"
            >
              <div className="w-10 h-10 rounded-lg bg-surface-container overflow-hidden flex items-center justify-center flex-shrink-0 text-primary border border-outline-variant/30">
                <ArtworkImage
                  src={selectedMotif.imageUrl}
                  alt={selectedMotif.alt}
                  title={selectedMotif.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col min-w-0">
                <span className="text-[15px] leading-[21px] font-semibold text-on-surface truncate">
                  {card.motifTitle}
                </span>
                <span className="text-[11px] leading-[15px] text-on-surface-variant truncate">
                  {card.customArtSeed.trim()
                    ? `Custom seed: ${card.customArtSeed.trim()}`
                    : card.motifSubtitle}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setMotifDrawerOpen((prev) => !prev)}
              aria-expanded={motifDrawerOpen}
              aria-label="Customize art motif seed"
              className={`p-2 min-w-[38px] min-h-[38px] rounded-full transition-colors cursor-pointer flex items-center justify-center ${
                motifDrawerOpen
                  ? 'bg-primary text-on-primary'
                  : 'hover:bg-surface-container text-on-surface-variant'
              }`}
            >
              <span className="material-symbols-outlined text-[20px]">
                {motifDrawerOpen ? 'expand_less' : 'tune'}
              </span>
            </button>
          </div>

          {motifDrawerOpen && (
            <div className="px-3 pb-3 pt-2 border-t border-outline-variant/20 space-y-3 bg-surface-container-lowest/65">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {ART_MOTIFS.map((motif) => {
                  const active = card.motifId === motif.id;
                  return (
                    <button
                      key={motif.id}
                      type="button"
                      onClick={() => onSelectMotif(motif)}
                      className={`group flex flex-col rounded-xl overflow-hidden text-left border transition-all cursor-pointer ${
                        active
                          ? 'border-primary ring-2 ring-primary/25 bg-surface-container-lowest'
                          : 'border-outline-variant/25 bg-surface-container-lowest hover:border-outline'
                      }`}
                    >
                      <div className="w-full aspect-[4/3] overflow-hidden bg-surface-container">
                        <ArtworkImage
                          src={motif.imageUrl}
                          alt={motif.alt}
                          title={motif.title}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                        />
                      </div>
                      <div className="p-2">
                        <p className="text-[11px] font-semibold text-on-surface leading-tight line-clamp-1">
                          {motif.title}
                        </p>
                        <p className="text-[10px] text-on-surface-variant line-clamp-1 mt-0.5">
                          {motif.defaultOccasion}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="custom-art-seed"
                  className="text-[10px] font-bold uppercase tracking-[0.08em] text-on-surface-variant"
                >
                  Optional Custom Art Direction
                </label>
                <input
                  id="custom-art-seed"
                  type="text"
                  value={card.customArtSeed}
                  onChange={(e) => onUpdateField('customArtSeed', e.target.value)}
                  placeholder="e.g., pressed lavender, ceramic teacup, warm afternoon shadow..."
                  className="w-full rounded-lg bg-surface-container-lowest border border-outline-variant/30 px-3 py-2 text-[13px] text-on-surface focus:outline-none focus:border-primary/60 placeholder:text-tertiary/70"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Primary Generate Button */}
      <button
        type="button"
        disabled={isBusy}
        onClick={onGenerateCard}
        className="w-full py-3.5 px-6 min-h-[52px] rounded-full bg-primary text-on-primary text-[15px] font-semibold shadow-md hover:bg-primary-container active:scale-[0.99] disabled:opacity-75 disabled:cursor-wait transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
      >
        <span
          className={`material-symbols-outlined text-[20px] ${
            isGeneratingCard ? 'animate-spin' : ''
          }`}
        >
          {isGeneratingCard ? 'progress_activity' : 'auto_awesome'}
        </span>
        <span>
          {isGeneratingCard ? 'Pressing Bespoke Card...' : 'Generate Bespoke Card'}
        </span>
        {!isGeneratingCard && (
          <span className="hidden sm:inline-flex px-1.5 py-0.5 rounded-full bg-primary-fixed text-on-primary-fixed text-[10px] font-bold uppercase tracking-wider ml-1">
            ⌘ + ↵
          </span>
        )}
      </button>
    </section>
  );
}
