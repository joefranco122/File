import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Copy,
  Download,
  Eye,
  FileCode,
  FolderUp,
  Layers,
  RotateCcw,
  Sparkles,
  Terminal,
  Upload,
  AlertTriangle,
} from 'lucide-react';
import {
  ConsoleEventItem,
  MainTab,
  ProjectPage,
  ReturnPositionState,
} from '../engine/types';
import {
  detectProjectFeatures,
  runProjectAudit,
  runQualityAnalysis,
} from '../engine/domEngine';

/* ============================================================================
 * 1. HOME PAGE — Compact Project Overview, DB.94 -> DB.95 Uploader, Page List
 * ==========================================================================*/
interface HomeViewProps {
  projectName: string;
  pages: ProjectPage[];
  activePageId: string;
  consoleEvents: ConsoleEventItem[];
  onSelectPageAndNavigate: (pageId: string, tab: MainTab) => void;
  onUploadFiles: (files: FileList) => void;
  onExportVersion95: () => void;
  onResetProject: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  projectName,
  pages,
  activePageId,
  consoleEvents,
  onSelectPageAndNavigate,
  onUploadFiles,
  onExportVersion95,
  onResetProject,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const auditIssues = useMemo(
    () => runProjectAudit(pages, consoleEvents),
    [pages, consoleEvents]
  );
  const errorCount = auditIssues.filter((i) => i.severity === 'error').length;
  const warningCount = auditIssues.filter((i) => i.severity === 'warning').length;

