import { useEffect, useRef, useState } from 'react';
import {
  FOIL_FINISHES,
  FOIL_ORDER,
  PAPER_STOCKS,
  STUDIO_THEMES,
} from '../data/atelierData';
import type {
  CardStageView,
  FoilFinishId,
  GreetingCardData,
  StudioThemeId,
} from '../types';
import { exportCardAsPng } from '../utils/exportCard';
import { ArtworkImage } from './ArtworkImage';

interface CardPreviewStageProps {
  card: GreetingCardData;
  themeId: StudioThemeId;
  isGenerating: boolean;
  generationStage: 'idle' | 'text' | 'artwork';
  textError: string | null;
  artworkNotice: string | null;
  isSaved: boolean;
  onUpdateField: <K extends keyof GreetingCardData>(
    key: K,
    value: GreetingCardData[K]
  ) => void;
  onSaveCard: () => void;
  onRetryArtwork: () => void;
  onDismissNotice: () => void;
}

export function CardPreviewStage({
  card,
  themeId,
  isGenerating,
  generationStage,
  textError,
  artworkNotice,
  isSaved,
  onUpdateField,
  onSaveCard,
  onRetryArtwork,
  onDismissNotice,
}: CardPreviewStageProps) {
  const [stageView, setStageView] = useState<CardStageView>('front');
  const [bifoldOpen, setBifoldOpen] = useState(false);
  const [envelopeStep, setEnvelopeStep] = useState<'sealed' | 'flap' | 'rising'>(
    'sealed'
  );
  const [foilPickerOpen, setFoilPickerOpen] = useState(false);
  const [copyState, setCopyState] = useState<'idle' | 'copied'>('idle');
  const [exportState, setExportState] = useState<'idle' | 'preparing' | 'saved'>(
    'idle'
  );

  const timersRef = useRef<number[]>([]);

  const clearAnimationTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearAnimationTimers();
  }, []);

  const foil = FOIL_FINISHES[card.foilFinish] ?? FOIL_FINISHES.gold;
  const paper = PAPER_STOCKS[card.paperStock] ?? PAPER_STOCKS['cotton-300'];
  const theme = STUDIO_THEMES[themeId] ?? STUDIO_THEMES.cream;

  const activePaperBgHex =
    themeId === 'cream' ? paper.bgHex : theme.canvasPaperHex;
  const activePaperClass =
    themeId === 'cream' ? paper.paperClass : 'bg-surface-bright';
  const accentColor =
    themeId === 'midnight' && card.foilFinish === 'blind'
      ? '#dfb464'
      : foil.accentHex;

  const handleSelectStageView = (view: CardStageView) => {
    clearAnimationTimers();
    setStageView(view);
    if (view === 'front') {
      setBifoldOpen(false);
      setEnvelopeStep('sealed');
    } else if (view === 'bifold') {
      setEnvelopeStep('sealed');
      // Trigger smooth hinge opening on next paint
      const t = window.setTimeout(() => setBifoldOpen(true), 40);
      timersRef.current.push(t);
    } else {
      setBifoldOpen(false);
      setEnvelopeStep('sealed');
    }
  };

  // Choreographed 3D Envelope -> Card Rise -> Bifold Unfold sequence
  const handleTriggerEnvelopeOpen = () => {
    clearAnimationTimers();
    if (stageView !== 'envelope') {
      setStageView('envelope');
      setBifoldOpen(false);
      setEnvelopeStep('sealed');
      const t0 = window.setTimeout(() => setEnvelopeStep('flap'), 120);
      const t1 = window.setTimeout(() => setEnvelopeStep('rising'), 620);
      const t2 = window.setTimeout(() => {
        setStageView('bifold');
        setBifoldOpen(false);
      }, 1320);
      const t3 = window.setTimeout(() => setBifoldOpen(true), 1400);
      timersRef.current.push(t0, t1, t2, t3);
      return;
    }

    if (envelopeStep !== 'sealed') return;
    setEnvelopeStep('flap');
    const t1 = window.setTimeout(() => setEnvelopeStep('rising'), 520);
    const t2 = window.setTimeout(() => {
      setStageView('bifold');
      setBifoldOpen(false);
    }, 1220);
    const t3 = window.setTimeout(() => setBifoldOpen(true), 1300);
    timersRef.current.push(t1, t2, t3);
  };

  const handleToggleBifold = () => {
    clearAnimationTimers();
    if (stageView === 'envelope') {
      handleTriggerEnvelopeOpen();
      return;
    }
    if (stageView === 'front') {
      setStageView('bifold');
      const t = window.setTimeout(() => setBifoldOpen(true), 40);
      timersRef.current.push(t);
    } else if (bifoldOpen) {
      setBifoldOpen(false);
      const t = window.setTimeout(() => setStageView('front'), 760);
      timersRef.current.push(t);
    } else {
      setBifoldOpen(true);
    }
  };

  const handleCopyMessage = async () => {
    const formatted = [
      `To ${card.recipient || 'You'},`,
      '',
      card.headline,
      '',
      `“${card.message}”`,
      '',
      card.insideMessage,
      '',
      card.closingSignature,
    ].join('\n');

    try {
      await navigator.clipboard.writeText(formatted);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = formatted;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    setCopyState('copied');
    window.setTimeout(() => setCopyState('idle'), 2200);
  };

  const handleExportPng = async () => {
    if (exportState === 'preparing') return;
    setExportState('preparing');
    try {
      const exportSide = stageView === 'bifold' && bifoldOpen ? 'bifold' : 'front';
      await exportCardAsPng(card, exportSide, themeId);
      setExportState('saved');
      window.setTimeout(() => setExportState('idle'), 2200);
    } catch {
      setExportState('idle');
    }
  };

  const handleSelectFoil = (finishId: FoilFinishId) => {
    onUpdateField('foilFinish', finishId);
  };

  const isBifoldSpreadVisible = stageView === 'bifold' && bifoldOpen;

  return (
    <section
      id="previewSection"
      aria-label="Live 3:4 Physical Plinth Preview"
      className="flex flex-col gap-4 pb-6"
    >
      {/* Stage Header */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="material-symbols-outlined text-secondary text-[20px]">
            {isGenerating ? 'hourglass_top' : 'check_circle'}
          </span>
          <h3 className="font-serif text-[22px] leading-[30px] font-medium text-on-surface truncate">
            Physical Plinth Mockup
          </h3>
        </div>
        <span className="px-2.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[10px] leading-[14px] font-bold tracking-[0.06em] whitespace-nowrap shrink-0">
          {stageView === 'envelope'
            ? 'Phong bì gập đôi'
            : isBifoldSpreadVisible
              ? 'Mở gập đôi'
              : '3:4 Ratio'}
        </span>
      </div>

      {/* Stage Interaction Mode Bar: Front / Bifold Open / Folded Envelope */}
      <div className="grid grid-cols-3 p-1 rounded-full bg-surface-container gap-1 shadow-xs">
        <button
          type="button"
          onClick={() => handleSelectStageView('front')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2.5 min-h-[38px] rounded-full text-[11px] sm:text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
            stageView === 'front'
              ? 'bg-surface-container-lowest text-on-surface shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[15px] text-primary">
            crop_portrait
          </span>
          <span>Mặt bìa</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectStageView('bifold')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2.5 min-h-[38px] rounded-full text-[11px] sm:text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
            stageView === 'bifold'
              ? 'bg-surface-container-lowest text-on-surface shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[15px] text-secondary">
            menu_book
          </span>
          <span>Mở gập đôi</span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectStageView('envelope')}
          className={`flex items-center justify-center gap-1.5 py-2 px-2.5 min-h-[38px] rounded-full text-[11px] sm:text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
            stageView === 'envelope'
              ? 'bg-surface-container-lowest text-on-surface shadow-sm'
              : 'text-on-surface-variant hover:text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[15px] text-primary">
            mail
          </span>
          <span>Phong bì</span>
        </button>
      </div>

      {/* API Error / Artwork Notice Banners */}
      {textError && (
        <div
          role="alert"
          className="rounded-xl bg-error-container text-on-error-container px-3.5 py-2.5 text-[13px] leading-[19px] flex items-start gap-2.5 shadow-sm"
        >
          <span className="material-symbols-outlined text-[18px] mt-0.5 flex-shrink-0">
            error_outline
          </span>
          <div className="flex-1">
            <p className="font-semibold">Unable to generate copy</p>
            <p className="opacity-90 mt-0.5">{textError}</p>
          </div>
        </div>
      )}

      {artworkNotice && !textError && (
        <div className="rounded-xl bg-surface-container-low border border-outline-variant/40 text-on-surface-variant px-3.5 py-2.5 text-[12px] leading-[18px] flex items-start gap-2.5">
          <span className="material-symbols-outlined text-[18px] text-primary mt-0.5 flex-shrink-0">
            palette
          </span>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-on-surface">
              Fresh copy composed · Curated motif artwork preserved
            </p>
            <p className="mt-0.5">{artworkNotice}</p>
            <div className="flex items-center gap-3 mt-1.5">
              <button
                type="button"
                onClick={onRetryArtwork}
                className="text-[11px] font-bold text-primary hover:underline cursor-pointer"
              >
                Retry AI artwork
              </button>
              <button
                type="button"
                onClick={onDismissNotice}
                className="text-[11px] font-semibold text-tertiary hover:text-on-surface cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Physical Greeting Card Plinth Stage */}
      <div
        className={`relative w-full mx-auto flex flex-col rounded-2xl bg-surface-container-lowest p-4 shadow-xl border border-outline-variant/25 transition-all duration-500 ${
          isBifoldSpreadVisible
            ? 'max-w-[580px]'
            : 'max-w-[360px] lg:max-w-[400px]'
        }`}
      >
        {stageView === 'envelope' ? (
          /* ENVELOPE SEALED & OPENING STAGE */
          <div className="envelope-scene relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-surface-container-low flex flex-col items-center justify-end p-5 select-none">
            {/* Ambient subtle paper mat */}
            <div className="absolute inset-0 cotton-paper-grain opacity-60 pointer-events-none" />

            {/* Top instruction caption */}
            <div className="absolute top-5 inset-x-4 text-center z-10">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-tertiary">
                {envelopeStep === 'sealed'
                  ? 'Chạm dấu sáp để mở phong bì gập đôi'
                  : envelopeStep === 'flap'
                    ? 'Đang mở nắp phong bì...'
                    : 'Đang rút thiệp & mở gập đôi...'}
              </p>
            </div>

            {/* Physical Envelope Assembly */}
            <div className="relative w-full max-w-[300px] aspect-[4/3] mb-6">
              {/* Envelope Back Pocket Interior */}
              <div
                className="absolute inset-0 rounded-xl shadow-md border border-outline-variant/35"
                style={{ backgroundColor: theme.envelopeInnerBg }}
              />

              {/* Sliding 3:4 Greeting Card Inside Pocket */}
              <div
                className={`envelope-card-insert absolute inset-x-3 top-2 bottom-2 rounded-lg shadow-lg overflow-hidden border border-outline-variant/30 ${activePaperClass} ${paper.grainClass} p-2.5 flex flex-col justify-between ${
                  envelopeStep === 'rising' ? 'is-rising z-20' : 'z-10'
                }`}
              >
                <div className="relative w-full h-[58%] rounded overflow-hidden">
                  <ArtworkImage
                    src={card.artworkUrl}
                    alt={card.motifTitle}
                    title={card.motifTitle}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="text-center pt-1">
                  <p className="text-[8px] font-bold uppercase tracking-[0.12em] text-tertiary truncate">
                    To {card.recipient || 'Clara Vance'}
                  </p>
                  <p className="font-serif text-[13px] font-medium text-on-surface line-clamp-1">
                    {card.headline}
                  </p>
                </div>
              </div>

              {/* Front Envelope Pocket V-Fold SVG */}
              <svg
                className="absolute inset-0 w-full h-full z-20 pointer-events-none rounded-xl"
                viewBox="0 0 300 225"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <polygon
                  points="0,0 150,122 0,225"
                  fill={theme.envelopeBodyBg}
                  stroke="rgba(138,114,106,0.22)"
                  strokeWidth="1"
                />
                <polygon
                  points="300,0 150,122 300,225"
                  fill={theme.envelopeBodyBg}
                  stroke="rgba(138,114,106,0.22)"
                  strokeWidth="1"
                />
                <polygon
                  points="0,225 150,112 300,225"
                  fill={theme.envelopeFlapBg}
                  stroke="rgba(138,114,106,0.28)"
                  strokeWidth="1"
                />
              </svg>

              {/* Recipient Calligraphy Strip on Envelope Front */}
              <div className="absolute bottom-4 inset-x-6 z-30 text-center pointer-events-none">
                <p className="text-[9px] font-bold uppercase tracking-[0.14em] text-tertiary/90">
                  Gửi tới
                </p>
                <p className="font-serif italic text-[16px] text-on-surface truncate">
                  {card.recipient || 'Clara Vance'}
                </p>
              </div>

              {/* 3D Animated Top Envelope Flap */}
              <div
                className={`envelope-flap absolute top-0 inset-x-0 h-[56%] ${
                  envelopeStep === 'sealed' ? 'z-30' : 'is-open z-10'
                }`}
              >
                <svg
                  className="w-full h-full drop-shadow-sm"
                  viewBox="0 0 300 126"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <polygon
                    points="0,0 300,0 150,124"
                    fill={theme.envelopeFlapBg}
                    stroke="rgba(138,114,106,0.3)"
                    strokeWidth="1.2"
                  />
                </svg>

                {/* Clickable Embossed Wax Seal */}
                <button
                  type="button"
                  onClick={handleTriggerEnvelopeOpen}
                  aria-label="Mở phong bì gập đôi"
                  className={`absolute left-1/2 -bottom-4 -translate-x-1/2 w-12 h-12 rounded-full flex items-center justify-center text-white shadow-lg ring-4 ring-white/25 transition-all cursor-pointer hover:scale-105 active:scale-95 ${
                    envelopeStep !== 'sealed'
                      ? 'opacity-0 scale-75 pointer-events-none'
                      : 'opacity-100'
                  }`}
                  style={{ backgroundColor: theme.waxSealBg }}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    local_florist
                  </span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={handleTriggerEnvelopeOpen}
              disabled={envelopeStep !== 'sealed'}
              className="relative z-30 px-5 py-2.5 min-h-[42px] rounded-full bg-primary text-on-primary text-[13px] font-semibold shadow-md hover:bg-primary-container disabled:opacity-60 transition-all flex items-center gap-2 cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]">
                drafts
              </span>
              <span>Mở phong bì gập đôi</span>
            </button>
          </div>
        ) : (
          /* 3D BIFOLD BOOK-FOLD GREETING CARD STAGE */
          <div className="card-scene relative w-full overflow-hidden rounded-xl py-1">
            <div
              className={`relative mx-auto transition-all duration-700 ease-out ${
                isBifoldSpreadVisible
                  ? 'w-full aspect-[4/3] sm:aspect-[11/8]'
                  : 'w-full aspect-[3/4]'
              }`}
            >
              {/* Right Base Leaf (Inside Letter Page) — always anchored on right half when open, full width when closed */}
              <div
                className={`absolute top-0 bottom-0 right-0 transition-all duration-700 ease-out ${
                  isBifoldSpreadVisible ? 'w-1/2' : 'w-full'
                }`}
              >
                {/* INSIDE RIGHT PAGE */}
                <div
                  className={`w-full h-full rounded-r-xl ${
                    isBifoldSpreadVisible ? 'rounded-l-none' : 'rounded-xl'
                  } overflow-hidden shadow-inner ${activePaperClass} ${paper.grainClass} ${foil.borderClass} flex flex-col justify-between p-4 sm:p-5 relative`}
                >
                  {/* Vertical bifold spine crease shadow */}
                  {isBifoldSpreadVisible && (
                    <div
                      className="absolute inset-y-0 left-0 w-7 pointer-events-none"
                      style={{
                        background:
                          themeId === 'midnight'
                            ? 'linear-gradient(to right, rgba(0,0,0,0.45), transparent)'
                            : 'linear-gradient(to right, rgba(60,44,34,0.14), transparent)',
                      }}
                    />
                  )}

                  <div className="flex items-center justify-between text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.12em] text-tertiary">
                    <span className="truncate">{card.occasion}</span>
                    <span className="whitespace-nowrap">{theme.shortLabel}</span>
                  </div>

                  <div className="flex-1 flex flex-col justify-center py-2 text-center">
                    <p className="font-serif text-[14px] sm:text-[16px] text-on-surface mb-2">
                      Dearest {card.recipient || 'Friend'},
                    </p>
                    <textarea
                      aria-label="Edit inside card message"
                      value={card.insideMessage}
                      onChange={(e) =>
                        onUpdateField('insideMessage', e.target.value)
                      }
                      rows={isBifoldSpreadVisible ? 6 : 6}
                      className={`w-full bg-transparent text-center text-[12px] sm:text-[13.5px] leading-[19px] sm:leading-[22px] text-on-surface-variant resize-none focus:outline-none focus:bg-surface-container-low/60 rounded-lg p-1.5 transition-colors ${
                        card.handLettered ? 'font-serif italic' : 'font-sans'
                      }`}
                    />
                    <div className="mt-2.5 flex items-center justify-center gap-2">
                      <span className="w-5 h-px bg-outline-variant" />
                      <span
                        className="font-serif text-[12px] sm:text-[13.5px] italic font-medium truncate max-w-[170px]"
                        style={{ color: accentColor }}
                      >
                        {card.closingSignature}
                      </span>
                      <span className="w-5 h-px bg-outline-variant" />
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-1 text-[9px] text-tertiary/85 tracking-widest uppercase">
                    <span className="material-symbols-outlined text-[12px] text-secondary">
                      spa
                    </span>
                    <span>Atelier Letterpress</span>
                  </div>
                </div>

                {/* HINGED BIFOLD FRONT COVER LEAF (swings left in 3D on left spine!) */}
                <div
                  className={`bifold-cover absolute inset-0 z-10 ${
                    bifoldOpen ? 'is-open' : ''
                  }`}
                >
                  {/* FRONT COVER FACE */}
                  <div
                    onClick={handleToggleBifold}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleToggleBifold();
                      }
                    }}
                    aria-label="Mở thiệp gập đôi để xem lời chúc bên trong"
                    className={`card-face absolute inset-0 rounded-xl overflow-hidden shadow-md ${activePaperClass} ${paper.grainClass} ${foil.borderClass} flex flex-col justify-between p-4 cursor-pointer`}
                  >
                    {/* Botanical Foil Artwork Header (59%) */}
                    <div className="relative w-full h-[59%] rounded-lg overflow-hidden flex items-center justify-center bg-surface-container-low">
                      <ArtworkImage
                        src={card.artworkUrl}
                        alt={card.artPrompt || card.motifTitle}
                        title={card.motifTitle}
                        className="w-full h-full object-cover rounded-lg transition-transform duration-500"
                      />

                      <div
                        className="absolute inset-0 pointer-events-none"
                        style={{
                          background: `linear-gradient(to top, ${activePaperBgHex} 0%, transparent 65%)`,
                        }}
                      />

                      <div
                        className={`absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-surface-container-lowest/92 backdrop-blur-sm ${foil.badgeTextClass} text-[10px] leading-[14px] font-bold tracking-[0.06em] flex items-center gap-1 shadow-sm`}
                      >
                        <span className="material-symbols-outlined text-[12px]">
                          auto_awesome
                        </span>
                        <span>{foil.label}</span>
                      </div>
                    </div>

                    {/* Cover Typography */}
                    <div className="flex flex-col justify-end pt-2 pb-1 text-center space-y-1.5">
                      <p className="text-[10px] leading-[14px] font-bold tracking-[0.14em] uppercase text-tertiary truncate px-2">
                        To {card.recipient || 'Clara Vance'}
                      </p>

                      <h4 className="font-serif text-[21px] sm:text-[22px] leading-[28px] font-medium text-on-surface tracking-tight text-balance line-clamp-2 px-1">
                        {card.headline}
                      </h4>

                      <p
                        className={`text-[13.5px] leading-[20px] text-on-surface-variant line-clamp-3 px-1.5 ${
                          card.handLettered ? 'font-serif italic' : 'font-sans'
                        }`}
                      >
                        “{card.message.replace(/^[“"]|[”"]$/g, '')}”
                      </p>

                      <div className="pt-1 flex items-center justify-center gap-2">
                        <span className="w-6 h-px bg-outline-variant" />
                        <span
                          className="font-serif text-[13px] italic font-medium truncate max-w-[200px]"
                          style={{ color: accentColor }}
                        >
                          {card.closingSignature}
                        </span>
                        <span className="w-6 h-px bg-outline-variant" />
                      </div>
                    </div>
                  </div>

                  {/* INSIDE LEFT PANEL (back of hinged cover when swung open!) */}
                  <div
                    onClick={handleToggleBifold}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleToggleBifold();
                      }
                    }}
                    aria-label="Đóng thiệp gập đôi"
                    className={`card-face card-face-back absolute inset-0 rounded-l-xl overflow-hidden shadow-inner ${activePaperClass} ${paper.grainClass} ${foil.borderClass} flex flex-col items-center justify-between p-4 sm:p-5 text-center cursor-pointer`}
                  >
                    {/* Right spine shadow on left inner leaf */}
                    <div
                      className="absolute inset-y-0 right-0 w-7 pointer-events-none"
                      style={{
                        background:
                          themeId === 'midnight'
                            ? 'linear-gradient(to left, rgba(0,0,0,0.42), transparent)'
                            : 'linear-gradient(to left, rgba(60,44,34,0.13), transparent)',
                      }}
                    />

                    <span className="text-[9px] font-bold uppercase tracking-[0.14em] text-tertiary">
                      {theme.label}
                    </span>

                    <div className="flex flex-col items-center gap-3 my-auto w-full px-1">
                      <div className="w-24 sm:w-28 aspect-[3/4] rounded-lg overflow-hidden shadow-sm border border-outline-variant/35">
                        <ArtworkImage
                          src={card.artworkUrl}
                          alt={card.motifTitle}
                          title={card.motifTitle}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <h5 className="font-serif text-[15px] sm:text-[17px] leading-snug text-on-surface line-clamp-2">
                        {card.headline}
                      </h5>
                      <p className="text-[11px] text-on-surface-variant italic font-serif line-clamp-2">
                        “{card.message.replace(/^[“"]|[”"]$/g, '')}”
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-[9px] text-tertiary/85">
                      <span className="material-symbols-outlined text-[13px] text-primary">
                        touch_app
                      </span>
                      <span>Chạm để gấp lại</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Cozy Letterpress Loading Veil */}
            {isGenerating && (
              <div
                aria-live="polite"
                className="absolute inset-0 z-30 rounded-xl bg-surface-bright/92 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center"
              >
                <div className="w-14 h-14 rounded-full bg-primary-fixed/80 text-primary flex items-center justify-center mb-4 shadow-sm">
                  <span className="material-symbols-outlined text-[26px] animate-spin">
                    progress_activity
                  </span>
                </div>
                <p className="font-serif text-[20px] font-medium text-on-surface">
                  {generationStage === 'artwork'
                    ? 'Pressing 3:4 Botanical Art'
                    : 'Composing Heartfelt Verse'}
                </p>
                <p className="text-[13px] text-on-surface-variant mt-1.5 max-w-[230px]">
                  {generationStage === 'artwork'
                    ? 'Blending cotton grain, botanical gouache, and hand-stamped foil...'
                    : 'Weaving your memories into an heirloom letterpress sentiment...'}
                </p>
                <div className="w-44 h-1.5 rounded-full overflow-hidden bg-surface-container mt-5">
                  <div className="w-full h-full atelier-shimmer rounded-full" />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Paper Stock Spec Sheet Pill */}
        <div className="mt-3 py-1.5 px-3 rounded-full bg-surface-container-low text-tertiary flex items-center justify-between text-center gap-2">
          <div className="flex items-center gap-1.5 text-[10px] leading-[14px] font-bold tracking-[0.05em] truncate">
            <span className="material-symbols-outlined text-[14px] text-secondary flex-shrink-0">
              layers
            </span>
            <span className="truncate">{paper.label}</span>
          </div>
          <span className="text-tertiary/40" aria-hidden="true">
            •
          </span>
          <div className="flex items-center gap-1.5 text-[10px] leading-[14px] font-bold tracking-[0.05em] truncate">
            <span className="material-symbols-outlined text-[14px] text-primary flex-shrink-0">
              verified
            </span>
            <span className="truncate">{foil.specLabel}</span>
          </div>
        </div>
      </div>

      {/* Inline Foil Finish Picker Drawer */}
      {foilPickerOpen && (
        <div className="w-full mx-auto max-w-[400px] rounded-2xl bg-surface-container-lowest border border-outline-variant/25 p-3 shadow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-[0.08em] text-on-surface-variant">
              Select Foil Stamp Finish
            </span>
            <button
              type="button"
              onClick={() => setFoilPickerOpen(false)}
              className="text-[11px] font-semibold text-tertiary hover:text-on-surface cursor-pointer"
            >
              Done
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {FOIL_ORDER.map((id) => {
              const f = FOIL_FINISHES[id];
              const active = card.foilFinish === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => handleSelectFoil(id)}
                  className={`flex items-center gap-2 p-2 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'border-primary bg-surface-container-low shadow-xs'
                      : 'border-outline-variant/25 hover:border-outline'
                  }`}
                >
                  <span
                    className="w-5 h-5 rounded-full flex-shrink-0 border border-black/10"
                    style={{ background: f.swatchStyle }}
                  />
                  <span className="text-[12px] font-semibold text-on-surface truncate">
                    {f.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quick Preview Toolbar with Prominent Save Postcard as PNG Button */}
      <div className="w-full mx-auto max-w-[440px] grid grid-cols-1 sm:grid-cols-2 gap-2.5 mt-0.5">
        <button
          type="button"
          onClick={handleExportPng}
          disabled={exportState === 'preparing'}
          className="flex items-center justify-center gap-2 py-2.5 px-4 min-h-[46px] rounded-full bg-secondary-container text-on-secondary-container text-[13.5px] font-semibold shadow-sm hover:brightness-[0.97] active:opacity-90 transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
        >
          <span
            className={`material-symbols-outlined text-[18px] ${
              exportState === 'preparing' ? 'animate-spin' : ''
            }`}
          >
            {exportState === 'preparing'
              ? 'refresh'
              : exportState === 'saved'
                ? 'check'
                : 'download'}
          </span>
          <span>
            {exportState === 'preparing'
              ? 'Đang tạo PNG...'
              : exportState === 'saved'
                ? 'Đã lưu PNG!'
                : 'Lưu Bưu thiếp (PNG)'}
          </span>
        </button>

        <button
          type="button"
          onClick={handleCopyMessage}
          className={`flex items-center justify-center gap-2 py-2.5 px-4 min-h-[46px] rounded-full bg-surface-container-lowest border border-outline-variant/30 text-[13.5px] font-semibold shadow-sm hover:bg-surface-container-low active:bg-surface-container-high transition-colors cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
            copyState === 'copied' ? 'text-secondary' : 'text-on-surface'
          }`}
        >
          <span className="material-symbols-outlined text-[18px] text-tertiary">
            {copyState === 'copied' ? 'check' : 'content_copy'}
          </span>
          <span>{copyState === 'copied' ? 'Đã sao chép!' : 'Copy Message'}</span>
        </button>
      </div>

      {/* Card Customization Secondary Actions */}
      <div className="w-full mx-auto max-w-[440px] flex items-center justify-between gap-2 px-1 pt-0.5 flex-wrap">
        <button
          type="button"
          onClick={handleTriggerEnvelopeOpen}
          className="flex items-center gap-1.5 min-h-[40px] text-on-surface-variant text-[12px] font-semibold hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[16px]">
            drafts
          </span>
          <span>Mở phong bì gập đôi</span>
        </button>

        <button
          type="button"
          onClick={() => setFoilPickerOpen((prev) => !prev)}
          className="flex items-center gap-1.5 min-h-[40px] text-on-surface-variant text-[12px] font-semibold hover:text-primary transition-colors cursor-pointer whitespace-nowrap"
        >
          <span className="material-symbols-outlined text-[16px]">palette</span>
          <span>Switch Foil Finish</span>
        </button>

        <button
          type="button"
          onClick={onSaveCard}
          className={`flex items-center gap-1.5 min-h-[40px] text-[12px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            isSaved
              ? 'text-secondary'
              : 'text-on-surface-variant hover:text-primary'
          }`}
        >
          <span className="material-symbols-outlined text-[16px]">
            {isSaved ? 'bookmark_added' : 'bookmark_add'}
          </span>
          <span>{isSaved ? 'Saved in Studio' : 'Save Card'}</span>
        </button>
      </div>
    </section>
  );
}
