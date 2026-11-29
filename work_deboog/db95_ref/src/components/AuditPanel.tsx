import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Eye,
  Terminal,
  Wrench,
} from 'lucide-react';
import {
  AuditIssue,
  ConsoleEventItem,
  ProjectPage,
  ReturnPositionState,
} from '../engine/types';
import { runProjectAudit } from '../engine/domEngine';

interface AuditPanelProps {
  pages: ProjectPage[];
  consoleEvents: ConsoleEventItem[];
  onShowElement: (pageId: string, selectors: string[], label: string) => void;
  onQuickFixIssue: (issue: AuditIssue) => void;
  returnState: ReturnPositionState | null;
  onReturnToPrevious: () => void;
}

export const AuditPanel: React.FC<AuditPanelProps> = ({
  pages,
  consoleEvents,
  onShowElement,
  onQuickFixIssue,
  returnState,
  onReturnToPrevious,
}) => {
  const [pageFilter, setPageFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<'all' | 'error' | 'warning'>('all');
  const [expandedIssueIds, setExpandedIssueIds] = useState<Record<string, boolean>>({});
  const [readMoreIds, setReadMoreIds] = useState<Record<string, boolean>>({});

  const allIssues = useMemo(() => {
    return runProjectAudit(pages, consoleEvents);
  }, [pages, consoleEvents]);

  const filteredIssues = useMemo(() => {
    return allIssues.filter((issue) => {
      if (pageFilter !== 'all' && issue.pageId !== pageFilter) return false;
      if (severityFilter !== 'all' && issue.severity !== severityFilter) return false;
      return true;
    });
  }, [allIssues, pageFilter, severityFilter]);

  const confirmedErrors = filteredIssues.filter((i) => i.severity === 'error');
  const warningsToReview = filteredIssues.filter((i) => i.severity === 'warning');

  const toggleExpand = (id: string) => {
    setExpandedIssueIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleReadMore = (id: string) => {
    setReadMoreIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderIssueRow = (issue: AuditIssue) => {
    const isExpanded = Boolean(expandedIssueIds[issue.id]);
    const isReadMore = Boolean(readMoreIds[issue.id]);
    const isError = issue.severity === 'error';

    return (
      <div
        key={issue.id}
        className="bg-white border-b border-[#E2E8F0] last:border-b-0 transition-colors"
      >
        {/* Compact Row Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-[#F8FAFC]">
          <button
            type="button"
            onClick={() => toggleExpand(issue.id)}
            className="flex-1 flex items-center gap-2.5 text-left min-w-0"
          >
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-[#64748B] shrink-0" />
            ) : (
              <ChevronRight className="w-4 h-4 text-[#64748B] shrink-0" />
            )}

            {isError ? (
              <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0" />
            )}

            <span className="text-[13px] font-semibold text-[#0F172A] truncate">
              {issue.title}
            </span>

            <span className="text-[13px] text-[#64748B] shrink-0">
              · {issue.pageName}
            </span>

            {issue.technicalEvidence.consoleRepeats &&
              issue.technicalEvidence.consoleRepeats > 1 && (
                <span className="text-[13px] font-mono text-[#475569] tabular-nums shrink-0">
                  · ×{issue.technicalEvidence.consoleRepeats}
                </span>
              )}
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() =>
                onShowElement(issue.pageId, [issue.selector], issue.title)
              }
              className="flex items-center gap-1 px-2.5 py-1 text-[13px] font-medium text-[#3459DD] bg-white hover:bg-[#EEF2FF] border border-[#CBD5E1] rounded-md transition-colors"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Show</span>
            </button>

            {issue.canAutoFix && (
              <button
                type="button"
                onClick={() => onQuickFixIssue(issue)}
                className="flex items-center gap-1 px-2.5 py-1 text-[13px] font-medium text-[#15803D] bg-[#F0FDF4] hover:bg-[#DCFCE7] border border-[#BBF7D0] rounded-md transition-colors"
              >
                <Wrench className="w-3.5 h-3.5" />
                <span>Fix</span>
              </button>
            )}
          </div>
        </div>

        {/* Expandable Beginner-Friendly Details */}
        {isExpanded && (
          <div className="px-4 pb-3.5 pt-1 bg-[#F8FAFC] border-t border-[#F1F5F9] space-y-2.5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              <div className="p-2.5 bg-white border border-[#E2E8F0] rounded-md">
                <div className="text-[13px] font-semibold text-[#0F172A] mb-0.5">
                  What happened?
                </div>
                <p className="text-[13px] text-[#334155] leading-snug">
                  {issue.whatHappened}
                </p>
              </div>

              <div className="p-2.5 bg-white border border-[#E2E8F0] rounded-md">
                <div className="text-[13px] font-semibold text-[#0F172A] mb-0.5">
                  Where is it?
                </div>
                <p className="text-[13px] text-[#334155] leading-snug">
                  {issue.whereIsIt}
                </p>
              </div>

              <div className="p-2.5 bg-white border border-[#E2E8F0] rounded-md">
                <div className="text-[13px] font-semibold text-[#0F172A] mb-0.5">
                  Why does it matter?
                </div>
                <p className="text-[13px] text-[#334155] leading-snug">
                  {issue.whyItMatters}
                </p>
              </div>

              <div className="p-2.5 bg-white border border-[#E2E8F0] rounded-md">
                <div className="text-[13px] font-semibold text-[#0F172A] mb-0.5">
                  How can I fix it?
                </div>
                <p className="text-[13px] text-[#334155] leading-snug">
                  {issue.howToFix}
                </p>
              </div>
            </div>

            {/* Read More Toggle for Full Technical Evidence */}
            <div>
              <button
                type="button"
                onClick={() => toggleReadMore(issue.id)}
                className="text-[13px] font-semibold text-[#3459DD] hover:underline"
              >
                {isReadMore ? 'Hide technical details' : 'Read More (Technical evidence)'}
              </button>

              {isReadMore && (
                <div className="mt-2 p-3 bg-white border border-[#CBD5E1] rounded-md space-y-1.5 text-[13px] font-mono text-[#1E293B]">
                  <div>
                    <span className="text-[#64748B]">Rule: </span>
                    <span>{issue.technicalEvidence.ruleId}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Selector Path: </span>
                    <span>{issue.technicalEvidence.selectorPath}</span>
                  </div>
                  <div>
                    <span className="text-[#64748B]">Evidence: </span>
                    <span className="break-all">{issue.technicalEvidence.computedDetails}</span>
                  </div>
                  <div className="p-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded overflow-x-auto">
                    {issue.technicalEvidence.htmlSnippet}
                  </div>
                  {issue.technicalEvidence.consoleRepeats && (
                    <div className="text-[#475569]">
                      Repeated Console Events: {issue.technicalEvidence.consoleRepeats} times (Last at{' '}
                      {issue.technicalEvidence.consoleTimestamps?.join(', ')})
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col h-full bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
      {/* Top Filter Bar */}
      <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setSeverityFilter('all')}
              className={`px-3 py-1.5 text-[13px] font-medium rounded-md border transition-colors ${
                severityFilter === 'all'
                  ? 'bg-[#0F172A] text-white border-[#0F172A]'
                  : 'bg-white text-[#334155] border-[#CBD5E1] hover:bg-[#F1F5F9]'
              }`}
            >
              All ({allIssues.length})
            </button>
            <button
              type="button"
              onClick={() => setSeverityFilter('error')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-md border transition-colors ${
                severityFilter === 'error'
                  ? 'bg-[#DC2626] text-white border-[#DC2626]'
                  : 'bg-white text-[#991B1B] border-[#FECACA] hover:bg-[#FEF2F2]'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              <span>Confirmed Errors ({allIssues.filter((i) => i.severity === 'error').length})</span>
            </button>
            <button
              type="button"
              onClick={() => setSeverityFilter('warning')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[13px] font-medium rounded-md border transition-colors ${
                severityFilter === 'warning'
                  ? 'bg-[#D97706] text-white border-[#D97706]'
                  : 'bg-white text-[#92400E] border-[#FDE68A] hover:bg-[#FFFBEB]'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Warnings to Review ({allIssues.filter((i) => i.severity === 'warning').length})</span>
            </button>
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

        {/* Page Filter Buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setPageFilter('all')}
            className={`px-2.5 py-1 text-[13px] font-medium rounded border ${
              pageFilter === 'all'
                ? 'bg-[#EEF2FF] text-[#3459DD] border-[#3459DD]'
                : 'bg-white text-[#475569] border-[#CBD5E1] hover:bg-[#F1F5F9]'
            }`}
          >
            All Pages
          </button>
          {pages.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPageFilter(p.id)}
              className={`px-2.5 py-1 text-[13px] font-medium rounded border ${
                pageFilter === p.id
                  ? 'bg-[#EEF2FF] text-[#3459DD] border-[#3459DD]'
                  : 'bg-white text-[#475569] border-[#CBD5E1] hover:bg-[#F1F5F9]'
              }`}
            >
              {p.name}
            </button>
          ))}
        </div>
      </div>

      {/* Grouped Compact Issue Rows */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0]">
        {filteredIssues.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <CheckCircle2 className="w-7 h-7 text-[#15803D] mx-auto" />
            <div className="text-[14px] font-semibold text-[#0F172A]">
              No problems found in this view
            </div>
          </div>
        ) : (
          <>
            {/* Group 1: Confirmed Errors */}
            {confirmedErrors.length > 0 && (
              <div>
                <div className="px-4 py-2 bg-[#FEF2F2] border-b border-[#FECACA] flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-[#991B1B]">
                    <AlertCircle className="w-4 h-4 text-[#DC2626]" />
                    <span>Confirmed Errors</span>
                  </div>
                  <span className="text-[13px] font-medium text-[#991B1B] tabular-nums">
                    {confirmedErrors.length}
                  </span>
                </div>
                <div>{confirmedErrors.map(renderIssueRow)}</div>
              </div>
            )}

            {/* Group 2: Warnings That Need Review */}
            {warningsToReview.length > 0 && (
              <div>
                <div className="px-4 py-2 bg-[#FFFBEB] border-b border-[#FDE68A] flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[13px] font-semibold text-[#92400E]">
                    <AlertTriangle className="w-4 h-4 text-[#D97706]" />
                    <span>Warnings That Need Review</span>
                  </div>
                  <span className="text-[13px] font-medium text-[#92400E] tabular-nums">
                    {warningsToReview.length}
                  </span>
                </div>
                <div>{warningsToReview.map(renderIssueRow)}</div>
              </div>
            )}
          </>
        )}

        {/* Repeated Console Events Log Section */}
        {consoleEvents.length > 0 && (
          <div className="bg-[#F8FAFC] p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[13px] font-semibold text-[#0F172A]">
                <Terminal className="w-4 h-4 text-[#3459DD]" />
                <span>Recorded Console Events</span>
              </div>
              <span className="text-[13px] text-[#64748B] tabular-nums">
                {consoleEvents.length} events
              </span>
            </div>
            <div className="space-y-1.5">
              {consoleEvents.map((evt) => (
                <div
                  key={evt.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 bg-white border border-[#E2E8F0] rounded-md text-[13px]"
                >
                  <div className="min-w-0">
                    <span
                      className={`font-semibold mr-2 ${
                        evt.level === 'error' ? 'text-[#DC2626]' : 'text-[#D97706]'
                      }`}
                    >
                      [{evt.level.toUpperCase()} ×{evt.repeatCount}]
                    </span>
                    <span className="text-[#1E293B] font-mono">{evt.message}</span>
                  </div>
                  <span className="text-[#64748B] shrink-0 tabular-nums">
                    {evt.pageName} · {evt.timestamp}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
