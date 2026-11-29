export type MainTab =
  | 'home'
  | 'viewer'
  | 'design'
  | 'edit'
  | 'audit'
  | 'quality'
  | 'features'
  | 'tools';

export type EditScope = 'individual' | 'section' | 'page' | 'whole-file';

export type ViewportPreset = 'desktop' | 'ultrawide' | 'tablet' | 'mobile' | 'custom';

export interface ProjectPage {
  id: string;
  name: string;
  fileName: string;
  html: string;
  originalHtml: string;
  lastModified: number;
}

export interface ConsoleEventItem {
  id: string;
  pageId: string;
  pageName: string;
  level: 'error' | 'warn' | 'info';
  message: string;
  sourceLocation: string;
  timestamp: string;
  repeatCount: number;
  stackDetails?: string;
}

export interface DesignStyleItem {
  id: string;
  pageId: string;
  pageName: string;
  category:
    | 'colors'
    | 'fonts'
    | 'spacing'
    | 'buttons'
    | 'borders'
    | 'cards'
    | 'dimensions'
    | 'grids'
    | 'modals';
  title: string;
  rawValue: string;
  secondaryValue?: string;
  colorSwatch?: string;
  friendlyExplanation: string;
  whereUsed: string;
  count: number;
  selectors: string[];
  tagSummary: string;
}

export interface PageDesignReport {
  pageId: string;
  pageName: string;
  fileName: string;
  colors: DesignStyleItem[];
  fonts: DesignStyleItem[];
  spacing: DesignStyleItem[];
  buttons: DesignStyleItem[];
  borders: DesignStyleItem[];
  cards: DesignStyleItem[];
  dimensions: DesignStyleItem[];
  grids: DesignStyleItem[];
  modals: DesignStyleItem[];
}

export interface SelectedElementInfo {
  pageId: string;
  pageName: string;
  selector: string;
  sectionSelector: string;
  tagName: string;
  friendlyName: string;
  sectionName: string;
  textContent: string;
  canEditText: boolean;
  matchingInSectionCount: number;
  matchingInPageCount: number;
  matchingInProjectCount: number;
  computed: {
    fontFamily: string;
    fontSizePx: number;
    fontWeight: number;
    lineHeightPx: number;
    letterSpacingPx: number;
    textAlign: string;
    colorHex: string;
    colorRgb: { r: number; g: number; b: number };
    backgroundColorHex: string;
    backgroundColorRgb: { r: number; g: number; b: number };
    backgroundAlpha: number;
    width: string;
    height: string;
    widthPx: number;
    heightPx: number;
    paddingTop: number;
    paddingRight: number;
    paddingBottom: number;
    paddingLeft: number;
    marginTop: number;
    marginRight: number;
    marginBottom: number;
    marginLeft: number;
    gapPx: number;
    borderWidthPx: number;
    borderStyle: string;
    borderColorHex: string;
    borderColorRgb: { r: number; g: number; b: number };
    borderRadiusPx: number;
    boxShadow: string;
    shadowOffsetX: number;
    shadowOffsetY: number;
    shadowBlur: number;
    shadowSpread: number;
    shadowColorHex: string;
  };
}

export interface AuditIssue {
  id: string;
  severity: 'error' | 'warning';
  category: 'Accessibility' | 'Broken Link' | 'Layout & Readability' | 'HTML Structure' | 'Console Event';
  title: string;
  pageId: string;
  pageName: string;
  fileName: string;
  sectionName: string;
  elementLabel: string;
  selector: string;
  lineHint: string;
  whatHappened: string;
  whereIsIt: string;
  whyItMatters: string;
  howToFix: string;
  technicalEvidence: {
    ruleId: string;
    htmlSnippet: string;
    selectorPath: string;
    computedDetails: string;
    consoleRepeats?: number;
    consoleTimestamps?: string[];
  };
  canAutoFix: boolean;
  autoFixType?: 'add-alt' | 'add-label' | 'fix-link' | 'fix-contrast' | 'fix-target-size' | 'fix-duplicate-id' | 'fix-console-handler';
}

export interface QualityMetric {
  id: string;
  title: string;
  score: number;
  status: 'good' | 'needs-work' | 'issue';
  simpleSummary: string;
  passedCount: number;
  totalCount: number;
  items: {
    pageId: string;
    pageName: string;
    label: string;
    detail: string;
    selector: string;
    passed: boolean;
  }[];
}

export interface DetectedFeature {
  id: string;
  pageId: string;
  pageName: string;
  category: 'Forms & Inputs' | 'Buttons & Actions' | 'Tables & Lists' | 'Popups & Modals' | 'Navigation & Menus' | 'Search & Filters';
  name: string;
  simpleDescription: string;
  status: 'Working' | 'Needs Review';
  statusNote: string;
  selector: string;
  elementCount: number;
}

export interface ReturnPositionState {
  pageId: string;
  pageName: string;
  scrollTop: number;
  scrollLeft: number;
  previousTab: MainTab;
  description: string;
}

export interface HistoryEntry {
  id: string;
  label: string;
  timestamp: number;
  pages: ProjectPage[];
}
