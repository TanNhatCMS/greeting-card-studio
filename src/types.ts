export type Occasion =
  | 'Birthday'
  | 'Thank You'
  | 'Congrats'
  | 'New Home'
  | 'Get Well'
  | 'Anniversary'
  | 'Just Because';

export type SentimentTone = 'Warm' | 'Witty' | 'Poetic';

export type FoilFinishId = 'gold' | 'copper' | 'sage' | 'blind';

export type PaperStockId = 'cotton-300' | 'deckle-350' | 'linen-280';

export type StudioThemeId = 'cream' | 'midnight' | 'sakura';

export type CardStageView = 'front' | 'bifold' | 'envelope';

export type NavTab = 'studio' | 'gallery' | 'saved' | 'settings';

export type StudioViewMode = 'composer' | 'preview';

export interface StudioThemeConfig {
  id: StudioThemeId;
  label: string;
  shortLabel: string;
  englishName: string;
  swatchBg: string;
  swatchAccent: string;
  canvasPaperHex: string;
  canvasInkHex: string;
  canvasMutedHex: string;
  canvasEyebrowHex: string;
  canvasRuleHex: string;
  envelopeBodyBg: string;
  envelopeFlapBg: string;
  envelopeInnerBg: string;
  waxSealBg: string;
}

export interface FoilFinish {
  id: FoilFinishId;
  label: string;
  specLabel: string;
  accentHex: string;
  badgeTextClass: string;
  borderClass: string;
  swatchStyle: string;
}

export interface PaperStock {
  id: PaperStockId;
  label: string;
  description: string;
  bgHex: string;
  paperClass: string;
  grainClass: string;
}

export interface ArtMotif {
  id: string;
  title: string;
  subtitle: string;
  icon: string;
  imageUrl: string;
  alt: string;
  promptHint: string;
  defaultOccasion: Occasion;
}

export interface GreetingCardData {
  id: string;
  occasion: Occasion;
  tone: SentimentTone;
  recipient: string;
  sender: string;
  memories: string;
  motifId: string;
  motifTitle: string;
  motifSubtitle: string;
  customArtSeed: string;
  headline: string;
  message: string;
  insideMessage: string;
  closingSignature: string;
  artworkUrl: string;
  artPrompt: string;
  foilFinish: FoilFinishId;
  paperStock: PaperStockId;
  handLettered: boolean;
  isAiArtwork: boolean;
  createdAt: string;
}

export interface GalleryEdition {
  id: string;
  title: string;
  occasion: Occasion;
  tone: SentimentTone;
  motifId: string;
  foilFinish: FoilFinishId;
  paperStock: PaperStockId;
  recipient: string;
  sender: string;
  memories: string;
  headline: string;
  message: string;
  insideMessage: string;
  closingSignature: string;
}

export interface StudioPreferences {
  defaultSender: string;
  defaultPaperStock: PaperStockId;
  defaultFoilFinish: FoilFinishId;
  handLetteredByDefault: boolean;
  generateLiveArtwork: boolean;
}
