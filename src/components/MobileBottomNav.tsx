import type { NavTab } from '../types';

interface MobileBottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  savedCount: number;
}

const TABS: { id: NavTab; label: string; icon: string }[] = [
  { id: 'studio', label: 'Studio', icon: 'draw' },
  { id: 'gallery', label: 'Gallery', icon: 'palette' },
  { id: 'saved', label: 'Saved', icon: 'bookmark' },
  { id: 'settings', label: 'Settings', icon: 'tune' },
];

export function MobileBottomNav({
  activeTab,
  onSelectTab,
  savedCount,
}: MobileBottomNavProps) {
  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden fixed bottom-0 inset-x-0 z-50 pb-safe bg-surface/92 backdrop-blur-xl shadow-[0_-2px_12px_rgba(33,30,28,0.05)] border-t border-outline-variant/20"
    >
      <div className="flex justify-around items-center h-16 px-1">
        {TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectTab(tab.id)}
              className={`relative flex flex-col items-center justify-center min-w-[56px] min-h-[44px] px-2 py-1 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-lg ${
                isActive
                  ? 'text-primary font-bold'
                  : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              <span className="material-symbols-outlined text-[22px]">
                {tab.icon}
              </span>
              <span className="text-[10px] leading-[14px] tracking-wide mt-0.5 font-semibold whitespace-nowrap">
                {tab.label}
                {tab.id === 'saved' && savedCount > 0 ? ` (${savedCount})` : ''}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
