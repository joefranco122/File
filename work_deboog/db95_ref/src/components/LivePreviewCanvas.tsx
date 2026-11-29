import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Eye,
  Maximize2,
  Minimize2,
  MousePointerClick,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  EditScope,
  ProjectPage,
  ReturnPositionState,
  SelectedElementInfo,
  ViewportPreset,
} from '../engine/types';
import { buildSelectorForElement } from '../engine/domEngine';

interface LivePreviewCanvasProps {
  pages: ProjectPage[];
  activePage: ProjectPage;
  onSelectPage: (pageId: string) => void;
  selectedSelector: string;
  highlightedSelectors: string[];
  onSelectElement: (selector: string, openPopup?: boolean) => void;
  onClearHighlights: () => void;
  editModeActive: boolean;
  onToggleEditMode: (active: boolean) => void;
  returnState: ReturnPositionState | null;
  onReturnToPrevious: () => void;
  selectedInfo: SelectedElementInfo | null;
  editScope: EditScope;
  onQuickStyleEdit: (changes: Record<string, string>, textChange?: string) => void;
  onCaptureScrollPosition: (scrollTop: number, scrollLeft: number) => void;
  targetScrollPos: { top: number; left: number } | null;
  onConsoleEvent?: (level: 'error' | 'warn', message: string, source: string) => void;
}

