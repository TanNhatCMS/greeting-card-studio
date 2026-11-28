import { useState } from 'react';
import { STUDIO_LOGO_URL } from '../data/atelierData';
import type { NavTab } from '../types';

interface StudioHeaderProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  savedCount: number;
  senderName: string;
}

const DESKTOP_NAV: { id: NavTab; label: string }[] = [
  { id: 'studio', label: 'Studio' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'saved', label: 'Saved' },
  { id: 'settings', label: 'Settings' },
];

export function StudioHeader({
  activeTab,
  onSelectTab,
  savedCount,
  senderName,
}: StudioHeaderProps) {
  const [logoError, setLogoError] = useState(false);

  return (
    <header className="fixed top-0 inset-x-0 z-50 bg-surface/85 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.03)] border-b border-outline-variant/20 pt-safe">
      <div className="max-w-7xl mx-auto h-16 px-4 lg:px-8 flex items-center justify-between gap-4 lg:gap-8">
        {/* Brand Zone */}
        <button
          type="button"
          onClick={() => onSelectTab('studio')}
          className="flex items-center gap-2.5 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg py-1"
        >
          {!logoError ? (
            <img
              alt="Greeting Card Studio Atelier Logo"
              className="h-8 w-8 rounded-md object-contain flex-shrink-0"
              src={STUDIO_LOGO_URL}
              referrerPolicy="no-referrer"
              onError={() => setLogoError(true)}
            />
          ) : (
            <div className="h-8 w-8 rounded-md bg-primary-fixed/70 text-primary flex items-center justify-center flex-shrink-0">
              <span className="material-symbols-outlined text-[18px]">local_florist</span>
            </div>
          )}

          <div className="flex flex-col min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-serif text-[22px] font-medium text-on-surface tracking-tight truncate leading-none whitespace-nowrap">
                Studio
              </span>
              <span className="px-1.5 py-0.5 rounded-full bg-secondary-container text-on-secondary-container text-[10px] leading-[14px] uppercase font-bold tracking-[0.08em] whitespace-nowrap">
                Atelier
              </span>
            </div>
            <span className="text-[10px] leading-[14px] font-bold text-on-surface-variant truncate uppercase tracking-widest mt-0.5">
              Atelier Studio
            </span>
          </div>
        </button>

        {/* Desktop Center Navigation */}
        <nav
          aria-label="Primary studio navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {DESKTOP_NAV.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded ${
                  isActive
                    ? 'text-primary font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-primary rounded-full" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions Zone */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <button
            type="button"
            onClick={() => onSelectTab('saved')}
            title="View saved creations"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 min-h-[36px] rounded-full bg-surface-container-low hover:bg-surface-container transition-colors shadow-[inset_0_0_6px_rgba(223,213,198,0.25)] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary"
          >
            <span className="material-symbols-outlined text-secondary text-[15px]">
              folder_special
            </span>
            <span className="text-[11px] font-bold text-secondary tabular-nums">
              {savedCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectTab('settings')}
            title={`Atelier profile (${senderName || 'Studio'})`}
            aria-label="Open Atelier Settings"
            className="w-9 h-9 rounded-full bg-primary hover:bg-primary-container text-on-primary flex items-center justify-center flex-shrink-0 shadow-[0_2px_6px_rgba(159,60,22,0.25)] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
          >
            <span className="material-symbols-outlined text-[18px]">person</span>
          </button>
        </div>
      </div>
    </header>
  );
}
