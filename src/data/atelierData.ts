import type {
  ArtMotif,
  FoilFinish,
  FoilFinishId,
  GalleryEdition,
  GreetingCardData,
  Occasion,
  PaperStock,
  PaperStockId,
  SentimentTone,
  StudioPreferences,
  StudioThemeConfig,
  StudioThemeId,
} from '../types';

export const STUDIO_THEMES: Record<StudioThemeId, StudioThemeConfig> = {
  cream: {
    id: 'cream',
    label: 'Kem (Cream)',
    shortLabel: 'Kem',
    englishName: 'Cream',
    swatchBg: '#fcf9f4',
    swatchAccent: '#9f3c16',
    canvasPaperHex: '#fcf9f4',
    canvasInkHex: '#1c1c19',
    canvasMutedHex: '#57423b',
    canvasEyebrowHex: '#625b4f',
    canvasRuleHex: '#dec0b7',
    envelopeBodyBg: '#efe9df',
    envelopeFlapBg: '#f6f1e8',
    envelopeInnerBg: '#e2d9cb',
    waxSealBg: '#9f3c16',
  },
  midnight: {
    id: 'midnight',
    label: 'Nửa đêm (Midnight)',
    shortLabel: 'Nửa đêm',
    englishName: 'Midnight',
    swatchBg: '#191f30',
    swatchAccent: '#dfb464',
    canvasPaperHex: '#181e2e',
    canvasInkHex: '#f3efe6',
    canvasMutedHex: '#c8c3d0',
    canvasEyebrowHex: '#dfb464',
    canvasRuleHex: '#465173',
    envelopeBodyBg: '#1e253a',
    envelopeFlapBg: '#262f49',
    envelopeInnerBg: '#131826',
    waxSealBg: '#c79847',
  },
  sakura: {
    id: 'sakura',
    label: 'Hoa anh đào (Sakura)',
    shortLabel: 'Hoa anh đào',
    englishName: 'Sakura',
    swatchBg: '#fdf4f6',
    swatchAccent: '#b54565',
    canvasPaperHex: '#fff8fa',
    canvasInkHex: '#2a1c21',
    canvasMutedHex: '#614750',
    canvasEyebrowHex: '#8f475d',
    canvasRuleHex: '#e3c2cc',
    envelopeBodyBg: '#f5e1e7',
    envelopeFlapBg: '#fbecef',
    envelopeInnerBg: '#e9cdd6',
    waxSealBg: '#b54565',
  },
};

export const THEME_ORDER: StudioThemeId[] = ['cream', 'midnight', 'sakura'];

export const STUDIO_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrCCxQOGTcZp8ZsQwjDLo7dsJbhYkQoceNRLhaGJmDzAUZeOVvakK9f7Z1Jot_5KUPC_0LoVftlTyVA1ELIshIQ5CtW_AMrrLv1uQ1D2HU1P7W8z5ILMLA4HMVjf37E-17ZtDNNyiHIJ2W00MANSVj0-qXJ3mLBj3QcgAfbHgp0s4k7TACuRs4WrLCg7nZXi7eUhtYz31DabzNRNuzAkasritsMsImC4zWjusq1YWNg';

export const DEFAULT_POPPY_ARTWORK_URL =
  'https://lh3.googleusercontent.com/aida-public/AB6AXuDddBTTJChyZ0jT8Vo7w7LwHRqxA1INVN3zJKD468rGO_AY12QPi5fRdYFPkvWG3rLBSdpmFDTpklUsAqHWb88h-fzTV8-iMogBNTVkXsn1kChqi_xUqq_ReQ_TwOJ0mSFFLjxpNp__KvYF_Pk7QS00l2ESER0URILxcOssZAZ_hElwRGok5-9uHExPA-z_6n90gg0aGS1dRfwK4sa9xxrrdgUMfDAn4IK3DV9fplk';

export const OCCASIONS: Occasion[] = [
  'Birthday',
  'Thank You',
  'Congrats',
  'New Home',
  'Get Well',
  'Anniversary',
  'Just Because',
];

export const TONES: SentimentTone[] = ['Warm', 'Witty', 'Poetic'];

