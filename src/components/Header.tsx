import { ViewRoute } from '../types/course';

interface HeaderProps {
  currentView: ViewRoute;
  onNavigate: (view: ViewRoute) => void;
  onPrimaryAction: () => void;
  primaryLabel: string;
}

const NAV_ITEMS: { id: ViewRoute; label: string }[] = [
  { id: 'home', label: 'Course Map' },
  { id: 'playgrounds', label: 'Playgrounds' },
  { id: 'sprint', label: 'Quick Quiz' },
  { id: 'progress', label: 'Progress' },
];

export function Header({
  currentView,
  onNavigate,
  onPrimaryAction,
  primaryLabel,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 bg-[#F6F8FB]/92 backdrop-blur-md border-b border-[#E2E8F0]">
      <div className="max-w-[1200px] mx-auto px-5 md:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-[19px] font-bold tracking-[-0.02em] text-[#0F172A] whitespace-nowrap shrink-0 hover:text-[#0284C7] transition-colors cursor-pointer"
        >
          Pattern Lab
        </button>

        {/* Zone 2: 4 clean single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {NAV_ITEMS.map((item) => {
            const active =
              currentView === item.id ||
              (currentView === 'module' && item.id === 'home');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`relative py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#0F172A] font-semibold'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[2px] h-[2px] rounded-full bg-[#0284C7]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action button */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="px-4 py-2 text-sm font-medium text-white bg-[#0284C7] hover:bg-[#0369A1] active:scale-[0.98] rounded-lg transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            {primaryLabel}
          </button>
        </div>
      </div>

      {/* Compact single-row mobile nav */}
      <nav
        aria-label="Mobile navigation"
        className="flex md:hidden items-center justify-around border-t border-[#E2E8F0] px-2 h-10 text-xs font-medium bg-[#F6F8FB]"
      >
        {NAV_ITEMS.map((item) => {
          const active =
            currentView === item.id ||
            (currentView === 'module' && item.id === 'home');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`px-2 py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                active ? 'text-[#0284C7] font-semibold' : 'text-[#475569]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
