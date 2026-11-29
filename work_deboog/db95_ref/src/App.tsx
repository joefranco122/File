/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckSquare,
  Download,
  Eye,
  Home,
  Layers,
  Palette,
  Sliders,
  Sparkles,
  Upload,
  Wrench,
} from 'lucide-react';
import {
  AuditIssue,
  ConsoleEventItem,
  EditScope,
  HistoryEntry,
  MainTab,
  ProjectPage,
  ReturnPositionState,
} from './engine/types';
import { DEFAULT_PROJECT_BUNDLE } from './engine/sampleProjects';
import {
  applyAuditQuickFix,
  applyElementActionToPage,
  applyStyleEditToProject,
  inspectElementInPage,
} from './engine/domEngine';
import { LivePreviewCanvas } from './components/LivePreviewCanvas';
import { DesignPanel } from './components/DesignPanel';
import { EditPanel } from './components/EditPanel';
import { AuditPanel } from './components/AuditPanel';
import {
  FeaturesView,
  HomeView,
  QualityView,
  ToolsView,
  UploadModal,
} from './components/SecondaryPages';

const NAV_ITEMS: {
  id: MainTab;
  label: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'viewer', label: 'Viewer', icon: Eye },
  { id: 'design', label: 'Design', icon: Palette },
  { id: 'edit', label: 'Edit', icon: Sliders },
  { id: 'audit', label: 'Audit', icon: CheckSquare },
  { id: 'quality', label: 'Quality', icon: Sparkles },
  { id: 'features', label: 'Features', icon: Layers },
  { id: 'tools', label: 'Tools', icon: Wrench },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<MainTab>('design');
  const [projectName, setProjectName] = useState<string>(DEFAULT_PROJECT_BUNDLE.name);
  const [pages, setPages] = useState<ProjectPage[]>(DEFAULT_PROJECT_BUNDLE.pages);
  const [activePageId, setActivePageId] = useState<string>(
    DEFAULT_PROJECT_BUNDLE.pages[0].id
  );
  const [consoleEvents, setConsoleEvents] = useState<ConsoleEventItem[]>(
    DEFAULT_PROJECT_BUNDLE.initialConsoleEvents
  );

  // Selection, Highlighting & Show/Return Navigation State
  const [selectedSelector, setSelectedSelector] = useState<string>(
    '#send-email-btn'
  );
  const [highlightedSelectors, setHighlightedSelectors] = useState<string[]>([]);
  const [editModeActive, setEditModeActive] = useState<boolean>(true);
  const [editScope, setEditScope] = useState<EditScope>('individual');

  const [currentScrollPos, setCurrentScrollPos] = useState<{
    top: number;
    left: number;
  }>({ top: 0, left: 0 });
  const [targetScrollPos, setTargetScrollPos] = useState<{
    top: number;
    left: number;
  } | null>(null);
  const [returnState, setReturnState] = useState<ReturnPositionState | null>(null);

  // Undo / Redo History Stack
  const [undoStack, setUndoStack] = useState<HistoryEntry[]>([]);
  const [redoStack, setRedoStack] = useState<HistoryEntry[]>([]);

  // Upload Modal State
  const [uploadModalOpen, setUploadModalOpen] = useState<boolean>(false);

  // Global Escape handler for Upload Modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUploadModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const activePage = useMemo(() => {
    return pages.find((p) => p.id === activePageId) || pages[0];
  }, [pages, activePageId]);

  const selectedInfo = useMemo(() => {
    return inspectElementInPage(activePage, pages, selectedSelector);
  }, [activePage, pages, selectedSelector]);

  const pushHistory = useCallback(
    (label: string, nextPages: ProjectPage[]) => {
      setUndoStack((prev) => [
        ...prev.slice(-29),
        {
          id: `hist-${Date.now()}`,
          label,
          timestamp: Date.now(),
          pages: pages.map((p) => ({ ...p })),
        },
      ]);
      setRedoStack([]);
      setPages(nextPages);
    },
    [pages]
  );

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1];
    setRedoStack((prev) => [
      ...prev,
      {
        id: `redo-${Date.now()}`,
        label: last.label,
        timestamp: Date.now(),
        pages: pages.map((p) => ({ ...p })),
      },
    ]);
    setPages(last.pages);
    setUndoStack((prev) => prev.slice(0, -1));
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const next = redoStack[redoStack.length - 1];
    setUndoStack((prev) => [
      ...prev,
      {
        id: `undo-${Date.now()}`,
        label: next.label,
        timestamp: Date.now(),
        pages: pages.map((p) => ({ ...p })),
      },
    ]);
    setPages(next.pages);
    setRedoStack((prev) => prev.slice(0, -1));
  };

  // Show Elements in Preview & Store Return Position
  const handleShowElements = (
    targetPageId: string,
    selectors: string[],
    label: string
  ) => {
    setReturnState({
      pageId: activePage.id,
      pageName: activePage.name,
      scrollTop: currentScrollPos.top,
      scrollLeft: currentScrollPos.left,
      previousTab: activeTab,
      description: label,
    });
    setTargetScrollPos(null);
    setActivePageId(targetPageId);
    setHighlightedSelectors(selectors);
    if (selectors.length > 0) {
      setSelectedSelector(selectors[0]);
    }
  };

  // Return to Previous Page & Scroll Position
  const handleReturnToPrevious = () => {
    if (!returnState) return;
    setActivePageId(returnState.pageId);
    setTargetScrollPos({
      top: returnState.scrollTop,
      left: returnState.scrollLeft,
    });
    setHighlightedSelectors([]);
    setReturnState(null);
  };

  // Apply Live Style or Text Edit
  const handleApplyStyle = (
    changes: Record<string, string>,
    textChange?: string
  ) => {
    if (!selectedInfo) return;
    const updated = applyStyleEditToProject(
      pages,
      activePage.id,
      selectedInfo.selector,
      editScope,
      changes,
      textChange
    );
    pushHistory('Edit style', updated);
  };

  // Apply Element Move, Duplicate, Delete, or Reset
  const handleElementAction = (
    action: 'move-up' | 'move-down' | 'duplicate' | 'delete' | 'reset-element'
  ) => {
    if (!selectedInfo) return;
    const { updatedPage, nextSelector } = applyElementActionToPage(
      activePage,
      selectedInfo.selector,
      action
    );
    const nextPages = pages.map((p) =>
      p.id === activePage.id ? updatedPage : p
    );
    pushHistory(`Element ${action}`, nextPages);
    setSelectedSelector(nextSelector);
  };

  // Apply One-Click Fix from Audit
  const handleAuditQuickFix = (issue: AuditIssue) => {
    const nextPages = applyAuditQuickFix(pages, issue);
    pushHistory(`Fix: ${issue.title}`, nextPages);
  };

  // Handle Uploading HTML / CSS / DB.94 Project Files
  const handleUploadFiles = async (fileList: FileList) => {
    const uploadedPages: ProjectPage[] = [];
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i];
      const text = await file.text();

      if (file.name.endsWith('.json') || file.name.endsWith('.db') || file.name.includes('DB.')) {
        try {
          const parsed = JSON.parse(text);
          if (Array.isArray(parsed.pages) && parsed.pages.length > 0) {
            setProjectName(parsed.name || file.name.replace(/\.[^.]+$/, ''));
            setPages(parsed.pages);
            setActivePageId(parsed.pages[0].id);
            setUndoStack([]);
            setRedoStack([]);
            return;
          }
        } catch {
          // If it's an HTML file named DB.94, treat as HTML page below
        }
      }

      const cleanName = file.name
        .replace(/\.(html?|txt|db)$/i, '')
        .replace(/[-_]/g, ' ');
      const formattedName =
        cleanName.charAt(0).toUpperCase() + cleanName.slice(1);
      uploadedPages.push({
        id: `page-${Date.now()}-${i}`,
        name: formattedName || `Page ${i + 1}`,
        fileName: file.name.endsWith('.html') ? file.name : `${file.name}.html`,
        html: text.includes('<body')
          ? text
          : `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${formattedName}</title></head><body style="padding:24px;">${text}</body></html>`,
        originalHtml: text,
        lastModified: Date.now(),
      });
    }

    if (uploadedPages.length > 0) {
      const nextPages = [...pages, ...uploadedPages];
      pushHistory('Upload files', nextPages);
      setActivePageId(uploadedPages[0].id);
    }
  };

  const handlePasteHtmlPage = (name: string, html: string) => {
    const id = `custom-${Date.now()}`;
    const fileName = `${name.toLowerCase().replace(/\s+/g, '-')}.html`;
    const newPage: ProjectPage = {
      id,
      name,
      fileName,
      html: html.includes('<body')
        ? html
        : `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${name}</title></head><body style="padding:24px;">${html}</body></html>`,
      originalHtml: html,
      lastModified: Date.now(),
    };
    const nextPages = [...pages, newPage];
    pushHistory(`Add ${name}`, nextPages);
    setActivePageId(id);
  };

  // Export Project as DB.95 Bundle
  const handleExportVersion95 = () => {
    const bundle = {
      version: 'DB.95',
      previousVersion: 'DB.94',
      exportedAt: new Date().toISOString(),
      name: projectName,
      pages,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'DB.95.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleExportSinglePage = (page: ProjectPage) => {
    const blob = new Blob([page.html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = page.fileName;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleApplyInterToAllUploadedPages = () => {
    const nextPages = pages.map((p) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(p.html, 'text/html');
      doc.body.style.fontFamily = "'Inter', -apple-system, BlinkMacSystemFont, sans-serif";
      return {
        ...p,
        html: `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`,
        lastModified: Date.now(),
      };
    });
    pushHistory('Apply Inter font to all pages', nextPages);
  };

  const handleFormatHtml = () => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(activePage.html, 'text/html');
    const formatted = `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`;
    const nextPages = pages.map((p) =>
      p.id === activePage.id ? { ...p, html: formatted, lastModified: Date.now() } : p
    );
    pushHistory('Format HTML', nextPages);
  };

  const handleRecordConsoleEvent = (
    level: 'error' | 'warn',
    message: string,
    sourceLocation: string
  ) => {
    setConsoleEvents((prev) => {
      const existingIdx = prev.findIndex(
        (e) => e.message === message && e.pageId === activePage.id
      );
      const nowTime = new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      if (existingIdx > -1) {
        const updated = [...prev];
        updated[existingIdx] = {
          ...updated[existingIdx],
          repeatCount: updated[existingIdx].repeatCount + 1,
          timestamp: nowTime,
        };
        return updated;
      }
      return [
        {
          id: `evt-${Date.now()}`,
          pageId: activePage.id,
          pageName: activePage.name,
          level,
          message,
          sourceLocation,
          timestamp: nowTime,
          repeatCount: 1,
        },
        ...prev,
      ];
    });
  };

  const handleResetProject = () => {
    setPages(
      DEFAULT_PROJECT_BUNDLE.pages.map((p) => ({
        ...p,
        html: p.originalHtml,
      }))
    );
    setConsoleEvents(DEFAULT_PROJECT_BUNDLE.initialConsoleEvents);
    setUndoStack([]);
    setRedoStack([]);
    setHighlightedSelectors([]);
    setReturnState(null);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] font-sans">
      {/* Top Navigation Bar — Clean 3-Zone Contract */}
      <header className="flex items-center justify-between gap-6 px-5 py-2.5 bg-white border-b border-[#E2E8F0] sticky top-0 z-30">
        {/* Zone 1: Brand Wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            setActiveTab('home');
          }}
          className="text-[16px] font-bold tracking-tight text-[#0F172A] whitespace-nowrap shrink-0"
        >
          DEBOOGER
        </a>

        {/* Zone 2: Main Page Navigation Tabs */}
        <nav className="flex items-center gap-1 overflow-x-auto py-0.5">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-[#EEF2FF] text-[#3459DD] font-semibold'
                    : 'text-[#475569] hover:text-[#0F172A] hover:bg-[#F8FAFC]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setUploadModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium text-[#334155] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-3.5 h-3.5 text-[#3459DD]" />
            <span>Upload DB.94</span>
          </button>
          <button
            type="button"
            onClick={handleExportVersion95}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-[13px] font-semibold text-white bg-[#3459DD] hover:bg-[#2948B8] rounded-md transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Save DB.95</span>
          </button>
        </div>
      </header>

      {/* Main Workspace Container — Preserves Preview Space on Desktop & Ultrawide */}
      <main className="flex-1 p-3 md:p-4 max-w-[2400px] w-full mx-auto flex flex-col">
        {activeTab === 'viewer' ? (
          <div className="flex-1 h-[calc(100vh-76px)]">
            <LivePreviewCanvas
              pages={pages}
              activePage={activePage}
              onSelectPage={(id) => {
                setActivePageId(id);
                setHighlightedSelectors([]);
              }}
              selectedSelector={selectedSelector}
              highlightedSelectors={highlightedSelectors}
              onSelectElement={(sel) => setSelectedSelector(sel)}
              onClearHighlights={() => setHighlightedSelectors([])}
              editModeActive={editModeActive}
              onToggleEditMode={setEditModeActive}
              returnState={returnState}
              onReturnToPrevious={handleReturnToPrevious}
              selectedInfo={selectedInfo}
              editScope={editScope}
              onQuickStyleEdit={handleApplyStyle}
              onCaptureScrollPosition={(top, left) =>
                setCurrentScrollPos({ top, left })
              }
              targetScrollPos={targetScrollPos}
              onConsoleEvent={handleRecordConsoleEvent}
            />
          </div>
        ) : (
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-4 min-h-[calc(100vh-84px)]">
            {/* Left Organized Active Page Panel (5 columns on desktop, 4 on ultrawide) */}
            <div className="lg:col-span-5 xl:col-span-4 flex flex-col h-[calc(100vh-84px)]">
              {activeTab === 'home' && (
                <div className="h-full overflow-y-auto pr-0.5">
                  <HomeView
                    projectName={projectName}
                    pages={pages}
                    activePageId={activePage.id}
                    consoleEvents={consoleEvents}
                    onSelectPageAndNavigate={(pageId, tab) => {
                      setActivePageId(pageId);
                      setActiveTab(tab);
                    }}
                    onUploadFiles={handleUploadFiles}
                    onExportVersion95={handleExportVersion95}
                    onResetProject={handleResetProject}
                  />
                </div>
              )}

              {activeTab === 'design' && (
                <DesignPanel
                  pages={pages}
                  activePageId={activePage.id}
                  onSelectPage={(id) => {
                    setActivePageId(id);
                    setHighlightedSelectors([]);
                  }}
                  onShowElements={handleShowElements}
                  returnState={returnState}
                  onReturnToPrevious={handleReturnToPrevious}
                />
              )}

              {activeTab === 'edit' && (
                <EditPanel
                  selectedInfo={selectedInfo}
                  editScope={editScope}
                  onChangeScope={setEditScope}
                  onApplyStyle={handleApplyStyle}
                  onElementAction={handleElementAction}
                  canUndo={undoStack.length > 0}
                  canRedo={redoStack.length > 0}
                  onUndo={handleUndo}
                  onRedo={handleRedo}
                />
              )}

              {activeTab === 'audit' && (
                <AuditPanel
                  pages={pages}
                  consoleEvents={consoleEvents}
                  onShowElement={handleShowElements}
                  onQuickFixIssue={handleAuditQuickFix}
                  returnState={returnState}
                  onReturnToPrevious={handleReturnToPrevious}
                />
              )}

              {activeTab === 'quality' && (
                <QualityView
                  pages={pages}
                  onShowElement={handleShowElements}
                  returnState={returnState}
                  onReturnToPrevious={handleReturnToPrevious}
                />
              )}

              {activeTab === 'features' && (
                <FeaturesView
                  pages={pages}
                  onShowElement={handleShowElements}
                  returnState={returnState}
                  onReturnToPrevious={handleReturnToPrevious}
                />
              )}

              {activeTab === 'tools' && (
                <ToolsView
                  pages={pages}
                  activePage={activePage}
                  onExportVersion95={handleExportVersion95}
                  onExportSinglePage={handleExportSinglePage}
                  onFormatHtml={handleFormatHtml}
                  onApplyInterToAllUploadedPages={handleApplyInterToAllUploadedPages}
                  onTriggerConsoleEvent={() =>
                    handleRecordConsoleEvent(
                      'warn',
                      'Manual diagnostic check executed from Tools panel.',
                      `${activePage.fileName}:1`
                    )
                  }
                  onResetProject={handleResetProject}
                />
              )}
            </div>

            {/* Right Live Preview Workspace (7 columns on desktop, 8 on ultrawide) */}
            <div className="lg:col-span-7 xl:col-span-8 flex flex-col h-[calc(100vh-84px)]">
              <LivePreviewCanvas
                pages={pages}
                activePage={activePage}
                onSelectPage={(id) => {
                  setActivePageId(id);
                  setHighlightedSelectors([]);
                }}
                selectedSelector={selectedSelector}
                highlightedSelectors={highlightedSelectors}
                onSelectElement={(sel) => setSelectedSelector(sel)}
                onClearHighlights={() => setHighlightedSelectors([])}
                editModeActive={editModeActive}
                onToggleEditMode={setEditModeActive}
                returnState={returnState}
                onReturnToPrevious={handleReturnToPrevious}
                selectedInfo={selectedInfo}
                editScope={editScope}
                onQuickStyleEdit={handleApplyStyle}
                onCaptureScrollPosition={(top, left) =>
                  setCurrentScrollPos({ top, left })
                }
                targetScrollPos={targetScrollPos}
                onConsoleEvent={handleRecordConsoleEvent}
              />
            </div>
          </div>
        )}
      </main>

      {/* Upload Modal (Click-Outside & Escape Dismissal) */}
      <UploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        onUploadFiles={handleUploadFiles}
        onPasteHtmlPage={handlePasteHtmlPage}
      />
    </div>
  );
}