export const FOIL_FINISHES: Record<FoilFinishId, FoilFinish> = {
  gold: {
    id: 'gold',
    label: 'Gold Stamped',
    specLabel: 'Hand-Pressed Gold Foil',
    accentHex: '#b8862b',
    badgeTextClass: 'text-primary',
    borderClass: 'ring-1 ring-[#c99b42]/35',
    swatchStyle: 'linear-gradient(135deg, #d8b25a 0%, #9f7022 50%, #e7cb83 100%)',
  },
  copper: {
    id: 'copper',
    label: 'Rose Copper',
    specLabel: 'Burnished Copper Foil',
    accentHex: '#9f3c16',
    badgeTextClass: 'text-[#8e3615]',
    borderClass: 'ring-1 ring-[#bf542c]/35',
    swatchStyle: 'linear-gradient(135deg, #d88362 0%, #9f3c16 55%, #e7a98f 100%)',
  },
  sage: {
    id: 'sage',
    label: 'Sage Metallic',
    specLabel: 'Botanical Sage Foil',
    accentHex: '#446557',
    badgeTextClass: 'text-secondary',
    borderClass: 'ring-1 ring-[#446557]/30',
    swatchStyle: 'linear-gradient(135deg, #7ea392 0%, #446557 55%, #b1d2c2 100%)',
  },
  blind: {
    id: 'blind',
    label: 'Blind Deboss',
    specLabel: 'Deep Blind Impression',
    accentHex: '#625b4f',
    badgeTextClass: 'text-tertiary',
    borderClass: 'ring-1 ring-[#8a726a]/25',
    swatchStyle: 'linear-gradient(135deg, #f6f3ee 0%, #dcd6cc 60%, #fcf9f4 100%)',
  },
};

export const FOIL_ORDER: FoilFinishId[] = ['gold', 'copper', 'sage', 'blind'];

export const PAPER_STOCKS: Record<PaperStockId, PaperStock> = {
  'cotton-300': {
    id: 'cotton-300',
    label: '300gsm Cotton Stock',
    description: 'Soft warm-white mould-made cotton with velvety letterpress tooth.',
    bgHex: '#fcf9f4',
    paperClass: 'bg-surface-bright',
    grainClass: 'cotton-paper-grain',
  },
  'deckle-350': {
    id: 'deckle-350',
    label: '350gsm Deckle Rag',
    description: 'Heavyweight handmade archival rag with warm ivory undertones.',
    bgHex: '#f8f3ea',
    paperClass: 'bg-[#f8f3ea]',
    grainClass: 'cotton-paper-grain',
  },
  'linen-280': {
    id: 'linen-280',
    label: '280gsm Warm Linen',
    description: 'Finely woven cross-hatch stationery stock with crisp fold recovery.',
    bgHex: '#faf6ef',
    paperClass: 'bg-[#faf6ef]',
    grainClass: 'linen-paper-grain',
  },
};

export const ART_MOTIFS: ArtMotif[] = [
  {
    id: 'wild-poppies',
    title: 'Wild Poppies & Sage Foliage',
    subtitle: 'Botanical Gouache with Gold Foil Trim',
    icon: 'local_florist',
    imageUrl: DEFAULT_POPPY_ARTWORK_URL,
    alt: 'Artisanal watercolor greeting card illustration of wild terracotta poppies, eucalyptus sprigs, and botanical branches with gold foil outlines on cream cotton paper.',
    promptHint: 'wild terracotta poppies, eucalyptus sprigs, and delicate gold-veined botanical stems',
    defaultOccasion: 'Birthday',
  },
  {
    id: 'olive-arch',
    title: 'Olive Branches & Terracotta Arch',
    subtitle: 'Mediterranean Watercolor & Gold Frame',
    icon: 'villa',
    imageUrl: '/src/assets/images/motif_olive_arch_1795851586313.jpg',
    alt: 'Watercolor greeting card illustration of olive branches and eucalyptus framing a warm terracotta doorway arch with delicate gold foil trim.',
    promptHint: 'Mediterranean terracotta doorway arch framed by olive branches and delicate gold foliage border',
    defaultOccasion: 'New Home',
  },
  {
    id: 'autumn-fig',
    title: 'Orchard Figs & Wild Chamomile',
    subtitle: 'Pressed Botanical Study in Sage & Ochre',
    icon: 'eco',
    imageUrl: '/src/assets/images/motif_autumn_fig_1795851587017.jpg',
    alt: 'Botanical gouache illustration of ripe orchard figs, sage fig leaves, and wild chamomile flowers with fine gold leaf accents on cream cotton paper.',
    promptHint: 'ripe orchard figs, veined sage fig leaves, and sprays of wild chamomile blossoms with antique gold leaf outlines',
    defaultOccasion: 'Thank You',
  },
  {
    id: 'coastal-cypress',
    title: 'Sunlit Cypress & Terrace Pots',
    subtitle: 'Tuscan Ink & Wash Landscape Study',
    icon: 'landscape',
    imageUrl: '/src/assets/images/motif_coastal_cypress_1795851585675.jpg',
    alt: 'Painterly watercolor and ink illustration of coastal cypress trees and terracotta pots on a sunlit terrace overlooking calm sea and hills.',
    promptHint: 'slender coastal cypress trees and terracotta herb pots overlooking a sunlit hillside terrace with warm golden sunbeams',
    defaultOccasion: 'Congrats',
  },
  {
    id: 'garden-peony',
    title: 'Blush Peonies & Rosemary Sprigs',
    subtitle: 'Heirloom Watercolor & Pressed Ferns',
    icon: 'spa',
    imageUrl: '/src/assets/images/motif_garden_peony_1795851586246.jpg',
    alt: 'Botanical watercolor illustration of blush terracotta garden peonies, trailing rosemary sprigs, and pressed fern fronds on warm textured cotton paper.',
    promptHint: 'blooming blush terracotta peonies, flowering rosemary sprigs, and delicate pressed fern fronds',
    defaultOccasion: 'Get Well',
  },
];

