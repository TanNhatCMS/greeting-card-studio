import { useCallback, useEffect, useState } from 'react';
import { CardComposer } from './components/CardComposer';
import { CardPreviewStage } from './components/CardPreviewStage';
import { GalleryView } from './components/GalleryView';
import { MobileBottomNav } from './components/MobileBottomNav';
import { SavedView } from './components/SavedView';
import { SettingsView } from './components/SettingsView';
import { StudioHeader } from './components/StudioHeader';
import {
  ART_MOTIFS,
  DEFAULT_CARD,
  DEFAULT_PREFERENCES,
  FOIL_FINISHES,
  INITIAL_SAVED_CARDS,
  STUDIO_THEMES,
  THEME_ORDER,
} from './data/atelierData';
import type {
  ArtMotif,
  GalleryEdition,
  GreetingCardData,
  NavTab,
  StudioPreferences,
  StudioThemeId,
  StudioViewMode,
} from './types';

const SAVED_STORAGE_KEY = 'atelier_saved_cards_v1';
const PREFS_STORAGE_KEY = 'atelier_preferences_v1';
const THEME_STORAGE_KEY = 'atelier_theme_v1';

function loadSavedCards(): GreetingCardData[] {
  try {
    const raw = localStorage.getItem(SAVED_STORAGE_KEY);
    if (!raw) return INITIAL_SAVED_CARDS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // Fallback to starter seed
  }
  return INITIAL_SAVED_CARDS;
}

