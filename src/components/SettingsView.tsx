import {
  FOIL_FINISHES,
  FOIL_ORDER,
  PAPER_STOCKS,
  STUDIO_THEMES,
  THEME_ORDER,
} from '../data/atelierData';
import type {
  FoilFinishId,
  PaperStockId,
  StudioPreferences,
  StudioThemeId,
} from '../types';

interface SettingsViewProps {
  preferences: StudioPreferences;
  themeId: StudioThemeId;
  currentPaperStock: PaperStockId;
  currentFoilFinish: FoilFinishId;
  onSelectTheme: (theme: StudioThemeId) => void;
  onUpdatePreferences: (next: Partial<StudioPreferences>) => void;
  onApplyStockToActiveCard: (stock: PaperStockId) => void;
  onApplyFoilToActiveCard: (foil: FoilFinishId) => void;
}

const PAPER_ORDER: PaperStockId[] = ['cotton-300', 'deckle-350', 'linen-280'];

export function SettingsView({
  preferences,
  themeId,
  currentPaperStock,
  currentFoilFinish,
  onSelectTheme,
  onUpdatePreferences,
  onApplyStockToActiveCard,
  onApplyFoilToActiveCard,
}: SettingsViewProps) {
  return (
    <section className="max-w-3xl mx-auto flex flex-col gap-6 pb-8">
      <div>
        <h1 className="font-serif text-[28px] lg:text-[34px] leading-tight font-medium text-on-surface">
          Atelier Settings
        </h1>
        <p className="text-[14px] leading-[22px] text-on-surface-variant mt-1">
          Configure your studio style, paper stock, foil press finish, default signature, and artwork workflow.
        </p>
      </div>

      {/* Studio Style Switcher: Cream / Midnight / Sakura */}
      <div className="rounded-2xl bg-surface-container-lowest p-5 border border-outline-variant/20 shadow-sm space-y-3">
        <div>
          <h2 className="font-serif text-[19px] font-medium text-on-surface">
            Phong cách Atelier (Studio Style)
          </h2>
          <p className="text-[13px] text-on-surface-variant mt-0.5">
            Chuyển đổi bảng màu giấy, phong bì và bản xuất PNG giữa Kem, Nửa đêm và Hoa anh đào.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {THEME_ORDER.map((id) => {
            const theme = STUDIO_THEMES[id];
            const active = themeId === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectTheme(id)}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                  active
                    ? 'border-primary bg-surface-container-low ring-2 ring-primary/15'
                    : 'border-outline-variant/25 hover:border-outline'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-7 h-7 rounded-full border border-outline-variant/60 flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: theme.swatchBg }}
                  >
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: theme.swatchAccent }}
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold text-on-surface truncate">
                      {theme.shortLabel}
                    </p>
                    <p className="text-[11px] text-on-surface-variant truncate">
                      {theme.englishName}
                    </p>
                  </div>
                </div>
                {active && (
                  <span className="material-symbols-outlined text-[18px] text-primary flex-shrink-0">
                    check_circle
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Default Sender Name */}
      <div className="rounded-2xl bg-surface-container-lowest p-5 border border-outline-variant/20 shadow-sm space-y-3">
        <div>
          <h2 className="font-serif text-[19px] font-medium text-on-surface">
            Stationery Signature
          </h2>
          <p className="text-[13px] text-on-surface-variant mt-0.5">
            Pre-fills your sender name when starting fresh cards or loading gallery editions.
          </p>
        </div>

        <div className="max-w-sm bg-surface-container-low rounded-xl px-3.5 py-2.5 border border-outline-variant/30 flex items-center gap-2.5">
          <span className="material-symbols-outlined text-[18px] text-tertiary">
            favorite
          </span>
          <input
            type="text"
            aria-label="Default sender name"
            value={preferences.defaultSender}
            onChange={(e) =>
              onUpdatePreferences({ defaultSender: e.target.value })
            }
            placeholder="Your signature name"
            className="w-full bg-transparent text-[14px] text-on-surface focus:outline-none"
          />
        </div>
      </div>

      {/* Paper Stock Selector */}
      <div className="rounded-2xl bg-surface-container-lowest p-5 border border-outline-variant/20 shadow-sm space-y-3">
        <div>
          <h2 className="font-serif text-[19px] font-medium text-on-surface">
            Paper Stock &amp; Grain
          </h2>
          <p className="text-[13px] text-on-surface-variant mt-0.5">
            Updates the physical plinth background warmth and exported 3:4 card paper tone.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PAPER_ORDER.map((stockId) => {
            const stock = PAPER_STOCKS[stockId];
            const active = currentPaperStock === stockId;
            return (
              <button
                key={stockId}
                type="button"
                onClick={() => {
                  onUpdatePreferences({ defaultPaperStock: stockId });
                  onApplyStockToActiveCard(stockId);
                }}
                className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                  active
                    ? 'border-primary bg-surface-container-low ring-2 ring-primary/15'
                    : 'border-outline-variant/25 hover:border-outline'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`w-6 h-6 rounded-full border border-outline-variant/60 ${stock.paperClass} ${stock.grainClass}`}
                  />
                  {active && (
                    <span className="material-symbols-outlined text-[18px] text-primary">
                      check_circle
                    </span>
                  )}
                </div>
                <p className="text-[13px] font-semibold text-on-surface">
                  {stock.label}
                </p>
                <p className="text-[12px] text-on-surface-variant leading-[17px] mt-1">
                  {stock.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Foil Finish Selector */}
      <div className="rounded-2xl bg-surface-container-lowest p-5 border border-outline-variant/20 shadow-sm space-y-3">
        <div>
          <h2 className="font-serif text-[19px] font-medium text-on-surface">
            Foil Stamping Finish
          </h2>
          <p className="text-[13px] text-on-surface-variant mt-0.5">
            Choose the metallic foil accent stamped onto your 3:4 cover border and signature.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {FOIL_ORDER.map((foilId) => {
            const foil = FOIL_FINISHES[foilId];
            const active = currentFoilFinish === foilId;
            return (
              <button
                key={foilId}
                type="button"
                onClick={() => {
                  onUpdatePreferences({ defaultFoilFinish: foilId });
                  onApplyFoilToActiveCard(foilId);
                }}
                className={`p-3 rounded-xl border text-left transition-all cursor-pointer flex flex-col gap-2 ${
                  active
                    ? 'border-primary bg-surface-container-low ring-2 ring-primary/15'
                    : 'border-outline-variant/25 hover:border-outline'
                }`}
              >
                <span
                  className="w-7 h-7 rounded-full border border-black/10"
                  style={{ background: foil.swatchStyle }}
                />
                <span className="text-[13px] font-semibold text-on-surface">
                  {foil.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Generation Preferences */}
      <div className="rounded-2xl bg-surface-container-lowest p-5 border border-outline-variant/20 shadow-sm space-y-4">
        <h2 className="font-serif text-[19px] font-medium text-on-surface">
          Atelier Engine Options
        </h2>

        <label className="flex items-start justify-between gap-4 cursor-pointer">
          <div>
            <p className="text-[14px] font-semibold text-on-surface">
              Generate Bespoke 3:4 AI Cover Artwork
            </p>
            <p className="text-[12px] text-on-surface-variant mt-0.5">
              When enabled, clicking Generate Bespoke Card composes copy with Gemini and requests fresh 3:4 botanical artwork. Disable to refresh copy only while keeping your chosen motif illustration.
            </p>
          </div>
          <input
            type="checkbox"
            checked={preferences.generateLiveArtwork}
            onChange={(e) =>
              onUpdatePreferences({ generateLiveArtwork: e.target.checked })
            }
            className="mt-1 h-5 w-5 accent-[#9f3c16] rounded cursor-pointer flex-shrink-0"
          />
        </label>

        <div className="h-px bg-surface-container" />

        <label className="flex items-start justify-between gap-4 cursor-pointer">
          <div>
            <p className="text-[14px] font-semibold text-on-surface">
              Hand-Lettered Italic Cadence
            </p>
            <p className="text-[12px] text-on-surface-variant mt-0.5">
              Set new greeting cards in italic editorial serif prose rather than upright sans-serif.
            </p>
          </div>
          <input
            type="checkbox"
            checked={preferences.handLetteredByDefault}
            onChange={(e) =>
              onUpdatePreferences({ handLetteredByDefault: e.target.checked })
            }
            className="mt-1 h-5 w-5 accent-[#9f3c16] rounded cursor-pointer flex-shrink-0"
          />
        </label>
      </div>
    </section>
  );
}