export const DEFAULT_CARD: GreetingCardData = {
  id: 'studio-initial-poppy',
  occasion: 'Birthday',
  tone: 'Poetic',
  recipient: 'Clara Vance',
  sender: 'Julian',
  memories:
    'Thinking of your sunlit garden terrace, your radiant laugh, and celebrating every single bloom in this new chapter.',
  motifId: 'wild-poppies',
  motifTitle: 'Wild Poppies & Sage Foliage',
  motifSubtitle: 'Botanical Gouache with Gold Foil Trim',
  customArtSeed: '',
  headline: 'To A Season In Full Bloom',
  message:
    'May this coming year unfurl like wild poppies under gentle morning light—delicate, bold, and quiet with joy.',
  insideMessage:
    'Dearest Clara, I keep returning to those long mornings on your sunlit garden terrace, where your laugh made even ordinary days feel ceremonial. Wishing you a year brimming with unhurried afternoons, bold new chapters, and every bloom you have patiently tended.',
  closingSignature: 'Always yours, Julian',
  artworkUrl: DEFAULT_POPPY_ARTWORK_URL,
  artPrompt:
    'An artisanal watercolor greeting card front illustration of wild terracotta poppies, eucalyptus sprigs, and botanical branches with delicate gold foil outlines on rich textured cream cotton paper.',
  foilFinish: 'gold',
  paperStock: 'cotton-300',
  handLettered: true,
  isAiArtwork: false,
  createdAt: '2026-11-27T10:00:00.000Z',
};