  return (
    <div className="space-y-4">
      {/* Top Bar: Active File Version DB.94 -> Next DB.95 + Upload & Export */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 bg-white border border-[#E2E8F0] rounded-lg">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-md bg-[#EEF2FF] border border-[#C7D2FE] flex items-center justify-center text-[#3459DD] font-bold text-[14px]">
            95
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[15px] font-bold text-[#0F172A]">
                {projectName}
              </span>
              <span className="text-[13px] font-medium text-[#64748B]">
                · Loaded: DB.94 → Next: DB.95
              </span>
            </div>
            <div className="text-[13px] text-[#475569] tabular-nums">
              {pages.length} Pages · {errorCount} Errors · {warningCount} Warnings
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept=".html,.htm,.css,.json,.db,.txt"
            onChange={(e) => {
              if (e.target.files && e.target.files.length > 0) {
                onUploadFiles(e.target.files);
                e.target.value = '';
              }
            }}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-medium text-[#0F172A] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md transition-colors"
          >
            <Upload className="w-4 h-4 text-[#3459DD]" />
            <span>Upload Files (DB.94 / HTML)</span>
          </button>

          <button
            type="button"
            onClick={onExportVersion95}
            className="flex items-center gap-1.5 px-3.5 py-2 text-[13px] font-semibold text-white bg-[#3459DD] hover:bg-[#2948B8] rounded-md transition-colors"
          >
            <Download className="w-4 h-4" />
            <span>Export DB.95</span>
          </button>

          <button
            type="button"
            onClick={onResetProject}
            className="flex items-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#475569] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] rounded-md transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Pages in Project Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
        <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
          <span className="text-[14px] font-semibold text-[#0F172A]">
            Project Pages ({pages.length})
          </span>
          <span className="text-[13px] text-[#64748B]">
            Select a page to view, inspect styles, edit, or audit
          </span>
        </div>

        <div className="divide-y divide-[#E2E8F0]">
          {pages.map((page) => {
            const pageIssues = auditIssues.filter((i) => i.pageId === page.id);
            const isCurrent = page.id === activePageId;

            return (
              <div
                key={page.id}
                className={`flex flex-wrap items-center justify-between gap-3 px-4 py-3 ${
                  isCurrent ? 'bg-[#EEF2FF]/40' : 'hover:bg-[#F8FAFC]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <FileCode className="w-4 h-4 text-[#3459DD] shrink-0" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[14px] font-semibold text-[#0F172A]">
                        {page.name}
                      </span>
                      <span className="text-[13px] font-mono text-[#64748B]">
                        {page.fileName}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[13px] text-[#475569] tabular-nums mr-2">
                    {pageIssues.length} {pageIssues.length === 1 ? 'issue' : 'issues'}
                  </span>

                  <button
                    type="button"
                    onClick={() => onSelectPageAndNavigate(page.id, 'viewer')}
                    className="px-2.5 py-1.5 text-[13px] font-medium text-[#334155] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md"
                  >
                    Viewer
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectPageAndNavigate(page.id, 'design')}
                    className="px-2.5 py-1.5 text-[13px] font-medium text-[#334155] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md"
                  >
                    Design
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectPageAndNavigate(page.id, 'edit')}
                    className="px-2.5 py-1.5 text-[13px] font-medium text-[#3459DD] bg-[#EEF2FF] hover:bg-[#E0E7FF] border border-[#C7D2FE] rounded-md"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onSelectPageAndNavigate(page.id, 'audit')}
                    className="px-2.5 py-1.5 text-[13px] font-medium text-[#334155] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md"
                  >
                    Audit
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. QUALITY PAGE — Simple Website Health Checks with Show / Return
 * ==========================================================================*/
interface QualityViewProps {
  pages: ProjectPage[];
  onShowElement: (pageId: string, selectors: string[], label: string) => void;
  returnState: ReturnPositionState | null;
  onReturnToPrevious: () => void;
}

export const QualityView: React.FC<QualityViewProps> = ({
  pages,
  onShowElement,
  returnState,
  onReturnToPrevious,
}) => {
  const metrics = useMemo(() => runQualityAnalysis(pages), [pages]);
  const [openMetricId, setOpenMetricId] = useState<string>('readability');

  return (
    <div className="flex flex-col h-full bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
      <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
        <span className="text-[14px] font-semibold text-[#0F172A]">
          Quality Checks ({metrics.length})
        </span>
        {returnState && (
          <button
            type="button"
            onClick={onReturnToPrevious}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold text-[#3459DD] bg-[#EEF2FF] hover:bg-[#E0E7FF] border border-[#C7D2FE] rounded-md"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return</span>
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0]">
        {metrics.map((metric) => {
          const isOpen = openMetricId === metric.id;
          return (
            <div key={metric.id} className="bg-white">
              <button
                type="button"
                onClick={() => setOpenMetricId(isOpen ? '' : metric.id)}
                className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#F8FAFC]"
              >
                <div className="flex items-center gap-2.5">
                  {isOpen ? (
                    <ChevronDown className="w-4 h-4 text-[#64748B]" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-[#64748B]" />
                  )}
                  <span className="text-[14px] font-semibold text-[#0F172A]">
                    {metric.title}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-[13px] tabular-nums">
                  <span className="text-[#475569]">
                    {metric.passedCount}/{metric.totalCount} passed
                  </span>
                  <span
                    className={`font-semibold ${
                      metric.score >= 95
                        ? 'text-[#15803D]'
                        : metric.score >= 80
                        ? 'text-[#D97706]'
                        : 'text-[#DC2626]'
                    }`}
                  >
                    {metric.score}%
                  </span>
                </div>
              </button>

              {isOpen && (
                <div className="px-4 pb-3 space-y-1.5">
                  {metric.items.map((item, idx) => (
                    <div
                      key={`${metric.id}-${idx}`}
                      className="flex items-center justify-between gap-2 px-3 py-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded-md"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {item.passed ? (
                          <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
                        )}
                        <span className="text-[13px] font-medium text-[#0F172A] truncate">
                          {item.label}
                        </span>
                        <span className="text-[13px] text-[#64748B] shrink-0">
                          · {item.pageName} · {item.detail}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          onShowElement(item.pageId, [item.selector], item.label)
                        }
                        className="flex items-center gap-1 px-2.5 py-1 text-[13px] font-medium text-[#3459DD] bg-white hover:bg-[#EEF2FF] border border-[#CBD5E1] rounded-md shrink-0"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Show</span>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. FEATURES PAGE — Detected Website Features by Page
 * ==========================================================================*/
interface FeaturesViewProps {
  pages: ProjectPage[];
  onShowElement: (pageId: string, selectors: string[], label: string) => void;
  returnState: ReturnPositionState | null;
  onReturnToPrevious: () => void;
}

export const FeaturesView: React.FC<FeaturesViewProps> = ({
  pages,
  onShowElement,
  returnState,
  onReturnToPrevious,
}) => {
  const [selectedPageFilter, setSelectedPageFilter] = useState<string>('all');
  const features = useMemo(() => detectProjectFeatures(pages), [pages]);

  const visibleFeatures =
    selectedPageFilter === 'all'
      ? features
      : features.filter((f) => f.pageId === selectedPageFilter);

  return (
    <div className="flex flex-col h-full bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
      <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedPageFilter('all')}
            className={`px-2.5 py-1 text-[13px] font-medium rounded border ${
              selectedPageFilter === 'all'
                ? 'bg-[#3459DD] text-white border-[#3459DD]'
                : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
            }`}
          >
            All Pages ({features.length})
          </button>
          {pages.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedPageFilter(p.id)}
              className={`px-2.5 py-1 text-[13px] font-medium rounded border ${
                selectedPageFilter === p.id
                  ? 'bg-[#3459DD] text-white border-[#3459DD]'
                  : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>

        {returnState && (
          <button
            type="button"
            onClick={onReturnToPrevious}
            className="flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-semibold text-[#3459DD] bg-[#EEF2FF] hover:bg-[#E0E7FF] border border-[#C7D2FE] rounded-md"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return</span>
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0]">
        {visibleFeatures.map((feat) => (
          <div
            key={feat.id}
            className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#F8FAFC]"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-[14px] font-semibold text-[#0F172A]">
                  {feat.name}
                </span>
                <span className="text-[13px] text-[#64748B]">
                  · {feat.category} · {feat.pageName}
                </span>
              </div>
              <div className="text-[13px] text-[#334155] mt-0.5">
                {feat.simpleDescription} ·{' '}
                <span
                  className={
                    feat.status === 'Working'
                      ? 'text-[#15803D] font-medium'
                      : 'text-[#D97706] font-medium'
                  }
                >
                  {feat.statusNote}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onShowElement(feat.pageId, [feat.selector], feat.name)
              }
              className="flex items-center gap-1 px-2.5 py-1.5 text-[13px] font-medium text-[#3459DD] bg-white hover:bg-[#EEF2FF] border border-[#CBD5E1] rounded-md shrink-0"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Show</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. TOOLS PAGE — Real Export, Clean HTML, CSS Extractor, Console Tester
 * ==========================================================================*/
interface ToolsViewProps {
  pages: ProjectPage[];
  activePage: ProjectPage;
  onExportVersion95: () => void;
  onExportSinglePage: (page: ProjectPage) => void;
  onFormatHtml: () => void;
  onApplyInterToAllUploadedPages: () => void;
  onTriggerConsoleEvent: () => void;
  onResetProject: () => void;
}

export const ToolsView: React.FC<ToolsViewProps> = ({
  pages,
  activePage,
  onExportVersion95,
  onExportSinglePage,
  onFormatHtml,
  onApplyInterToAllUploadedPages,
  onTriggerConsoleEvent,
  onResetProject,
}) => {
  const [copiedMsg, setCopiedMsg] = useState<string>('');

  const extractedInlineEdits = useMemo(() => {
    const lines: string[] = [];
    pages.forEach((p) => {
      const parser = new DOMParser();
      const doc = parser.parseFromString(p.html, 'text/html');
      const styled = Array.from(doc.body.querySelectorAll('[style]'));
      styled.forEach((el) => {
        const tag = el.tagName.toLowerCase();
        const id = el.id ? `#${el.id}` : '';
        const cls =
          el.className && typeof el.className === 'string'
            ? `.${el.className.trim().split(/\s+/)[0]}`
            : '';
        lines.push(
          `/* ${p.fileName} */ ${tag}${id || cls} { ${el.getAttribute('style')} }`
        );
      });
    });
    return lines.length > 0
      ? lines.join('\n')
      : '/* No inline edits made yet. Edit any item to generate CSS rules here. */';
  }, [pages]);

  const handleCopyCss = () => {
    navigator.clipboard?.writeText(extractedInlineEdits);
    setCopiedMsg('Copied CSS');
    setTimeout(() => setCopiedMsg(''), 2000);
  };

  return (
    <div className="flex flex-col h-full bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
      <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] flex items-center justify-between">
        <span className="text-[14px] font-semibold text-[#0F172A]">
          Project Tools
        </span>
        <span className="text-[13px] text-[#64748B]">
          Active Page: {activePage.name} ({activePage.fileName})
        </span>
      </div>

      <div className="p-4 space-y-3 overflow-y-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onExportVersion95}
            className="flex items-center justify-between px-3.5 py-2.5 bg-[#EEF2FF] hover:bg-[#E0E7FF] border border-[#C7D2FE] rounded-md text-left transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Download className="w-4 h-4 text-[#3459DD]" />
              <span className="text-[13px] font-semibold text-[#3459DD]">
                Export Project Bundle (DB.95)
              </span>
            </div>
            <span className="text-[13px] text-[#3459DD] font-mono">JSON/HTML</span>
          </button>

          <button
            type="button"
            onClick={() => onExportSinglePage(activePage)}
            className="flex items-center justify-between px-3.5 py-2.5 bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md text-left transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <FileCode className="w-4 h-4 text-[#334155]" />
              <span className="text-[13px] font-medium text-[#0F172A]">
                Download {activePage.fileName}
              </span>
            </div>
            <span className="text-[13px] text-[#64748B]">HTML</span>
          </button>

          <button
            type="button"
            onClick={onApplyInterToAllUploadedPages}
            className="flex items-center justify-between px-3.5 py-2.5 bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md text-left transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Sparkles className="w-4 h-4 text-[#3459DD]" />
              <span className="text-[13px] font-medium text-[#0F172A]">
                Apply Inter Font to All Uploaded Pages
              </span>
            </div>
            <span className="text-[13px] text-[#64748B]">All Pages</span>
          </button>

          <button
            type="button"
            onClick={onFormatHtml}
            className="flex items-center justify-between px-3.5 py-2.5 bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md text-left transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Layers className="w-4 h-4 text-[#334155]" />
              <span className="text-[13px] font-medium text-[#0F172A]">
                Clean Up HTML Spacing
              </span>
            </div>
            <span className="text-[13px] text-[#64748B]">{activePage.name}</span>
          </button>

          <button
            type="button"
            onClick={onTriggerConsoleEvent}
            className="flex items-center justify-between px-3.5 py-2.5 bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md text-left transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <Terminal className="w-4 h-4 text-[#334155]" />
              <span className="text-[13px] font-medium text-[#0F172A]">
                Test Console Event in Audit
              </span>
            </div>
            <span className="text-[13px] text-[#64748B]">Log</span>
          </button>

          <button
            type="button"
            onClick={onResetProject}
            className="flex items-center justify-between px-3.5 py-2.5 bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-md text-left transition-colors"
          >
            <div className="flex items-center gap-2.5">
              <RotateCcw className="w-4 h-4 text-[#DC2626]" />
              <span className="text-[13px] font-medium text-[#991B1B]">
                Reset All Pages to Original
              </span>
            </div>
            <span className="text-[13px] text-[#991B1B]">Reset</span>
          </button>
        </div>

        {/* Live Edited CSS Output Box */}
        <div className="border border-[#E2E8F0] rounded-md overflow-hidden">
          <div className="flex items-center justify-between px-3 py-2 bg-[#F8FAFC] border-b border-[#E2E8F0]">
            <span className="text-[13px] font-semibold text-[#0F172A]">
              Edited Stylesheet Rules
            </span>
            <button
              type="button"
              onClick={handleCopyCss}
              className="flex items-center gap-1 px-2.5 py-1 text-[13px] font-medium text-[#3459DD] bg-white hover:bg-[#EEF2FF] border border-[#CBD5E1] rounded"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>{copiedMsg || 'Copy CSS'}</span>
            </button>
          </div>
          <pre className="p-3 bg-white text-[13px] font-mono text-[#1E293B] overflow-x-auto max-h-48">
            {extractedInlineEdits}
          </pre>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. UPLOAD MODAL — Compact Modal Following Click-Outside & Escape Dismissal
 * ==========================================================================*/
interface UploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadFiles: (files: FileList) => void;
  onPasteHtmlPage: (name: string, html: string) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({
  isOpen,
  onClose,
  onUploadFiles,
  onPasteHtmlPage,
}) => {
  const modalBoxRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [pageName, setPageName] = useState<string>('');
  const [rawHtml, setRawHtml] = useState<string>('');
  const [showPasteSection, setShowPasteSection] = useState<boolean>(false);

  if (!isOpen) return null;

  return (
    <div
      onMouseDown={(e) => {
        if (modalBoxRef.current && !modalBoxRef.current.contains(e.target as Node)) {
          onClose();
        }
      }}
      className="fixed inset-0 z-50 bg-[#0F172A]/30 flex items-center justify-center p-4"
    >
      <div
        ref={modalBoxRef}
        className="w-full max-w-md bg-white border border-[#CBD5E1] rounded-lg shadow-xl p-4 space-y-3"
      >
        <div className="flex items-center justify-between border-b border-[#F1F5F9] pb-2">
          <span className="text-[15px] font-bold text-[#0F172A]">
            Upload Project or HTML (DB.94 → DB.95)
          </span>
          <span className="text-[13px] text-[#64748B]">Esc to close</span>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".html,.htm,.css,.json,.db,.txt"
          onChange={(e) => {
            if (e.target.files && e.target.files.length > 0) {
              onUploadFiles(e.target.files);
              onClose();
            }
          }}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full flex flex-col items-center justify-center gap-2 py-6 px-4 bg-[#F8FAFC] hover:bg-[#EEF2FF]/60 border-2 border-dashed border-[#CBD5E1] hover:border-[#3459DD] rounded-lg transition-colors"
        >
          <FolderUp className="w-6 h-6 text-[#3459DD]" />
          <span className="text-[14px] font-semibold text-[#0F172A]">
            Choose HTML or DB.94 Project Files
          </span>
        </button>

        {/* Expandable Paste HTML Option */}
        <div className="border border-[#E2E8F0] rounded-md overflow-hidden">
          <button
            type="button"
            onClick={() => setShowPasteSection((v) => !v)}
            className="w-full flex items-center justify-between px-3 py-2 bg-[#F8FAFC] text-[13px] font-medium text-[#334155]"
          >
            <span>Paste HTML Code Directly</span>
            {showPasteSection ? (
              <ChevronDown className="w-4 h-4" />
            ) : (
              <ChevronRight className="w-4 h-4" />
            )}
          </button>

          {showPasteSection && (
            <div className="p-3 space-y-2.5 bg-white border-t border-[#E2E8F0]">
              <input
                type="text"
                value={pageName}
                onChange={(e) => setPageName(e.target.value)}
                placeholder="Page name (e.g., Checkout)"
                className="w-full px-2.5 py-1.5 text-[13px] border border-[#CBD5E1] rounded-md"
              />
              <textarea
                rows={4}
                value={rawHtml}
                onChange={(e) => setRawHtml(e.target.value)}
                placeholder="Paste HTML code here..."
                className="w-full px-2.5 py-1.5 text-[13px] font-mono border border-[#CBD5E1] rounded-md"
              />
              <button
                type="button"
                onClick={() => {
                  if (rawHtml.trim()) {
                    onPasteHtmlPage(pageName.trim() || 'Custom Page', rawHtml);
                    setPageName('');
                    setRawHtml('');
                    onClose();
                  }
                }}
                className="w-full py-2 text-[13px] font-semibold text-white bg-[#3459DD] hover:bg-[#2948B8] rounded-md"
              >
                Add Page to Project
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