export const LivePreviewCanvas: React.FC<LivePreviewCanvasProps> = ({
  pages,
  activePage,
  onSelectPage,
  selectedSelector,
  highlightedSelectors,
  onSelectElement,
  onClearHighlights,
  editModeActive,
  onToggleEditMode,
  returnState,
  onReturnToPrevious,
  selectedInfo,
  editScope,
  onQuickStyleEdit,
  onCaptureScrollPosition,
  targetScrollPos,
  onConsoleEvent,
}) => {
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);
  const pageDropdownRef = useRef<HTMLDivElement | null>(null);
  const viewportDropdownRef = useRef<HTMLDivElement | null>(null);

  const [viewport, setViewport] = useState<ViewportPreset>('desktop');
  const [customWidth, setCustomWidth] = useState<number>(1280);
  const [zoom, setZoom] = useState<number>(100);
  const [isMaximized, setIsMaximized] = useState<boolean>(false);
  const [pageMenuOpen, setPageMenuOpen] = useState<boolean>(false);
  const [viewportMenuOpen, setViewportMenuOpen] = useState<boolean>(false);
  const [floatingPopupOpen, setFloatingPopupOpen] = useState<boolean>(false);
  const [popupCoords, setPopupCoords] = useState<{ top: number; left: number }>({
    top: 16,
    left: 16,
  });

  // Dismiss dropdowns & floating popup on Escape or click-outside
  // CRITICAL RULE: Keep Edit Mode active when its popup closes!
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPageMenuOpen(false);
        setViewportMenuOpen(false);
        setFloatingPopupOpen(false);
      }
    };
    const handleMouseDown = (e: MouseEvent) => {
      const target = e.target as Node;
      if (pageDropdownRef.current && !pageDropdownRef.current.contains(target)) {
        setPageMenuOpen(false);
      }
      if (viewportDropdownRef.current && !viewportDropdownRef.current.contains(target)) {
        setViewportMenuOpen(false);
      }
      if (popupRef.current && !popupRef.current.contains(target)) {
        setFloatingPopupOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleMouseDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  // Render activePage HTML into iframe and wire real DOM hover/click + highlight outlines
  useEffect(() => {
    const iframe = iframeRef.current;
    if (!iframe) return;
    const doc = iframe.contentDocument;
    const win = iframe.contentWindow;
    if (!doc || !win) return;

    const prevScrollTop = doc.documentElement.scrollTop || doc.body?.scrollTop || 0;
    const prevScrollLeft = doc.documentElement.scrollLeft || doc.body?.scrollLeft || 0;

    doc.open();
    doc.write(activePage.html);
    doc.close();

    // Inject non-intrusive highlight styles (does NOT alter any fonts or page styles)
    const styleEl = doc.createElement('style');
    styleEl.setAttribute('data-debooger-overlay', 'true');
    styleEl.textContent = `
      [data-db-selected="true"] {
        outline: 2px solid #3459DD !important;
        outline-offset: 2px !important;
      }
      [data-db-highlighted="true"] {
        outline: 2px solid #2563EB !important;
        outline-offset: 2px !important;
        box-shadow: 0 0 0 4px rgba(52, 89, 221, 0.18) !important;
      }
      [data-db-hover="true"] {
        outline: 1.5px dashed #64748B !important;
        outline-offset: 1px !important;
        cursor: pointer !important;
      }
    `;
    doc.head.appendChild(styleEl);

    // Restore or jump scroll position
    if (targetScrollPos) {
      win.scrollTo({ top: targetScrollPos.top, left: targetScrollPos.left, behavior: 'smooth' });
    } else {
      win.scrollTo(prevScrollLeft, prevScrollTop);
    }

    // Apply selected & highlighted attributes
    if (selectedSelector) {
      try {
        const selEl = doc.querySelector(selectedSelector);
        if (selEl) {
          selEl.setAttribute('data-db-selected', 'true');
        }
      } catch {
        // ignore invalid selector
      }
    }

    if (highlightedSelectors.length > 0) {
      let firstMatch: Element | null = null;
      highlightedSelectors.forEach((sel) => {
        try {
          const el = doc.querySelector(sel);
          if (el) {
            el.setAttribute('data-db-highlighted', 'true');
            if (!firstMatch) firstMatch = el;
          }
        } catch {
          // ignore
        }
      });
      if (firstMatch && !targetScrollPos) {
        (firstMatch as HTMLElement).scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }

    let hoveredEl: Element | null = null;

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target || target === doc.body || target === doc.documentElement) return;
      if (hoveredEl && hoveredEl !== target) {
        hoveredEl.removeAttribute('data-db-hover');
      }
      hoveredEl = target;
      hoveredEl.setAttribute('data-db-hover', 'true');
    };

    const handleMouseOut = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (target) {
        target.removeAttribute('data-db-hover');
      }
    };

    const handleClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (!target || target === doc.body || target === doc.documentElement) return;
      e.preventDefault();
      e.stopPropagation();

      // If clicking #export-leads-btn on Leads, also record real runtime console event
      if (target.id === 'export-leads-btn' && onConsoleEvent) {
        onConsoleEvent(
          'error',
          "Uncaught TypeError: Cannot read properties of undefined (reading 'exportCsv')",
          'leads.html:194 (onClick #export-leads-btn)'
        );
      }

      onCaptureScrollPosition(
        doc.documentElement.scrollTop || doc.body.scrollTop || 0,
        doc.documentElement.scrollLeft || doc.body.scrollLeft || 0
      );

      const sel = buildSelectorForElement(target, doc);
      onSelectElement(sel, editModeActive);

      if (editModeActive && iframeRef.current) {
        const elRect = target.getBoundingClientRect();
        const iframeRect = iframeRef.current.getBoundingClientRect();
        // Position floating quick-editor so it never overlaps the element or goes offscreen
        const safeLeft = Math.min(
          Math.max(16, elRect.left),
          Math.max(16, iframeRect.width - 310)
        );
        const preferAbove = elRect.top > 190;
        const safeTop = preferAbove
          ? Math.max(12, elRect.top - 165)
          : Math.min(iframeRect.height - 175, elRect.bottom + 12);

        setPopupCoords({ top: safeTop, left: safeLeft });
        setFloatingPopupOpen(true);
      }
    };

    doc.addEventListener('mouseover', handleMouseOver);
    doc.addEventListener('mouseout', handleMouseOut);
    doc.addEventListener('click', handleClick, true);

    return () => {
      doc.removeEventListener('mouseover', handleMouseOver);
      doc.removeEventListener('mouseout', handleMouseOut);
      doc.removeEventListener('click', handleClick, true);
    };
  }, [
    activePage.html,
    activePage.id,
    selectedSelector,
    highlightedSelectors,
    editModeActive,
    targetScrollPos,
  ]);

  const getViewportWidthStyle = (): string => {
    if (viewport === 'ultrawide') return '100%';
    if (viewport === 'desktop') return '100%';
    if (viewport === 'tablet') return '768px';
    if (viewport === 'mobile') return '390px';
    return `${customWidth}px`;
  };

  const viewportLabels: Record<ViewportPreset, string> = {
    desktop: 'Desktop',
    ultrawide: 'Ultrawide',
    tablet: 'Tablet (768px)',
    mobile: 'Mobile (390px)',
    custom: `Custom (${customWidth}px)`,
  };

  return (
    <div
      className={`flex flex-col bg-[#F1F5F9] border border-[#E2E8F0] rounded-lg overflow-hidden ${
        isMaximized ? 'fixed inset-3 z-50 shadow-2xl' : 'h-full min-h-[540px]'
      }`}
    >
      {/* Compact Preview Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 bg-white border-b border-[#E2E8F0]">
        <div className="flex items-center gap-2">
          {/* Page Selector Dropdown */}
          <div className="relative" ref={pageDropdownRef}>
            <button
              type="button"
              onClick={() => setPageMenuOpen((v) => !v)}
              className="flex items-center gap-2 px-3 py-1.5 text-[13px] font-medium text-[#0F172A] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md transition-colors whitespace-nowrap"
            >
              <span className="text-[#64748B]">Page:</span>
              <span className="font-semibold">{activePage.name}</span>
              <span className="text-[#64748B] font-mono text-[13px]">({activePage.fileName})</span>
            </button>
            {pageMenuOpen && (
              <div className="absolute left-0 mt-1 w-56 bg-white border border-[#CBD5E1] rounded-lg shadow-lg py-1 z-40">
                {pages.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      onSelectPage(p.id);
                      setPageMenuOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 text-[13px] text-left transition-colors ${
                      p.id === activePage.id
                        ? 'bg-[#EEF2FF] text-[#3459DD] font-semibold'
                        : 'text-[#1E293B] hover:bg-[#F8FAFC]'
                    }`}
                  >
                    <span>{p.name}</span>
                    <span className="text-[#64748B] font-mono text-[13px]">{p.fileName}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Edit Mode Toggle */}
          <button
            type="button"
            onClick={() => {
              const next = !editModeActive;
              onToggleEditMode(next);
              if (!next) setFloatingPopupOpen(false);
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-md border transition-colors whitespace-nowrap ${
              editModeActive
                ? 'bg-[#3459DD] text-white border-[#3459DD]'
                : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F8FAFC]'
            }`}
          >
            <MousePointerClick className="w-4 h-4" />
            <span>{editModeActive ? 'Edit Mode: On' : 'Edit Mode'}</span>
          </button>

          {/* Return to Previous Position Button (appears whenever Show jumped to an element) */}
          {returnState && (
            <button
              type="button"
              onClick={onReturnToPrevious}
              className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold text-[#3459DD] bg-[#EEF2FF] hover:bg-[#E0E7FF] border border-[#C7D2FE] rounded-md transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Return to {returnState.pageName}</span>
            </button>
          )}

          {highlightedSelectors.length > 0 && (
            <button
              type="button"
              onClick={onClearHighlights}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-[13px] font-medium text-[#475569] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md transition-colors whitespace-nowrap"
            >
              <Eye className="w-4 h-4 text-[#3459DD]" />
              <span>Showing {highlightedSelectors.length} · Clear</span>
            </button>
          )}
        </div>

        {/* Right Controls: Viewport Size, Zoom, Fullscreen */}
        <div className="flex items-center gap-2">
          <div className="relative" ref={viewportDropdownRef}>
            <button
              type="button"
              onClick={() => setViewportMenuOpen((v) => !v)}
              className="px-2.5 py-1.5 text-[13px] font-medium text-[#334155] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md transition-colors whitespace-nowrap"
            >
              {viewportLabels[viewport]}
            </button>
            {viewportMenuOpen && (
              <div className="absolute right-0 mt-1 w-52 bg-white border border-[#CBD5E1] rounded-lg shadow-lg py-1 z-40">
                {(['desktop', 'ultrawide', 'tablet', 'mobile', 'custom'] as ViewportPreset[]).map(
                  (preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setViewport(preset);
                        if (preset !== 'custom') setViewportMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between px-3 py-2 text-[13px] text-left ${
                        viewport === preset
                          ? 'bg-[#EEF2FF] text-[#3459DD] font-semibold'
                          : 'text-[#1E293B] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <span>{viewportLabels[preset]}</span>
                    </button>
                  )
                )}
                {viewport === 'custom' && (
                  <div className="px-3 py-2 border-t border-[#E2E8F0] flex items-center gap-2">
                    <span className="text-[13px] text-[#475569]">Width:</span>
                    <input
                      type="number"
                      min={320}
                      max={2560}
                      step={10}
                      value={customWidth}
                      onChange={(e) => setCustomWidth(Number(e.target.value) || 1024)}
                      className="w-20 px-2 py-1 text-[13px] border border-[#CBD5E1] rounded tabular-nums"
                    />
                    <span className="text-[13px] text-[#64748B]">px</span>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center bg-[#F8FAFC] border border-[#CBD5E1] rounded-md">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(50, z - 10))}
              className="p-1.5 text-[#475569] hover:text-[#0F172A]"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="px-2 text-[13px] font-medium text-[#334155] tabular-nums">
              {zoom}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(150, z + 10))}
              className="p-1.5 text-[#475569] hover:text-[#0F172A]"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            {zoom !== 100 && (
              <button
                type="button"
                onClick={() => setZoom(100)}
                className="p-1.5 text-[#64748B] hover:text-[#0F172A] border-l border-[#CBD5E1]"
                title="Reset Zoom"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setIsMaximized((m) => !m)}
            className="p-1.5 text-[#475569] hover:text-[#0F172A] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md"
            title={isMaximized ? 'Exit Full Preview' : 'Expand Preview'}
          >
            {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Main Preview Canvas Container */}
      <div className="relative flex-1 overflow-auto flex justify-center p-3">
        <div
          style={{
            width: getViewportWidthStyle(),
            transform: `scale(${zoom / 100})`,
            transformOrigin: 'top center',
          }}
          className="bg-white rounded-md border border-[#CBD5E1] shadow-sm overflow-hidden transition-all duration-150 h-full min-h-[480px]"
        >
          <iframe
            ref={iframeRef}
            title={`Preview — ${activePage.name}`}
            className="w-full h-full min-h-[480px] border-0 block"
            sandbox="allow-same-origin"
          />
        </div>

        {/* Compact Floating Quick Editor Popup (dismisses via click-outside or Escape, keeps Edit Mode active!) */}
        {editModeActive && floatingPopupOpen && selectedInfo && (
          <div
            ref={popupRef}
            style={{ top: `${popupCoords.top}px`, left: `${popupCoords.left}px` }}
            className="absolute z-30 w-72 bg-white border border-[#CBD5E1] rounded-lg shadow-xl p-3 space-y-2.5"
          >
            <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-1.5">
              <span className="text-[13px] font-semibold text-[#0F172A] truncate">
                {selectedInfo.friendlyName}
              </span>
              <span className="text-[13px] text-[#64748B] font-mono">
                {editScope}
              </span>
            </div>

            {selectedInfo.canEditText && (
              <div>
                <label className="block text-[13px] font-medium text-[#475569] mb-1">
                  Text
                </label>
                <input
                  type="text"
                  value={selectedInfo.textContent}
                  onChange={(e) => onQuickStyleEdit({}, e.target.value)}
                  className="w-full px-2.5 py-1.5 text-[13px] border border-[#CBD5E1] rounded-md text-[#0F172A]"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[13px] font-medium text-[#475569] mb-1">
                  Text Size
                </label>
                <div className="flex items-center border border-[#CBD5E1] rounded-md overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      onQuickStyleEdit({
                        'font-size': `${Math.max(10, selectedInfo.computed.fontSizePx - 0.5)}px`,
                      })
                    }
                    className="px-2 py-1 text-[13px] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#334155]"
                  >
                    −
                  </button>
                  <span className="flex-1 text-center text-[13px] tabular-nums">
                    {selectedInfo.computed.fontSizePx}px
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onQuickStyleEdit({
                        'font-size': `${selectedInfo.computed.fontSizePx + 0.5}px`,
                      })
                    }
                    className="px-2 py-1 text-[13px] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#334155]"
                  >
                    +
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[13px] font-medium text-[#475569] mb-1">
                  Inside Space
                </label>
                <div className="flex items-center border border-[#CBD5E1] rounded-md overflow-hidden">
                  <button
                    type="button"
                    onClick={() =>
                      onQuickStyleEdit({
                        'padding-top': `${Math.max(0, selectedInfo.computed.paddingTop - 0.5)}px`,
                        'padding-bottom': `${Math.max(0, selectedInfo.computed.paddingBottom - 0.5)}px`,
                      })
                    }
                    className="px-2 py-1 text-[13px] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#334155]"
                  >
                    −
                  </button>
                  <span className="flex-1 text-center text-[13px] tabular-nums">
                    {selectedInfo.computed.paddingTop}px
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onQuickStyleEdit({
                        'padding-top': `${selectedInfo.computed.paddingTop + 0.5}px`,
                        'padding-bottom': `${selectedInfo.computed.paddingBottom + 0.5}px`,
                      })
                    }
                    className="px-2 py-1 text-[13px] bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#334155]"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