export const GALLERY_EDITIONS: GalleryEdition[] = [
  {
    id: 'edition-poppy-birthday',
    title: 'Wild Poppies Birthday',
    occasion: 'Birthday',
    tone: 'Poetic',
    motifId: 'wild-poppies',
    foilFinish: 'gold',
    paperStock: 'cotton-300',
    recipient: 'Clara Vance',
    sender: 'Julian',
    memories:
      'Thinking of your sunlit garden terrace, your radiant laugh, and celebrating every single bloom in this new chapter.',
    headline: 'To A Season In Full Bloom',
    message:
      'May this coming year unfurl like wild poppies under gentle morning light—delicate, bold, and quiet with joy.',
    insideMessage:
      'Dearest Clara, I keep returning to those long mornings on your sunlit garden terrace, where your laugh made even ordinary days feel ceremonial. Wishing you a year brimming with unhurried afternoons and every bloom you have patiently tended.',
    closingSignature: 'Always yours, Julian',
  },
  {
    id: 'edition-olive-home',
    title: 'Sunlit Threshold Housewarming',
    occasion: 'New Home',
    tone: 'Warm',
    motifId: 'olive-arch',
    foilFinish: 'copper',
    paperStock: 'deckle-350',
    recipient: 'Elena & Marco',
    sender: 'Julian',
    memories:
      'So thrilled you found a house with morning light through the kitchen windows and space for Sunday dinners.',
    headline: 'May Every Room Hold Warmth',
    message:
      'Here is to open windows, lingering Sunday tables, and the quiet joy of turning new walls into home.',
    insideMessage:
      'Dear Elena and Marco, stepping through a new doorway is one of life’s sweetest milestones. May these sunlit rooms gather decades of clinking glasses, fresh rosemary from the sill, and laughter that stays late into the evening.',
    closingSignature: 'Warmly always, Julian',
  },
  {
    id: 'edition-fig-gratitude',
    title: 'Harvest Table Thank You',
    occasion: 'Thank You',
    tone: 'Warm',
    motifId: 'autumn-fig',
    foilFinish: 'gold',
    paperStock: 'cotton-300',
    recipient: 'Nadia Moreau',
    sender: 'Julian',
    memories:
      'Thank you for hosting our weekend in the hills, baking sourdough at dawn, and making us feel completely cared for.',
    headline: 'With Full & Grateful Hearts',
    message:
      'Your generosity turns simple gatherings into heirloom memories—thank you for welcoming us so effortlessly.',
    insideMessage:
      'Dear Nadia, we are still talking about warm sourdough at sunrise and the quiet ease of your table. Thank you for giving so generously of your time, your home, and your unmistakable warmth.',
    closingSignature: 'With deep gratitude, Julian',
  },
  {
    id: 'edition-cypress-congrats',
    title: 'Horizon Milestone Congrats',
    occasion: 'Congrats',
    tone: 'Witty',
    motifId: 'coastal-cypress',
    foilFinish: 'sage',
    paperStock: 'linen-280',
    recipient: 'Theo Mercer',
    sender: 'Julian',
    memories:
      'After two years of midnight studio prototypes and relentless espresso, your architectural book is finally in print!',
    headline: 'Well Earned, Brilliantly Built',
    message:
      'You turned late-night sketches and questionable amounts of espresso into something genuinely timeless. Bravo.',
    insideMessage:
      'Theo, witnessing this project travel from dog-eared studio notebooks to a bound volume has been an absolute delight. Raise something sparkling tonight—you have earned every applause and a very long seaside afternoon.',
    closingSignature: 'Cheering loudest, Julian',
  },
  {
    id: 'edition-peony-well',
    title: 'Quiet Garden Rest',
    occasion: 'Get Well',
    tone: 'Poetic',
    motifId: 'garden-peony',
    foilFinish: 'blind',
    paperStock: 'deckle-350',
    recipient: 'Soraia Lin',
    sender: 'Julian',
    memories:
      'Sending gentle patience while you recover—bringing herbal tea and your favorite pastry stack as soon as you feel up for company.',
    headline: 'Soft Mornings & Steady Healing',
    message:
      'Take every unhurried hour you need—like garden peonies after rain, strength returns softly and in its own time.',
    insideMessage:
      'Dearest Soraia, no need to reply or rush a single thing. Let the quiet days do their gentle work, and know a pot of chamomile and warm pastries are waiting whenever you want a visitor.',
    closingSignature: 'Holding you close, Julian',
  },
];

export const INITIAL_SAVED_CARDS: GreetingCardData[] = GALLERY_EDITIONS.slice(0, 3).map(
  (ed, index) => {
    const motif = ART_MOTIFS.find((m) => m.id === ed.motifId) ?? ART_MOTIFS[0];
    return {
      id: `saved-seed-${index + 1}`,
      occasion: ed.occasion,
      tone: ed.tone,
      recipient: ed.recipient,
      sender: ed.sender,
      memories: ed.memories,
      motifId: motif.id,
      motifTitle: motif.title,
      motifSubtitle: motif.subtitle,
      customArtSeed: '',
      headline: ed.headline,
      message: ed.message,
      insideMessage: ed.insideMessage,
      closingSignature: ed.closingSignature,
      artworkUrl: motif.imageUrl,
      artPrompt: motif.promptHint,
      foilFinish: ed.foilFinish,
      paperStock: ed.paperStock,
      handLettered: true,
      isAiArtwork: false,
      createdAt: new Date(Date.now() - (index + 1) * 86400000).toISOString(),
    };
  }
);

export const DEFAULT_PREFERENCES: StudioPreferences = {
  defaultSender: 'Julian',
  defaultPaperStock: 'cotton-300',
  defaultFoilFinish: 'gold',
  handLetteredByDefault: true,
  generateLiveArtwork: true,
};
