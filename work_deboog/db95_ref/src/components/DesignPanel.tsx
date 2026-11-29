import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Box,
  ChevronDown,
  ChevronRight,
  Columns,
  Eye,
  Layout,
  Maximize,
  MessageSquare,
  MousePointer,
  Palette,
  Square,
  Type,
} from 'lucide-react';
import {
  DesignStyleItem,
  PageDesignReport,
  ProjectPage,
  ReturnPositionState,
} from '../engine/types';
import { analyzePageDesign } from '../engine/domEngine';

interface DesignPanelProps {
  pages: ProjectPage[];
  activePageId: string;
  onSelectPage: (pageId: string) => void;
  onShowElements: (pageId: string, selectors: string[], label: string) => void;
  returnState: ReturnPositionState | null;
  onReturnToPrevious: () => void;
}

type CategoryKey =
  | 'colors'
  | 'fonts'
  | 'spacing'
  | 'buttons'
  | 'borders'
  | 'cards'
  | 'dimensions'
  | 'grids'
  | 'modals';

const CATEGORY_CONFIG: {
  key: CategoryKey;
  title: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { key: 'colors', title: 'Colors and backgrounds', icon: Palette },
  { key: 'fonts', title: 'Fonts, sizes, and weights', icon: Type },
  { key: 'spacing', title: 'Spacing, gaps, margins, and padding', icon: Maximize },
  { key: 'buttons', title: 'Buttons and icons', icon: MousePointer },
  { key: 'borders', title: 'Borders, lines, and corners', icon: Square },
  { key: 'cards', title: 'Cards, sections, and shadows', icon: Box },
  { key: 'dimensions', title: 'Widths and heights', icon: Layout },
  { key: 'grids', title: 'Grids and columns', icon: Columns },
  { key: 'modals', title: 'Popups and modals', icon: MessageSquare },
];

export const DesignPanel: React.FC<DesignPanelProps> = ({
  pages,
  activePageId,
  onSelectPage,
  onShowElements,
  returnState,
  onReturnToPrevious,
}) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [expandedGroups, setExpandedGroups] = useState<Record<string, boolean>>({
    colors: true,
    fonts: true,
    spacing: true,
    buttons: false,
    borders: false,
    cards: false,
    dimensions: false,
    grids: false,
    modals: true,
  });

  const activePage = pages.find((p) => p.id === activePageId) || pages[0];

  const report: PageDesignReport = useMemo(() => {
    return analyzePageDesign(activePage);
  }, [activePage]);

  const toggleGroup = (key: string) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filterItems = (items: DesignStyleItem[]): DesignStyleItem[] => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (i) =>
        i.title.toLowerCase().includes(q) ||
        i.friendlyExplanation.toLowerCase().includes(q) ||
        i.whereUsed.toLowerCase().includes(q) ||
        i.rawValue.toLowerCase().includes(q)
    );
  };

  return (
    <div className="flex flex-col h-full bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
      {/* Top Bar: Actual Uploaded Pages Selector + Search + Return */}
      <div className="px-4 py-3 border-b border-[#E2E8F0] bg-[#F8FAFC] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {pages.map((page) => {
              const isSelected = page.id === activePage.id;
              return (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => onSelectPage(page.id)}
                  className={`px-3 py-1.5 text-[13px] font-medium rounded-md border transition-colors whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#3459DD] text-white border-[#3459DD]'
                      : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
                  }`}
                >
                  {page.name}
                </button>
              );
            })}
          </div>

          {returnState && (
            <button
              type="button"
              onClick={onReturnToPrevious}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold text-[#3459DD] bg-[#EEF2FF] hover:bg-[#E0E7FF] border border-[#C7D2FE] rounded-md transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return</span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search styles on ${activePage.name}...`}
            className="flex-1 px-3 py-1.5 text-[13px] bg-white border border-[#CBD5E1] rounded-md text-[#0F172A] placeholder:text-[#64748B]"
          />
          <button
            type="button"
            onClick={() => {
              const allOpen = Object.values(expandedGroups).every(Boolean);
              const nextState: Record<string, boolean> = {};
              CATEGORY_CONFIG.forEach((c) => {
                nextState[c.key] = !allOpen;
              });
              setExpandedGroups(nextState);
            }}
            className="px-2.5 py-1.5 text-[13px] font-medium text-[#475569] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md whitespace-nowrap"
          >
            {Object.values(expandedGroups).every(Boolean) ? 'Collapse All' : 'Expand All'}
          </button>
        </div>
      </div>

      {/* Expandable Style Categories for the Selected Page */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0]">
        {CATEGORY_CONFIG.map(({ key, title, icon: Icon }) => {
          const items = filterItems(report[key]);
          const isOpen = Boolean(expandedGroups[key]);

          return (
            <div key={key} className="bg-white">
              <button
                type="button"
                onClick={() => toggleGroup(key)}
                className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#F8FAFC] transition-colors"
              >
                <div className="flex items-center gap-2.5">
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-[#64748B]" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  )}
                  <Icon className="w-4 h-4 text-[#3459DD]" />
                  <span className="text-[14px] font-semibold text-[#0F172A]">{title}</span>
                </div>
                <span className="text-[13px] font-medium text-[#64748B] tabular-nums">
                  {items.length} {items.length === 1 ? 'style' : 'styles'}
                </span>
              </button>

              {isOpen && (
                <div className="px-4 pb-3 space-y-2">
                  {items.length === 0 ? (
                    <div className="py-2 text-[13px] text-[#64748B]">
                      No matching items on {activePage.name}.
                    </div>
                  ) : (
                    items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-3 p-2.5 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md hover:border-[#CBD5E1] transition-colors"
                      >
                        <div className="flex items-start gap-2.5 min-w-0">
                          {item.colorSwatch && (
                            <span
                              className="w-5 h-5 rounded border border-[#CBD5E1] shrink-0 mt-0.5"
                              style={{ backgroundColor: item.colorSwatch }}
                            />
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-[13px] font-semibold text-[#0F172A]">
                                {item.title}
                              </span>
                              <span className="text-[13px] text-[#64748B] tabular-nums">
                                · {item.count} {item.count === 1 ? 'match' : 'matches'}
                              </span>
                            </div>
                            <p className="text-[13px] text-[#334155] mt-0.5 leading-snug">
                              {item.friendlyExplanation}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onShowElements(item.pageId, item.selectors, item.title)
                          }
                          className="flex items-center gap-1 px-2.5 py-1.5 text-[13px] font-medium text-[#3459DD] bg-white hover:bg-[#EEF2FF] border border-[#CBD5E1] rounded-md shrink-0 transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Show</span>
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
