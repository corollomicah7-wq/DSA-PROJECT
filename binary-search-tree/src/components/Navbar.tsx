import { RotateCcw } from 'lucide-react';

export type ArcadeTab = 'builder' | 'traversal' | 'stack' | 'trace';

interface NavbarProps {
  onClearTree: () => void;
  hasNodes: boolean;
  activeTab?: ArcadeTab;
  onSelectTab?: (tab: ArcadeTab) => void;
  statusLabel?: string;
}

const NAV_TABS: Array<{
  id: ArcadeTab;
  label: string;
  href: string;
  activeBg: string;
  hoverBg: string;
}> = [
  {
    id: 'builder',
    label: '[1] BUILDER',
    href: '#workbench',
    activeBg: 'bg-[#f4a7b9]',
    hoverBg: 'hover:bg-[#f4a7b9]',
  },
  {
    id: 'traversal',
    label: '[2] TRAVERSAL',
    href: '#workbench',
    activeBg: 'bg-[#f6c945]',
    hoverBg: 'hover:bg-[#f6c945]',
  },
  {
    id: 'stack',
    label: '[3] CALL STACK',
    href: '#stack-guide',
    activeBg: 'bg-[#f6c945]',
    hoverBg: 'hover:bg-[#f6c945]',
  },
  {
    id: 'trace',
    label: '[4] TRACE',
    href: '#traversals-guide',
    activeBg: 'bg-[#f4a7b9]',
    hoverBg: 'hover:bg-[#f4a7b9]',
  },
];

export function Navbar({
  onClearTree,
  hasNodes,
  activeTab = 'builder',
  onSelectTab,
  statusLabel,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b-[3px] border-[#18181b] bg-[#fdf6e3]">
      <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        {/* Zone 1: Arcade Header Wordmark */}
        <a
          href="#workbench"
          onClick={() => onSelectTab?.('builder')}
          className="flex shrink-0 items-center gap-3"
        >
          <span className="arcade-box bg-[#f6c945] px-2.5 py-1.5 font-pixel text-xs text-[#18181b]">
            BST
          </span>
          <div className="flex flex-col">
            <span className="font-pixel text-[9px] text-[#18181b] opacity-80">
              BACK TO 90S ★ 1 PLAYER
            </span>
            <span className="font-pixel text-sm tracking-tight text-[#18181b] sm:text-base">
              BINARY SEARCH TREE
            </span>
          </div>
        </a>

        {/* Zone 2: Arcade Navigation Tabs */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-2 lg:flex"
        >
          {NAV_TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <a
                key={tab.id}
                href={tab.href}
                onClick={(e) => {
                  if (onSelectTab) {
                    e.preventDefault();
                    onSelectTab(tab.id);
                  }
                }}
                className={`arcade-btn whitespace-nowrap px-3 py-2 text-[10px] text-[#18181b] ${
                  isActive ? tab.activeBg : `bg-[#fdf6e3] ${tab.hoverBg}`
                }`}
              >
                {tab.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Status Pill + Clear Tree Button */}
        <div className="flex shrink-0 items-center gap-2.5">
          {statusLabel && (
            <span className="arcade-box hidden whitespace-nowrap bg-[#5ca45b] px-3 py-2 font-pixel text-[9px] text-[#18181b] sm:inline-block">
              {statusLabel}
            </span>
          )}
          <button
            type="button"
            onClick={onClearTree}
            disabled={!hasNodes}
            className="arcade-btn flex items-center gap-2 whitespace-nowrap bg-[#d95d47] px-3 py-2 text-[10px] text-white hover:brightness-105"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>CLEAR TREE</span>
          </button>
        </div>
      </div>
    </header>
  );
}