function loadPreferences(): StudioPreferences {
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    return { ...DEFAULT_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

function loadTheme(): StudioThemeId {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === 'cream' || raw === 'midnight' || raw === 'sakura') {
      return raw;
    }
  } catch {
    // Fallback to cream
  }
  return 'cream';
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('studio');
  const [studioMode, setStudioMode] = useState<StudioViewMode>('composer');
  const [themeId, setThemeId] = useState<StudioThemeId>(loadTheme);
  const [card, setCard] = useState<GreetingCardData>(DEFAULT_CARD);
  const [savedCards, setSavedCards] = useState<GreetingCardData[]>(loadSavedCards);
  const [preferences, setPreferences] = useState<StudioPreferences>(loadPreferences);

  const [isGeneratingCard, setIsGeneratingCard] = useState(false);
  const [isRegeneratingText, setIsRegeneratingText] = useState(false);
  const [generationStage, setGenerationStage] = useState<'idle' | 'text' | 'artwork'>('idle');
  const [textError, setTextError] = useState<string | null>(null);
  const [artworkNotice, setArtworkNotice] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = themeId;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, themeId);
    } catch {
      // Ignore storage errors
    }
  }, [themeId]);

  useEffect(() => {
    try {
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedCards));
    } catch {
      // Ignore storage quota issues when saving large data URLs
    }
  }, [savedCards]);

  useEffect(() => {
    try {
      localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(preferences));
    } catch {
      // Ignore storage errors
    }
  }, [preferences]);

  const handleUpdateField = useCallback(
    <K extends keyof GreetingCardData>(key: K, value: GreetingCardData[K]) => {
      setCard((prev) => {
        const next = { ...prev, [key]: value };
        if (key === 'sender' && typeof value === 'string') {
          const prefix = prev.closingSignature.includes(',')
            ? prev.closingSignature.split(',')[0]
            : 'Always yours';
          next.closingSignature = `${prefix}, ${value || 'Julian'}`;
        }
        return next;
      });
    },
    []
  );

  const handleSelectMotif = useCallback((motif: ArtMotif) => {
    setCard((prev) => ({
      ...prev,
      motifId: motif.id,
      motifTitle: motif.title,
      motifSubtitle: motif.subtitle,
      artworkUrl: motif.imageUrl,
      artPrompt: motif.promptHint,
      isAiArtwork: false,
    }));
    setArtworkNotice(null);
  }, []);

  const switchStudioMode = useCallback((mode: StudioViewMode) => {
    setStudioMode(mode);
    const targetId = mode === 'composer' ? 'composerSection' : 'previewSection';
    const el = document.getElementById(targetId);
    if (el && window.innerWidth < 1024) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const requestTextCopy = useCallback(async (draft: GreetingCardData) => {
    const response = await fetch('/api/cards/generate-text', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        occasion: draft.occasion,
        tone: draft.tone,
        recipient: draft.recipient,
        sender: draft.sender,
        memories: draft.memories,
        motifTitle: draft.customArtSeed.trim() || draft.motifTitle,
        motifSubtitle: draft.motifSubtitle,
        handLettered: draft.handLettered,
      }),
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new Error(data.error || 'Could not generate greeting card copy.');
    }

    return data as {
      headline: string;
      message: string;
      insideMessage: string;
      closingSignature: string;
      artPrompt: string;
    };
  }, []);

  const requestArtwork = useCallback(
    async (artPrompt: string, draft: GreetingCardData) => {
      const foil = FOIL_FINISHES[draft.foilFinish] ?? FOIL_FINISHES.gold;
      const response = await fetch('/api/cards/generate-artwork', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          artPrompt,
          motifTitle: draft.customArtSeed.trim() || draft.motifTitle,
          foilLabel: foil.label,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(
          data.error || 'Live AI artwork generation is unavailable with the current API key.'
        );
      }

      return data.artworkUrl as string;
    },
    []
  );

  const handleRegenerateText = useCallback(async () => {
    if (isGeneratingCard || isRegeneratingText) return;
    setTextError(null);
    setIsRegeneratingText(true);
    setGenerationStage('text');

    try {
      const generated = await requestTextCopy(card);
      setCard((prev) => ({
        ...prev,
        id: `card-${Date.now()}`,
        headline: generated.headline || prev.headline,
        message: generated.message || prev.message,
        insideMessage: generated.insideMessage || prev.insideMessage,
        closingSignature: generated.closingSignature || prev.closingSignature,
        artPrompt: generated.artPrompt || prev.artPrompt,
        createdAt: new Date().toISOString(),
      }));
    } catch (err) {
      setTextError(
        err instanceof Error ? err.message : 'Unable to regenerate card text.'
      );
    } finally {
      setIsRegeneratingText(false);
      setGenerationStage('idle');
    }
  }, [card, isGeneratingCard, isRegeneratingText, requestTextCopy]);

  const handleGenerateCard = useCallback(async () => {
    if (isGeneratingCard || isRegeneratingText) return;
    setTextError(null);
    setArtworkNotice(null);
    setIsGeneratingCard(true);
    setGenerationStage('text');
    switchStudioMode('preview');

    let latestArtPrompt = card.artPrompt;
    let updatedCard = card;

    try {
      const generated = await requestTextCopy(card);
      latestArtPrompt = generated.artPrompt || card.artPrompt;

      updatedCard = {
        ...card,
        id: `card-${Date.now()}`,
        headline: generated.headline || card.headline,
        message: generated.message || card.message,
        insideMessage: generated.insideMessage || card.insideMessage,
        closingSignature: generated.closingSignature || card.closingSignature,
        artPrompt: latestArtPrompt,
        createdAt: new Date().toISOString(),
      };
      setCard(updatedCard);
    } catch (err) {
      setTextError(
        err instanceof Error ? err.message : 'Failed to generate bespoke card copy.'
      );
      setIsGeneratingCard(false);
      setGenerationStage('idle');
      return;
    }

    if (preferences.generateLiveArtwork) {
      setGenerationStage('artwork');
      try {
        const artworkUrl = await requestArtwork(latestArtPrompt, updatedCard);
        setCard((prev) => ({
          ...prev,
          artworkUrl,
          isAiArtwork: true,
        }));
      } catch (err) {
        setArtworkNotice(
          err instanceof Error
            ? err.message
            : 'Live image rendering requires a billing-enabled API key in Settings > Secrets.'
        );
      }
    }

    setIsGeneratingCard(false);
    setGenerationStage('idle');
  }, [
    card,
    isGeneratingCard,
    isRegeneratingText,
    preferences.generateLiveArtwork,
    requestArtwork,
    requestTextCopy,
    switchStudioMode,
  ]);

  const handleRetryArtwork = useCallback(async () => {
    if (isGeneratingCard || isRegeneratingText) return;
    setArtworkNotice(null);
    setIsGeneratingCard(true);
    setGenerationStage('artwork');

    try {
      const artworkUrl = await requestArtwork(card.artPrompt, card);
      setCard((prev) => ({
        ...prev,
        artworkUrl,
        isAiArtwork: true,
      }));
    } catch (err) {
      setArtworkNotice(
        err instanceof Error
          ? err.message
          : 'Live image rendering requires a billing-enabled API key in Settings > Secrets.'
      );
    } finally {
      setIsGeneratingCard(false);
      setGenerationStage('idle');
    }
  }, [card, isGeneratingCard, isRegeneratingText, requestArtwork]);

  // Wire Cmd/Ctrl + Enter shortcut for Generate Bespoke Card
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (activeTab !== 'studio') return;
      if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
        event.preventDefault();
        handleGenerateCard();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeTab, handleGenerateCard]);

  const isCurrentCardSaved = savedCards.some(
    (item) =>
      item.id === card.id ||
      (item.headline === card.headline &&
        item.recipient === card.recipient &&
        item.message === card.message)
  );

  const handleSaveCard = useCallback(() => {
    setSavedCards((prev) => {
      const exists = prev.some((item) => item.id === card.id);
      if (exists) {
        return prev.map((item) => (item.id === card.id ? { ...card } : item));
      }
      return [{ ...card, createdAt: new Date().toISOString() }, ...prev];
    });
  }, [card]);

  const handleDeleteSavedCard = useCallback((id: string) => {
    setSavedCards((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const handleOpenSavedCard = useCallback((saved: GreetingCardData) => {
    setCard({ ...saved });
    setTextError(null);
    setArtworkNotice(null);
    setActiveTab('studio');
    setStudioMode('preview');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectGalleryEdition = useCallback(
    (edition: GalleryEdition) => {
      const motif =
        ART_MOTIFS.find((m) => m.id === edition.motifId) ?? ART_MOTIFS[0];
      const senderName = preferences.defaultSender || edition.sender;
      const closingPrefix = edition.closingSignature.split(',')[0] || 'Warmly';

      setCard({
        id: `studio-${edition.id}-${Date.now()}`,
        occasion: edition.occasion,
        tone: edition.tone,
        recipient: edition.recipient,
        sender: senderName,
        memories: edition.memories,
        motifId: motif.id,
        motifTitle: motif.title,
        motifSubtitle: motif.subtitle,
        customArtSeed: '',
        headline: edition.headline,
        message: edition.message,
        insideMessage: edition.insideMessage,
        closingSignature: `${closingPrefix}, ${senderName}`,
        artworkUrl: motif.imageUrl,
        artPrompt: motif.promptHint,
        foilFinish: edition.foilFinish,
        paperStock: edition.paperStock,
        handLettered: preferences.handLetteredByDefault,
        isAiArtwork: false,
        createdAt: new Date().toISOString(),
      });
      setTextError(null);
      setArtworkNotice(null);
      setActiveTab('studio');
      setStudioMode('composer');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [preferences.defaultSender, preferences.handLetteredByDefault]
  );

  const handleUpdatePreferences = useCallback(
    (next: Partial<StudioPreferences>) => {
      setPreferences((prev) => ({ ...prev, ...next }));
    },
    []
  );

  const statusText = isGeneratingCard
    ? generationStage === 'artwork'
      ? 'Illustrating 3:4 Art'
      : 'Composing Verse'
    : isRegeneratingText
      ? 'Refreshing Text'
      : 'Ready';

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      <StudioHeader
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        savedCount={savedCards.length}
        senderName={card.sender}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto pt-20 pb-24 lg:pb-12 px-4 lg:px-8">
        {activeTab === 'studio' && (
          <div className="flex flex-col gap-5 lg:gap-7">
            {/* Studio Edition Line, Theme Style Switcher & Mobile Mode Segmented Switcher */}
            <div className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center justify-between sm:justify-start gap-3">
                  <p className="text-[11px] font-semibold tracking-[0.06em] uppercase text-on-surface-variant">
                    Letterpress Edition · 3:4 Botanical Atelier
                  </p>
                  <span className="text-[11px] font-semibold text-secondary whitespace-nowrap">
                    {statusText}
                  </span>
                </div>

                {/* Style Switcher: Kem (Cream) · Nửa đêm (Midnight) · Hoa anh đào (Sakura) */}
                <div
                  role="group"
                  aria-label="Chuyển đổi phong cách giao diện"
                  className="inline-flex items-center gap-1 p-1 rounded-full bg-surface-container shadow-xs self-start sm:self-auto"
                >
                  {THEME_ORDER.map((id) => {
                    const theme = STUDIO_THEMES[id];
                    const active = themeId === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setThemeId(id)}
                        aria-pressed={active}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[34px] rounded-full text-[11px] sm:text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                          active
                            ? 'bg-surface-container-lowest text-on-surface shadow-sm'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-outline-variant/70 flex items-center justify-center flex-shrink-0"
                          style={{ backgroundColor: theme.swatchBg }}
                        >
                          <span
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: theme.swatchAccent }}
                          />
                        </span>
                        <span>{theme.shortLabel}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Mobile Segmented Switcher (Composer vs Live 3:4 Preview) */}
              <div className="lg:hidden grid grid-cols-2 p-1 rounded-full bg-surface-container gap-1 shadow-sm">
                <button
                  type="button"
                  onClick={() => switchStudioMode('composer')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 min-h-[40px] rounded-full text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    studioMode === 'composer'
                      ? 'bg-surface-container-lowest shadow-sm text-on-surface'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px] text-primary">
                    auto_fix_high
                  </span>
                  <span>1. Card Composer</span>
                </button>

                <button
                  type="button"
                  onClick={() => switchStudioMode('preview')}
                  className={`flex items-center justify-center gap-1.5 py-2 px-3 min-h-[40px] rounded-full text-[12px] font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    studioMode === 'preview'
                      ? 'bg-surface-container-lowest shadow-sm text-on-surface'
                      : 'text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px] text-secondary">
                    aspect_ratio
                  </span>
                  <span>2. Live 3:4 Preview</span>
                </button>
              </div>
            </div>

            {/* Responsive Two-Column Studio Desk (Stacked on mobile, 2-col on lg+) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              <div className="lg:col-span-6">
                <CardComposer
                  card={card}
                  isGeneratingCard={isGeneratingCard}
                  isRegeneratingText={isRegeneratingText}
                  onUpdateField={handleUpdateField}
                  onSelectMotif={handleSelectMotif}
                  onRegenerateText={handleRegenerateText}
                  onGenerateCard={handleGenerateCard}
                />
              </div>

              <div className="lg:col-span-6 lg:sticky lg:top-24">
                <CardPreviewStage
                  card={card}
                  themeId={themeId}
                  isGenerating={isGeneratingCard || isRegeneratingText}
                  generationStage={generationStage}
                  textError={textError}
                  artworkNotice={artworkNotice}
                  isSaved={isCurrentCardSaved}
                  onUpdateField={handleUpdateField}
                  onSaveCard={handleSaveCard}
                  onRetryArtwork={handleRetryArtwork}
                  onDismissNotice={() => setArtworkNotice(null)}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'gallery' && (
          <GalleryView onSelectEdition={handleSelectGalleryEdition} />
        )}

        {activeTab === 'saved' && (
          <SavedView
            savedCards={savedCards}
            themeId={themeId}
            onOpenCard={handleOpenSavedCard}
            onDeleteCard={handleDeleteSavedCard}
            onGoToStudio={() => setActiveTab('studio')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            preferences={preferences}
            themeId={themeId}
            currentPaperStock={card.paperStock}
            currentFoilFinish={card.foilFinish}
            onSelectTheme={setThemeId}
            onUpdatePreferences={handleUpdatePreferences}
            onApplyStockToActiveCard={(stock) =>
              handleUpdateField('paperStock', stock)
            }
            onApplyFoilToActiveCard={(foil) =>
              handleUpdateField('foilFinish', foil)
            }
          />
        )}
      </main>

      <MobileBottomNav
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        savedCount={savedCards.length}
      />
    </div>
  );
}
