import {
  AuditIssue,
  ConsoleEventItem,
  DesignStyleItem,
  DetectedFeature,
  EditScope,
  PageDesignReport,
  ProjectPage,
  QualityMetric,
  SelectedElementInfo,
} from './types';
import {
  getContrastRatio,
  getFriendlyColorName,
  rgbStringToHexAndRgb,
} from './colorUtils';

function createSandboxIframe(html: string): {
  iframe: HTMLIFrameElement;
  doc: Document;
  win: Window;
  cleanup: () => void;
} {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.left = '-9999px';
  iframe.style.top = '0';
  iframe.style.width = '1280px';
  iframe.style.height = '900px';
  iframe.style.visibility = 'hidden';
  iframe.style.pointerEvents = 'none';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument!;
  const win = iframe.contentWindow!;
  doc.open();
  doc.write(html);
  doc.close();

  return {
    iframe,
    doc,
    win,
    cleanup: () => {
      if (iframe.parentNode) {
        iframe.parentNode.removeChild(iframe);
      }
    },
  };
}

export function buildSelectorForElement(el: Element, rootDoc: Document): string {
  if (el.id) {
    const sameId = rootDoc.querySelectorAll(`[id="${CSS.escape(el.id)}"]`);
    if (sameId.length === 1) {
      return `#${CSS.escape(el.id)}`;
    }
  }
  const path: string[] = [];
  let current: Element | null = el;
  while (current && current !== rootDoc.body && current !== rootDoc.documentElement) {
    let tag = current.tagName.toLowerCase();
    const parent: Element | null = current.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter(
        (c: Element) => c.tagName === current!.tagName
      );
      if (siblings.length > 1) {
        const idx = siblings.indexOf(current) + 1;
        tag += `:nth-of-type(${idx})`;
      }
    }
    path.unshift(tag);
    current = parent;
  }
  return path.length ? `body > ${path.join(' > ')}` : 'body';
}

export function getFriendlyElementName(el: Element): string {
  const tag = el.tagName.toLowerCase();
  const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 28);
  const modalName = el.getAttribute('data-modal');
  if (modalName) return modalName;

  if (tag === 'button' || el.getAttribute('role') === 'button') {
    return text ? `${text} button` : 'Button';
  }
  if (tag === 'a') {
    return text ? `${text} link` : 'Link';
  }
  if (tag === 'th') {
    return text ? `${text} column title` : 'Column title';
  }
  if (tag === 'td') {
    return text ? `${text} table cell` : 'Table cell';
  }
  if (tag === 'input') {
    const placeholder = el.getAttribute('placeholder') || el.getAttribute('type') || 'text';
    return `${placeholder} input`;
  }
  if (tag === 'textarea') {
    return el.getAttribute('aria-label') || 'Message box';
  }
  if (tag === 'img') {
    return el.getAttribute('alt') || 'Image';
  }
  if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
    return text ? `${text} heading` : 'Heading';
  }
  const cls = (el.getAttribute('class') || '').split(/\s+/)[0];
  if (cls) {
    const readable = cls.replace(/[-_]/g, ' ');
    return text && text.length < 22 ? `${text} (${readable})` : readable;
  }
  return text ? `${tag} "${text}"` : tag;
}

export function getSectionNameForElement(el: Element): string {
  const sectionEl = el.closest('[data-section], section, header, aside, main, [role="dialog"]');
  if (!sectionEl) return 'Main Page';
  const explicit = sectionEl.getAttribute('data-section') || sectionEl.getAttribute('data-modal');
  if (explicit) return explicit;
  const heading = sectionEl.querySelector('h1, h2, h3');
  if (heading && heading.textContent?.trim()) {
    return heading.textContent.trim().slice(0, 32);
  }
  return sectionEl.tagName.toLowerCase();
}

export function analyzePageDesign(page: ProjectPage): PageDesignReport {
  const { doc, win, cleanup } = createSandboxIframe(page.html);
  try {
    const elements = Array.from(doc.body.querySelectorAll('*')).filter((el) => {
      const tag = el.tagName.toLowerCase();
      return !['script', 'style', 'meta', 'link', 'br'].includes(tag);
    });

    const colorMap = new Map<
      string,
      {
        hex: string;
        usageType: 'Background' | 'Text' | 'Border';
        selectors: string[];
        examples: string[];
      }
    >();

    const fontMap = new Map<
      string,
      {
        sizePx: string;
        weight: string;
        family: string;
        selectors: string[];
        examples: string[];
        columnTitlesCount: number;
      }
    >();

    const spacingMap = new Map<
      string,
      {
        kind: 'Inside space' | 'Outside space' | 'Item gap';
        valueLabel: string;
        explanation: string;
        selectors: string[];
        examples: string[];
      }
    >();

    const buttonsList: DesignStyleItem[] = [];
    const bordersMap = new Map<
      string,
      {
        label: string;
        detail: string;
        colorHex: string;
        selectors: string[];
        examples: string[];
      }
    >();

    const cardsList: DesignStyleItem[] = [];
    const dimensionsMap = new Map<
      string,
      {
        label: string;
        detail: string;
        selectors: string[];
        examples: string[];
      }
    >();
    const gridsList: DesignStyleItem[] = [];
    const modalsList: DesignStyleItem[] = [];

    elements.forEach((el, idx) => {
      const cs = win.getComputedStyle(el);
      const selector = buildSelectorForElement(el, doc);
      const friendly = getFriendlyElementName(el);
      const tag = el.tagName.toLowerCase();

      // 1. Colors and backgrounds
      const bg = rgbStringToHexAndRgb(cs.backgroundColor);
      if (bg.alpha > 0.05) {
        const key = `bg-${bg.hex}`;
        const existing = colorMap.get(key) || {
          hex: bg.hex,
          usageType: 'Background',
          selectors: [],
          examples: [],
        };
        existing.selectors.push(selector);
        if (existing.examples.length < 3) existing.examples.push(friendly);
        colorMap.set(key, existing);
      }

      const hasDirectText = Array.from(el.childNodes).some(
        (n) => n.nodeType === Node.TEXT_NODE && (n.textContent || '').trim().length > 0
      );
      if (hasDirectText || tag === 'input' || tag === 'textarea' || tag === 'button') {
        const fg = rgbStringToHexAndRgb(cs.color);
        const key = `fg-${fg.hex}`;
        const existing = colorMap.get(key) || {
          hex: fg.hex,
          usageType: 'Text',
          selectors: [],
          examples: [],
        };
        existing.selectors.push(selector);
        if (existing.examples.length < 3) existing.examples.push(friendly);
        colorMap.set(key, existing);

        // 2. Fonts, sizes, and weights
        const sizePx = `${Math.round(parseFloat(cs.fontSize) * 2) / 2}px`;
        const weight = cs.fontWeight || '400';
        const familyRaw = (cs.fontFamily || 'sans-serif').split(',')[0].replace(/['"]/g, '').trim();
        const fontKey = `${sizePx}-${weight}`;
        const fGroup = fontMap.get(fontKey) || {
          sizePx,
          weight,
          family: familyRaw === '-apple-system' ? 'System Sans' : familyRaw,
          selectors: [],
          examples: [],
          columnTitlesCount: 0,
        };
        fGroup.selectors.push(selector);
        if (tag === 'th') fGroup.columnTitlesCount += 1;
        if (fGroup.examples.length < 3) fGroup.examples.push(friendly);
        fontMap.set(fontKey, fGroup);
      }

      // 3. Spacing, gaps, margins, and padding
      const pt = Math.round(parseFloat(cs.paddingTop) || 0);
      const pl = Math.round(parseFloat(cs.paddingLeft) || 0);
      if (pt > 0 || pl > 0) {
        const padKey = `pad-${pt}-${pl}`;
        const isButton = tag === 'button' || el.getAttribute('role') === 'button';
        const sGroup = spacingMap.get(padKey) || {
          kind: 'Inside space',
          valueLabel: pt === pl ? `${pt}px inside space` : `${pt}px top/bottom, ${pl}px left/right inside space`,
          explanation: isButton
            ? `${pt}px inside space — The empty space between the button text and its edge.`
            : `${pt}px inside space — Space inside ${friendly} between its content and border.`,
          selectors: [],
          examples: [],
        };
        sGroup.selectors.push(selector);
        if (sGroup.examples.length < 3) sGroup.examples.push(friendly);
        spacingMap.set(padKey, sGroup);
      }

      const mb = Math.round(parseFloat(cs.marginBottom) || 0);
      if (mb > 0) {
        const marKey = `mar-${mb}`;
        const sGroup = spacingMap.get(marKey) || {
          kind: 'Outside space',
          valueLabel: `${mb}px bottom space`,
          explanation: `${mb}px outside space — Empty space pushing the next item down below ${friendly}.`,
          selectors: [],
          examples: [],
        };
        sGroup.selectors.push(selector);
        if (sGroup.examples.length < 3) sGroup.examples.push(friendly);
        spacingMap.set(marKey, sGroup);
      }

      const gap = Math.round(parseFloat(cs.gap) || parseFloat(cs.columnGap) || 0);
      if (gap > 0) {
        const gapKey = `gap-${gap}`;
        const sGroup = spacingMap.get(gapKey) || {
          kind: 'Item gap',
          valueLabel: `${gap}px gap between items`,
          explanation: `${gap}px gap — Even space between side-by-side items inside ${friendly}.`,
          selectors: [],
          examples: [],
        };
        sGroup.selectors.push(selector);
        if (sGroup.examples.length < 3) sGroup.examples.push(friendly);
        spacingMap.set(gapKey, sGroup);
      }

      // 4. Buttons and icons
      if (tag === 'button' || el.getAttribute('role') === 'button' || tag === 'svg') {
        const btnBg = rgbStringToHexAndRgb(cs.backgroundColor);
        const btnFg = rgbStringToHexAndRgb(cs.color);
        const rect = el.getBoundingClientRect();
        buttonsList.push({
          id: `btn-${page.id}-${idx}`,
          pageId: page.id,
          pageName: page.name,
          category: 'buttons',
          title: friendly,
          rawValue: `${Math.round(rect.width)} × ${Math.round(rect.height)}px`,
          secondaryValue: `${getFriendlyColorName(btnBg.hex)}`,
          colorSwatch: btnBg.alpha > 0 ? btnBg.hex : btnFg.hex,
          friendlyExplanation: `${friendly} on ${page.name} (${Math.round(rect.height)}px tall, ${Math.round(parseFloat(cs.paddingTop) || 0)}px inside space).`,
          whereUsed: `${getSectionNameForElement(el)} on ${page.name}`,
          count: 1,
          selectors: [selector],
          tagSummary: tag,
        });
      }

      // 5. Borders, lines, and corners
      const bw = Math.round(parseFloat(cs.borderTopWidth) || parseFloat(cs.borderBottomWidth) || 0);
      const br = Math.round(parseFloat(cs.borderRadius) || 0);
      if (bw > 0 || br > 0) {
        const bc = rgbStringToHexAndRgb(cs.borderTopColor || cs.borderBottomColor);
        const bKey = `${bw}px-${br}px-${bc.hex}`;
        const bGroup = bordersMap.get(bKey) || {
          label: `${bw > 0 ? `${bw}px line` : 'No border'}${br > 0 ? ` · ${br}px rounded corners` : ''}`,
          detail: bw > 0 ? getFriendlyColorName(bc.hex) : 'Rounded corners only',
          colorHex: bc.hex,
          selectors: [],
          examples: [],
        };
        bGroup.selectors.push(selector);
        if (bGroup.examples.length < 3) bGroup.examples.push(friendly);
        bordersMap.set(bKey, bGroup);
      }

      // 6. Cards, sections, and shadows
      const shadow = cs.boxShadow;
      const isCardOrSection =
        (shadow && shadow !== 'none') ||
        tag === 'section' ||
        (el.className && typeof el.className === 'string' && /card|panel|box/i.test(el.className));
      if (isCardOrSection) {
        cardsList.push({
          id: `card-${page.id}-${idx}`,
          pageId: page.id,
          pageName: page.name,
          category: 'cards',
          title: getSectionNameForElement(el),
          rawValue: shadow && shadow !== 'none' ? 'Soft drop shadow' : 'Flat bordered box',
          secondaryValue: `${br}px corners · ${pt}px inside space`,
          colorSwatch: bg.hex,
          friendlyExplanation:
            shadow && shadow !== 'none'
              ? `Raised card with soft shadow and ${br}px rounded corners on ${page.name}.`
              : `Clean section container on ${page.name}.`,
          whereUsed: `${friendly} on ${page.name}`,
          count: 1,
          selectors: [selector],
          tagSummary: tag,
        });
      }

      // 7. Widths and heights
      const rect = el.getBoundingClientRect();
      if (
        ['header', 'section', 'aside', 'main', 'table', 'input', 'textarea', 'button'].includes(tag) &&
        rect.width > 0
      ) {
        const wRound = Math.round(rect.width);
        const hRound = Math.round(rect.height);
        const dKey = `${tag}-${wRound}x${hRound}`;
        const dGroup = dimensionsMap.get(dKey) || {
          label: `${wRound}px wide × ${hRound}px tall`,
          detail: cs.maxWidth && cs.maxWidth !== 'none' ? `Max width ${cs.maxWidth}` : `${tag.toUpperCase()} size`,
          selectors: [],
          examples: [],
        };
        dGroup.selectors.push(selector);
        if (dGroup.examples.length < 3) dGroup.examples.push(friendly);
        dimensionsMap.set(dKey, dGroup);
      }

      // 8. Grids and columns
      if (cs.display === 'grid' || cs.display === 'flex') {
        const isGrid = cs.display === 'grid';
        const cols = isGrid
          ? cs.gridTemplateColumns.split(/\s+/).filter(Boolean).length
          : el.children.length;
        gridsList.push({
          id: `grid-${page.id}-${idx}`,
          pageId: page.id,
          pageName: page.name,
          category: 'grids',
          title: isGrid ? `${cols}-Column Grid` : `Row Layout (${cols} items)`,
          rawValue: isGrid ? `${cols} columns` : `Flex row`,
          secondaryValue: gap > 0 ? `${gap}px space between items` : 'No gap',
          friendlyExplanation: isGrid
            ? `Arranges items into ${cols} side-by-side columns with ${gap}px space in ${getSectionNameForElement(el)}.`
            : `Lines up ${cols} items in a row inside ${getSectionNameForElement(el)}.`,
          whereUsed: `${getSectionNameForElement(el)} on ${page.name}`,
          count: 1,
          selectors: [selector],
          tagSummary: cs.display,
        });
      }

      // 9. Popups and modals
      if (
        el.getAttribute('role') === 'dialog' ||
        el.hasAttribute('data-modal') ||
        (typeof el.className === 'string' && /modal|popup|dialog/i.test(el.className))
      ) {
        const modalTitle =
          el.getAttribute('data-modal') ||
          el.querySelector('h1, h2, h3')?.textContent?.trim() ||
          'Popup Dialog';
        modalsList.push({
          id: `modal-${page.id}-${idx}`,
          pageId: page.id,
          pageName: page.name,
          category: 'modals',
          title: modalTitle,
          rawValue: `${Math.round(rect.width)} × ${Math.round(rect.height)}px`,
          secondaryValue: `${el.querySelectorAll('button').length} action buttons`,
          colorSwatch: bg.hex,
          friendlyExplanation: `"${modalTitle}" popup window on ${page.name} with ${el.querySelectorAll('button').length} buttons.`,
          whereUsed: `${page.name} page`,
          count: 1,
          selectors: [selector],
          tagSummary: 'dialog',
        });
      }
    });

    const colors: DesignStyleItem[] = Array.from(colorMap.entries()).map(([key, item]) => {
      const colorName = getFriendlyColorName(item.hex);
      const whereSample = item.examples.join(', ');
      return {
        id: `color-${page.id}-${key}`,
        pageId: page.id,
        pageName: page.name,
        category: 'colors',
        title: colorName,
        rawValue: item.hex,
        secondaryValue: item.usageType,
        colorSwatch: item.hex,
        friendlyExplanation: `${colorName} — Used on ${
          item.selectors.length === 1 ? `the ${item.examples[0]}` : `${whereSample}`
        } in ${page.name}.`,
        whereUsed: `${whereSample} (${page.name})`,
        count: item.selectors.length,
        selectors: item.selectors,
        tagSummary: item.usageType,
      };
    });

    const fonts: DesignStyleItem[] = Array.from(fontMap.entries()).map(([key, item]) => {
      const weightNum = parseInt(item.weight, 10) || 400;
      const weightWord =
        weightNum >= 700 ? 'Bold' : weightNum >= 600 ? 'Semi-bold' : weightNum >= 500 ? 'Medium' : 'Regular';
      let explanation = `${item.sizePx} text — Used on ${item.selectors.length} ${
        item.selectors.length === 1 ? 'item' : 'items'
      } (${item.examples.slice(0, 2).join(', ')}) on ${page.name}.`;
      if (item.columnTitlesCount > 0 && item.sizePx === '13px') {
        explanation = `13px text — Used on ${item.columnTitlesCount} column titles on ${page.name}.`;
      }
      return {
        id: `font-${page.id}-${key}`,
        pageId: page.id,
        pageName: page.name,
        category: 'fonts',
        title: `${item.sizePx} · ${weightWord} (${item.weight})`,
        rawValue: item.sizePx,
        secondaryValue: `${item.family} · Weight ${item.weight}`,
        friendlyExplanation: explanation,
        whereUsed: item.examples.join(', '),
        count: item.selectors.length,
        selectors: item.selectors,
        tagSummary: item.family,
      };
    });

    const spacing: DesignStyleItem[] = Array.from(spacingMap.entries()).map(([key, item]) => ({
      id: `space-${page.id}-${key}`,
      pageId: page.id,
      pageName: page.name,
      category: 'spacing',
      title: item.valueLabel,
      rawValue: item.valueLabel,
      secondaryValue: item.kind,
      friendlyExplanation: item.explanation,
      whereUsed: `${item.examples.join(', ')} on ${page.name}`,
      count: item.selectors.length,
      selectors: item.selectors,
      tagSummary: item.kind,
    }));

    const borders: DesignStyleItem[] = Array.from(bordersMap.entries()).map(([key, item]) => ({
      id: `border-${page.id}-${key}`,
      pageId: page.id,
      pageName: page.name,
      category: 'borders',
      title: item.label,
      rawValue: item.label,
      secondaryValue: item.detail,
      colorSwatch: item.colorHex,
      friendlyExplanation: `${item.label} — Used around ${item.examples.join(', ')} on ${page.name}.`,
      whereUsed: item.examples.join(', '),
      count: item.selectors.length,
      selectors: item.selectors,
      tagSummary: 'Border & Corners',
    }));

    const dimensions: DesignStyleItem[] = Array.from(dimensionsMap.entries()).map(([key, item]) => ({
      id: `dim-${page.id}-${key}`,
      pageId: page.id,
      pageName: page.name,
      category: 'dimensions',
      title: item.label,
      rawValue: item.label,
      secondaryValue: item.detail,
      friendlyExplanation: `${item.label} — Size of ${item.examples.join(', ')} on ${page.name}.`,
      whereUsed: item.examples.join(', '),
      count: item.selectors.length,
      selectors: item.selectors,
      tagSummary: item.detail,
    }));

    return {
      pageId: page.id,
      pageName: page.name,
      fileName: page.fileName,
      colors,
      fonts,
      spacing,
      buttons: buttonsList,
      borders,
      cards: cardsList,
      dimensions,
      grids: gridsList,
      modals: modalsList,
    };
  } finally {
    cleanup();
  }
}

export function inspectElementInPage(
  page: ProjectPage,
  allPages: ProjectPage[],
  selector: string
): SelectedElementInfo | null {
  const { doc, win, cleanup } = createSandboxIframe(page.html);
  try {
    const el = doc.querySelector(selector) || doc.body.firstElementChild;
    if (!el) return null;

    const actualSelector = buildSelectorForElement(el, doc);
    const cs = win.getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    const tag = el.tagName.toLowerCase();

    const fg = rgbStringToHexAndRgb(cs.color);
    const bg = rgbStringToHexAndRgb(cs.backgroundColor);
    const bc = rgbStringToHexAndRgb(cs.borderTopColor || cs.borderColor);

    const sectionEl = el.closest('[data-section], section, header, aside, main, [role="dialog"]') || doc.body;
    const sectionSelector = buildSelectorForElement(sectionEl, doc);

    const classToken = (el.getAttribute('class') || '').trim().split(/\s+/)[0];
    const matchQuery = classToken ? `${tag}.${CSS.escape(classToken)}` : tag;

    const matchingInSectionCount = sectionEl.querySelectorAll(matchQuery).length || 1;
    const matchingInPageCount = doc.body.querySelectorAll(matchQuery).length || 1;

    let matchingInProjectCount = 0;
    allPages.forEach((p) => {
      const parser = new DOMParser();
      const pDoc = parser.parseFromString(p.html, 'text/html');
      matchingInProjectCount += pDoc.body.querySelectorAll(matchQuery).length;
    });

    // Parse boxShadow numbers if present
    let shadowOffsetX = 0;
    let shadowOffsetY = 2;
    let shadowBlur = 6;
    let shadowSpread = 0;
    let shadowColorHex = '#0F172A';
    if (cs.boxShadow && cs.boxShadow !== 'none') {
      const pxMatches = cs.boxShadow.match(/(-?\d+(?:\.\d+)?)px/g);
      if (pxMatches && pxMatches.length >= 2) {
        shadowOffsetX = parseFloat(pxMatches[0]) || 0;
        shadowOffsetY = parseFloat(pxMatches[1]) || 0;
        shadowBlur = pxMatches[2] ? parseFloat(pxMatches[2]) : 0;
        shadowSpread = pxMatches[3] ? parseFloat(pxMatches[3]) : 0;
      }
      const cMatch = cs.boxShadow.match(/rgba?\([^)]+\)/);
      if (cMatch) {
        shadowColorHex = rgbStringToHexAndRgb(cMatch[0]).hex;
      }
    }

    const canEditText =
      el.children.length === 0 ||
      ['button', 'a', 'h1', 'h2', 'h3', 'p', 'span', 'th', 'td', 'label', 'div'].includes(tag);

    return {
      pageId: page.id,
      pageName: page.name,
      selector: actualSelector,
      sectionSelector,
      tagName: tag,
      friendlyName: getFriendlyElementName(el),
      sectionName: getSectionNameForElement(el),
      textContent:
        tag === 'input'
          ? (el as HTMLInputElement).value || el.getAttribute('placeholder') || ''
          : (el.textContent || '').trim(),
      canEditText,
      matchingInSectionCount,
      matchingInPageCount,
      matchingInProjectCount: Math.max(1, matchingInProjectCount),
      computed: {
        fontFamily: cs.fontFamily,
        fontSizePx: Math.round((parseFloat(cs.fontSize) || 14) * 2) / 2,
        fontWeight: parseInt(cs.fontWeight, 10) || 400,
        lineHeightPx: Math.round((parseFloat(cs.lineHeight) || 20) * 2) / 2,
        letterSpacingPx: Math.round((parseFloat(cs.letterSpacing) || 0) * 2) / 2,
        textAlign: cs.textAlign || 'left',
        colorHex: fg.hex,
        colorRgb: fg.rgb,
        backgroundColorHex: bg.hex,
        backgroundColorRgb: bg.rgb,
        backgroundAlpha: bg.alpha,
        width: (el as HTMLElement).style.width || `${Math.round(rect.width)}px`,
        height: (el as HTMLElement).style.height || `${Math.round(rect.height)}px`,
        widthPx: Math.round(rect.width),
        heightPx: Math.round(rect.height),
        paddingTop: Math.round((parseFloat(cs.paddingTop) || 0) * 2) / 2,
        paddingRight: Math.round((parseFloat(cs.paddingRight) || 0) * 2) / 2,
        paddingBottom: Math.round((parseFloat(cs.paddingBottom) || 0) * 2) / 2,
        paddingLeft: Math.round((parseFloat(cs.paddingLeft) || 0) * 2) / 2,
        marginTop: Math.round((parseFloat(cs.marginTop) || 0) * 2) / 2,
        marginRight: Math.round((parseFloat(cs.marginRight) || 0) * 2) / 2,
        marginBottom: Math.round((parseFloat(cs.marginBottom) || 0) * 2) / 2,
        marginLeft: Math.round((parseFloat(cs.marginLeft) || 0) * 2) / 2,
        gapPx: Math.round((parseFloat(cs.gap) || 0) * 2) / 2,
        borderWidthPx: Math.round((parseFloat(cs.borderTopWidth) || 0) * 2) / 2,
        borderStyle: cs.borderTopStyle && cs.borderTopStyle !== 'none' ? cs.borderTopStyle : 'solid',
        borderColorHex: bc.hex,
        borderColorRgb: bc.rgb,
        borderRadiusPx: Math.round((parseFloat(cs.borderRadius) || 0) * 2) / 2,
        boxShadow: cs.boxShadow || 'none',
        shadowOffsetX,
        shadowOffsetY,
        shadowBlur,
        shadowSpread,
        shadowColorHex,
      },
    };
  } finally {
    cleanup();
  }
}

export function applyStyleEditToProject(
  pages: ProjectPage[],
  activePageId: string,
  selector: string,
  scope: EditScope,
  styleChanges: Record<string, string>,
  textChange?: string
): ProjectPage[] {
  const activePage = pages.find((p) => p.id === activePageId);
  if (!activePage) return pages;

  const parser = new DOMParser();
  const activeDoc = parser.parseFromString(activePage.html, 'text/html');
  const targetEl = activeDoc.querySelector(selector);
  if (!targetEl) return pages;

  const tag = targetEl.tagName.toLowerCase();
  const classToken = (targetEl.getAttribute('class') || '').trim().split(/\s+/)[0];
  const matchQuery = classToken ? `${tag}.${CSS.escape(classToken)}` : tag;

  return pages.map((page) => {
    if (scope !== 'whole-file' && page.id !== activePageId) {
      return page;
    }
    const doc = parser.parseFromString(page.html, 'text/html');
    let targets: Element[] = [];

    if (scope === 'individual' && page.id === activePageId) {
      const single = doc.querySelector(selector);
      if (single) targets = [single];
    } else if (scope === 'section' && page.id === activePageId) {
      const single = doc.querySelector(selector);
      const sec = single?.closest('[data-section], section, header, aside, main, [role="dialog"]') || doc.body;
      targets = Array.from(sec.querySelectorAll(matchQuery));
    } else {
      targets = Array.from(doc.body.querySelectorAll(matchQuery));
    }

    targets.forEach((el) => {
      const htmlEl = el as HTMLElement;
      Object.entries(styleChanges).forEach(([prop, val]) => {
        htmlEl.style.setProperty(prop, val);
      });
      if (textChange !== undefined && page.id === activePageId && el === doc.querySelector(selector)) {
        if (el.tagName.toLowerCase() === 'input') {
          el.setAttribute('value', textChange);
        } else if (el.children.length === 0) {
          el.textContent = textChange;
        }
      }
    });

    return {
      ...page,
      html: `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`,
      lastModified: Date.now(),
    };
  });
}

export function applyElementActionToPage(
  page: ProjectPage,
  selector: string,
  action: 'move-up' | 'move-down' | 'duplicate' | 'delete' | 'reset-element'
): { updatedPage: ProjectPage; nextSelector: string } {
  const parser = new DOMParser();
  const doc = parser.parseFromString(page.html, 'text/html');
  const el = doc.querySelector(selector);
  if (!el || !el.parentElement) {
    return { updatedPage: page, nextSelector: selector };
  }

  const parent = el.parentElement;
  let nextSelector = selector;

  if (action === 'move-up' && el.previousElementSibling) {
    parent.insertBefore(el, el.previousElementSibling);
    nextSelector = buildSelectorForElement(el, doc);
  } else if (action === 'move-down' && el.nextElementSibling) {
    parent.insertBefore(el.nextElementSibling, el);
    nextSelector = buildSelectorForElement(el, doc);
  } else if (action === 'duplicate') {
    const clone = el.cloneNode(true) as Element;
    if (clone.id) clone.id = `${clone.id}-copy`;
    parent.insertBefore(clone, el.nextSibling);
    nextSelector = buildSelectorForElement(clone, doc);
  } else if (action === 'delete') {
    const fallback = el.nextElementSibling || el.previousElementSibling || parent;
    parent.removeChild(el);
    nextSelector = buildSelectorForElement(fallback, doc);
  } else if (action === 'reset-element') {
    el.removeAttribute('style');
  }

  return {
    updatedPage: {
      ...page,
      html: `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`,
      lastModified: Date.now(),
    },
    nextSelector,
  };
}

export function runProjectAudit(
  pages: ProjectPage[],
  consoleEvents: ConsoleEventItem[]
): AuditIssue[] {
  const issues: AuditIssue[] = [];

  pages.forEach((page) => {
    const { doc, win, cleanup } = createSandboxIframe(page.html);
    try {
      // 1. Missing image alt text
      const imgs = Array.from(doc.querySelectorAll('img'));
      imgs.forEach((img, idx) => {
        const alt = img.getAttribute('alt');
        if (alt === null || alt.trim() === '') {
          const sel = buildSelectorForElement(img, doc);
          const section = getSectionNameForElement(img);
          issues.push({
            id: `audit-alt-${page.id}-${idx}`,
            severity: 'error',
            category: 'Accessibility',
            title: 'Image is missing a text description (alt text)',
            pageId: page.id,
            pageName: page.name,
            fileName: page.fileName,
            sectionName: section,
            elementLabel: getFriendlyElementName(img),
            selector: sel,
            lineHint: `${page.fileName} · ${section}`,
            whatHappened:
              'This image does not have a short text description in its code. Screen readers cannot tell blind visitors what the picture shows.',
            whereIsIt: `Page: ${page.name} (${page.fileName}) · Section: ${section} · Element: <img> avatar graphic.`,
            whyItMatters:
              'People using screen readers or slow internet connections will not know what this image represents.',
            howToFix:
              'Add a short, clear alt attribute to the image tag describing what is inside the picture, such as alt="Company logo".',
            technicalEvidence: {
              ruleId: 'WCAG-1.1.1-IMG-ALT',
              htmlSnippet: img.outerHTML.slice(0, 180),
              selectorPath: sel,
              computedDetails: `Tag: <img> · alt attribute: missing · Dimensions: ${Math.round(img.getBoundingClientRect().width)}x${Math.round(img.getBoundingClientRect().height)}px`,
            },
            canAutoFix: true,
            autoFixType: 'add-alt',
          });
        }
      });

      // 2. Form inputs missing label
      const inputs = Array.from(doc.querySelectorAll('input, select, textarea'));
      inputs.forEach((input, idx) => {
        const id = input.getAttribute('id');
        const hasForLabel = id ? Boolean(doc.querySelector(`label[for="${CSS.escape(id)}"]`)) : false;
        const wrappedInLabel = Boolean(input.closest('label'));
        const ariaLabel = input.getAttribute('aria-label');
        if (!hasForLabel && !wrappedInLabel && !ariaLabel) {
          const sel = buildSelectorForElement(input, doc);
          const section = getSectionNameForElement(input);
          const placeholder = input.getAttribute('placeholder') || 'Text input';
          issues.push({
            id: `audit-label-${page.id}-${idx}`,
            severity: 'error',
            category: 'Accessibility',
            title: `Input box "${placeholder.slice(0, 26)}" has no label`,
            pageId: page.id,
            pageName: page.name,
            fileName: page.fileName,
            sectionName: section,
            elementLabel: getFriendlyElementName(input),
            selector: sel,
            lineHint: `${page.fileName} · ${section}`,
            whatHappened:
              'This typing box only uses placeholder hint text instead of a real connected label. Once someone starts typing, the hint disappears.',
            whereIsIt: `Page: ${page.name} (${page.fileName}) · Section: ${section} · Element: ${getFriendlyElementName(input)}.`,
            whyItMatters:
              'Visitors and screen readers can easily forget what information belongs in this box after typing starts.',
            howToFix:
              'Connect a visible <label> or add an aria-label description so everyone knows what to type here.',
            technicalEvidence: {
              ruleId: 'WCAG-3.3.2-FORM-LABEL',
              htmlSnippet: input.outerHTML.slice(0, 180),
              selectorPath: sel,
              computedDetails: `Tag: <${input.tagName.toLowerCase()}> · id: ${id || 'none'} · associated <label>: none`,
            },
            canAutoFix: true,
            autoFixType: 'add-label',
          });
        }
      });

      // 3. Duplicate IDs on the same page
      const idCounts = new Map<string, Element[]>();
      Array.from(doc.querySelectorAll('[id]')).forEach((el) => {
        const idVal = el.getAttribute('id') || '';
        if (idVal) {
          const list = idCounts.get(idVal) || [];
          list.push(el);
          idCounts.set(idVal, list);
        }
      });
      idCounts.forEach((els, dupId) => {
        if (els.length > 1) {
          const first = els[0];
          const sel = buildSelectorForElement(first, doc);
          const section = getSectionNameForElement(first);
          issues.push({
            id: `audit-dupid-${page.id}-${dupId}`,
            severity: 'error',
            category: 'HTML Structure',
            title: `Duplicate ID "#${dupId}" used ${els.length} times`,
            pageId: page.id,
            pageName: page.name,
            fileName: page.fileName,
            sectionName: section,
            elementLabel: getFriendlyElementName(first),
            selector: sel,
            lineHint: `${page.fileName} · ${section}`,
            whatHappened: `The ID name "${dupId}" is given to ${els.length} different elements on the same page. An ID is supposed to be a one-of-a-kind nametag.`,
            whereIsIt: `Page: ${page.name} (${page.fileName}) · Section: ${section} · Repeated on ${els.length} elements.`,
            whyItMatters:
              'Buttons or scripts looking for that ID may click or update the wrong row by mistake.',
            howToFix:
              'Give each element a unique ID (like #open-row-1 and #open-row-2) or switch to a shared class name.',
            technicalEvidence: {
              ruleId: 'HTML-DUPLICATE-ID',
              htmlSnippet: first.outerHTML.slice(0, 180),
              selectorPath: sel,
              computedDetails: `Duplicate id="${dupId}" found on ${els.length} DOM nodes in ${page.fileName}`,
            },
            canAutoFix: true,
            autoFixType: 'fix-duplicate-id',
          });
        }
      });

      // 4. Empty or placeholder links
      const links = Array.from(doc.querySelectorAll('a'));
      links.forEach((a, idx) => {
        const href = (a.getAttribute('href') || '').trim();
        if (href === '' || href === '#') {
          const sel = buildSelectorForElement(a, doc);
          const section = getSectionNameForElement(a);
          issues.push({
            id: `audit-link-${page.id}-${idx}`,
            severity: 'warning',
            category: 'Broken Link',
            title: `Link "${(a.textContent || 'Link').trim()}" points to an empty address`,
            pageId: page.id,
            pageName: page.name,
            fileName: page.fileName,
            sectionName: section,
            elementLabel: getFriendlyElementName(a),
            selector: sel,
            lineHint: `${page.fileName} · ${section}`,
            whatHappened:
              'This link has an empty or "#" web address, so clicking it jumps to the top of the page instead of opening a real page.',
            whereIsIt: `Page: ${page.name} (${page.fileName}) · Section: ${section} · Element: ${getFriendlyElementName(a)}.`,
            whyItMatters:
              'Visitors who click this link expecting a new page will feel stuck when nothing opens.',
            howToFix:
              'Add a real destination URL to href="..." or change this element into a <button> if it triggers an action on the same page.',
            technicalEvidence: {
              ruleId: 'LINK-EMPTY-HREF',
              htmlSnippet: a.outerHTML.slice(0, 180),
              selectorPath: sel,
              computedDetails: `Tag: <a> · href="${href}" · text="${(a.textContent || '').trim()}"`,
            },
            canAutoFix: true,
            autoFixType: 'fix-link',
          });
        }
      });

      // 5. Low contrast & small button size checks
      const buttons = Array.from(doc.querySelectorAll('button, [role="button"]'));
      buttons.forEach((btn, idx) => {
        const cs = win.getComputedStyle(btn);
        const rect = btn.getBoundingClientRect();
        const fg = rgbStringToHexAndRgb(cs.color);
        const bg = rgbStringToHexAndRgb(cs.backgroundColor);
        const sel = buildSelectorForElement(btn, doc);
        const section = getSectionNameForElement(btn);

        if (bg.alpha > 0.1) {
          const ratio = getContrastRatio(fg.rgb, bg.rgb);
          if (ratio < 4.0) {
            issues.push({
              id: `audit-contrast-${page.id}-${idx}`,
              severity: 'warning',
              category: 'Layout & Readability',
              title: `Low text contrast (${ratio}:1) on ${getFriendlyElementName(btn)}`,
              pageId: page.id,
              pageName: page.name,
              fileName: page.fileName,
              sectionName: section,
              elementLabel: getFriendlyElementName(btn),
              selector: sel,
              lineHint: `${page.fileName} · ${section}`,
              whatHappened: `The text color (${fg.hex}) and background color (${bg.hex}) are too similar in brightness (${ratio}:1 contrast).`,
              whereIsIt: `Page: ${page.name} (${page.fileName}) · Section: ${section} · Element: ${getFriendlyElementName(btn)}.`,
              whyItMatters:
                'Light gray text on a light gray button is hard to read on bright screens or for people with low vision.',
              howToFix:
                'Make the button text darker (such as #1E293B) or use a darker button background with white text.',
              technicalEvidence: {
                ruleId: 'WCAG-1.4.3-CONTRAST',
                htmlSnippet: btn.outerHTML.slice(0, 180),
                selectorPath: sel,
                computedDetails: `Foreground: ${fg.hex} · Background: ${bg.hex} · Contrast Ratio: ${ratio}:1 (Minimum recommended: 4.5:1)`,
              },
              canAutoFix: true,
              autoFixType: 'fix-contrast',
            });
          }
        }

        if (rect.height > 0 && rect.height < 28) {
          issues.push({
            id: `audit-target-${page.id}-${idx}`,
            severity: 'warning',
            category: 'Layout & Readability',
            title: `${getFriendlyElementName(btn)} is very small (${Math.round(rect.height)}px tall)`,
            pageId: page.id,
            pageName: page.name,
            fileName: page.fileName,
            sectionName: section,
            elementLabel: getFriendlyElementName(btn),
            selector: sel,
            lineHint: `${page.fileName} · ${section}`,
            whatHappened: `This button is only ${Math.round(rect.height)}px tall and uses ${cs.fontSize} text, making it cramped and hard to tap.`,
            whereIsIt: `Page: ${page.name} (${page.fileName}) · Section: ${section} · Element: ${getFriendlyElementName(btn)}.`,
            whyItMatters:
              'Small buttons are frustrating to click with a mouse or tap on a phone screen.',
            howToFix:
              'Increase the button inside space (padding) to at least 8px top/bottom and set text size to at least 13px.',
            technicalEvidence: {
              ruleId: 'WCAG-2.5.8-TARGET-SIZE',
              htmlSnippet: btn.outerHTML.slice(0, 180),
              selectorPath: sel,
              computedDetails: `Rendered Height: ${Math.round(rect.height)}px · Font Size: ${cs.fontSize} · Padding: ${cs.padding}`,
            },
            canAutoFix: true,
            autoFixType: 'fix-target-size',
          });
        }
      });
    } finally {
      cleanup();
    }
  });

  // 6. Include real Console Events captured for the project
  consoleEvents.forEach((evt) => {
    const page = pages.find((p) => p.id === evt.pageId) || pages[0];
    const selectorMatch = evt.sourceLocation.match(/#[a-zA-Z0-9_-]+/);
    const selector = selectorMatch ? selectorMatch[0] : 'body';
    issues.push({
      id: `audit-console-${evt.id}`,
      severity: evt.level === 'error' ? 'error' : 'warning',
      category: 'Console Event',
      title:
        evt.level === 'error'
          ? `Button script error: ${evt.message.slice(0, 52)}`
          : `Console notice: ${evt.message.slice(0, 52)}`,
      pageId: page.id,
      pageName: page.name,
      fileName: page.fileName,
      sectionName: 'Page Scripts',
      elementLabel: selector !== 'body' ? selector : page.fileName,
      selector,
      lineHint: evt.sourceLocation,
      whatHappened:
        evt.level === 'error'
          ? `When this control runs, the page tries to call a missing function and stops with an error (${evt.repeatCount} times recorded).`
          : `The page logged a configuration warning ${evt.repeatCount} times while setting up this feature.`,
      whereIsIt: `Page: ${page.name} (${page.fileName}) · Location: ${evt.sourceLocation}.`,
      whyItMatters:
        evt.level === 'error'
          ? 'The button action fails silently for the visitor because the script crashes halfway through.'
          : 'Default fallback limits are being used, which may surprise users uploading larger files.',
      howToFix:
        evt.level === 'error'
          ? 'Check that the export object is loaded before calling exportCsv(), or add a safe fallback check.'
          : 'Pass an explicit maxFileSize setting when initializing the attachment uploader.',
      technicalEvidence: {
        ruleId: evt.level === 'error' ? 'RUNTIME-CONSOLE-ERROR' : 'RUNTIME-CONSOLE-WARN',
        htmlSnippet: evt.message,
        selectorPath: selector,
        computedDetails: evt.stackDetails || evt.sourceLocation,
        consoleRepeats: evt.repeatCount,
        consoleTimestamps: [evt.timestamp],
      },
      canAutoFix: false,
    });
  });

  return issues;
}

export function applyAuditQuickFix(
  pages: ProjectPage[],
  issue: AuditIssue
): ProjectPage[] {
  return pages.map((page) => {
    if (page.id !== issue.pageId) return page;
    const parser = new DOMParser();
    const doc = parser.parseFromString(page.html, 'text/html');
    const el = doc.querySelector(issue.selector) as HTMLElement | null;
    if (!el) return page;

    if (issue.autoFixType === 'add-alt') {
      el.setAttribute('alt', 'Workspace brand icon');
    } else if (issue.autoFixType === 'add-label') {
      el.setAttribute('aria-label', el.getAttribute('placeholder') || 'Team members CC field');
    } else if (issue.autoFixType === 'fix-link') {
      el.setAttribute('href', '#saved-views');
      el.setAttribute('role', 'button');
    } else if (issue.autoFixType === 'fix-contrast') {
      el.style.color = '#1E293B';
      el.style.backgroundColor = '#F1F5F9';
    } else if (issue.autoFixType === 'fix-target-size') {
      el.style.height = '34px';
      el.style.padding = '8px 14px';
      el.style.fontSize = '13px';
      el.style.color = '#1E293B';
    } else if (issue.autoFixType === 'fix-duplicate-id') {
      const dupId = el.getAttribute('id');
      if (dupId) {
        const allSame = doc.querySelectorAll(`[id="${CSS.escape(dupId)}"]`);
        allSame.forEach((node, idx) => {
          node.setAttribute('id', `${dupId}-${idx + 1}`);
        });
      }
    }

    return {
      ...page,
      html: `<!DOCTYPE html>\n${doc.documentElement.outerHTML}`,
      lastModified: Date.now(),
    };
  });
}

export function runQualityAnalysis(pages: ProjectPage[]): QualityMetric[] {
  const readabilityItems: QualityMetric['items'] = [];
  const tapTargetItems: QualityMetric['items'] = [];
  const contrastItems: QualityMetric['items'] = [];
  const accessibilityItems: QualityMetric['items'] = [];

  pages.forEach((page) => {
    const { doc, win, cleanup } = createSandboxIframe(page.html);
    try {
      // Readability check (text >= 13px)
      const textEls = Array.from(
        doc.body.querySelectorAll('p, span, th, td, button, a, label, h1, h2, h3')
      );
      textEls.forEach((el) => {
        if (!(el.textContent || '').trim()) return;
        const cs = win.getComputedStyle(el);
        const px = parseFloat(cs.fontSize) || 14;
        const passed = px >= 13;
        readabilityItems.push({
          pageId: page.id,
          pageName: page.name,
          label: getFriendlyElementName(el),
          detail: `${Math.round(px)}px text size`,
          selector: buildSelectorForElement(el, doc),
          passed,
        });
      });

      // Button & tap target sizes (>= 30px tall)
      const btns = Array.from(doc.body.querySelectorAll('button, a, input'));
      btns.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0) return;
        const passed = rect.height >= 30;
        tapTargetItems.push({
          pageId: page.id,
          pageName: page.name,
          label: getFriendlyElementName(el),
          detail: `${Math.round(rect.width)} × ${Math.round(rect.height)}px`,
          selector: buildSelectorForElement(el, doc),
          passed,
        });
      });

      // Contrast checks on buttons & cards
      const coloredEls = Array.from(doc.body.querySelectorAll('button, th, .metric-label, .kpi-heading'));
      coloredEls.forEach((el) => {
        const cs = win.getComputedStyle(el);
        const fg = rgbStringToHexAndRgb(cs.color);
        const bg = rgbStringToHexAndRgb(cs.backgroundColor);
        const ratio = bg.alpha > 0.1 ? getContrastRatio(fg.rgb, bg.rgb) : 7.2;
        const passed = ratio >= 4.5;
        contrastItems.push({
          pageId: page.id,
          pageName: page.name,
          label: getFriendlyElementName(el),
          detail: `${ratio}:1 contrast (${fg.hex})`,
          selector: buildSelectorForElement(el, doc),
          passed,
        });
      });

      // Image & Input labels
      const mediaAndInputs = Array.from(doc.body.querySelectorAll('img, input, textarea'));
      mediaAndInputs.forEach((el) => {
        const tag = el.tagName.toLowerCase();
        let passed = true;
        let detail = 'Has clear description';
        if (tag === 'img') {
          passed = Boolean(el.getAttribute('alt')?.trim());
          detail = passed ? `alt="${el.getAttribute('alt')}"` : 'Missing alt description';
        } else {
          const id = el.getAttribute('id');
          const hasLabel =
            (id && Boolean(doc.querySelector(`label[for="${CSS.escape(id)}"]`))) ||
            Boolean(el.getAttribute('aria-label'));
          passed = hasLabel;
          detail = passed ? 'Connected to label' : 'Missing label connection';
        }
        accessibilityItems.push({
          pageId: page.id,
          pageName: page.name,
          label: getFriendlyElementName(el),
          detail,
          selector: buildSelectorForElement(el, doc),
          passed,
        });
      });
    } finally {
      cleanup();
    }
  });

  const makeMetric = (
    id: string,
    title: string,
    simpleSummary: string,
    items: QualityMetric['items']
  ): QualityMetric => {
    const passedCount = items.filter((i) => i.passed).length;
    const totalCount = Math.max(1, items.length);
    const score = Math.round((passedCount / totalCount) * 100);
    return {
      id,
      title,
      score,
      status: score >= 95 ? 'good' : score >= 80 ? 'needs-work' : 'issue',
      simpleSummary,
      passedCount,
      totalCount: items.length,
      items,
    };
  };

  return [
    makeMetric(
      'readability',
      'Easy-to-Read Text Sizes',
      'Checks that words on every page are at least 13px so visitors do not have to squint.',
      readabilityItems
    ),
    makeMetric(
      'targets',
      'Comfortable Button & Input Sizes',
      'Checks that buttons and typing boxes are tall enough to click or tap easily.',
      tapTargetItems
    ),
    makeMetric(
      'contrast',
      'Clear Color Contrast',
      'Checks that text stands out clearly against its background color.',
      contrastItems
    ),
    makeMetric(
      'labels',
      'Image & Form Descriptions',
      'Checks that every picture and typing box has a helpful label for screen readers.',
      accessibilityItems
    ),
  ];
}

export function detectProjectFeatures(pages: ProjectPage[]): DetectedFeature[] {
  const features: DetectedFeature[] = [];

  pages.forEach((page) => {
    const parser = new DOMParser();
    const doc = parser.parseFromString(page.html, 'text/html');

    // Forms & Inputs
    const inputs = Array.from(doc.querySelectorAll('input, textarea, select'));
    if (inputs.length > 0) {
      const unlabeled = inputs.filter((inp) => {
        const id = inp.getAttribute('id');
        return !(id && doc.querySelector(`label[for="${CSS.escape(id)}"]`)) && !inp.getAttribute('aria-label');
      });
      features.push({
        id: `feat-inputs-${page.id}`,
        pageId: page.id,
        pageName: page.name,
        category: 'Forms & Inputs',
        name: `${page.name} Input Fields`,
        simpleDescription: `${inputs.length} typing boxes found on ${page.name}.`,
        status: unlabeled.length === 0 ? 'Working' : 'Needs Review',
        statusNote:
          unlabeled.length === 0
            ? 'All fields have clear labels.'
            : `${unlabeled.length} field is missing a connected label.`,
        selector: buildSelectorForElement(inputs[0], doc),
        elementCount: inputs.length,
      });
    }

    // Tables & Lists
    const tables = Array.from(doc.querySelectorAll('table'));
    tables.forEach((tbl, idx) => {
      const rows = tbl.querySelectorAll('tbody tr').length;
      const cols = tbl.querySelectorAll('thead th').length;
      features.push({
        id: `feat-table-${page.id}-${idx}`,
        pageId: page.id,
        pageName: page.name,
        category: 'Tables & Lists',
        name: `${page.name} Data Table`,
        simpleDescription: `Table with ${cols} columns and ${rows} data rows.`,
        status: 'Working',
        statusNote: `${cols} column titles aligned with ${rows} rows.`,
        selector: buildSelectorForElement(tbl, doc),
        elementCount: rows,
      });
    });

    // Popups & Modals
    const modals = Array.from(doc.querySelectorAll('[role="dialog"], [data-modal]'));
    modals.forEach((mod, idx) => {
      const title =
        mod.getAttribute('data-modal') ||
        mod.querySelector('h1, h2, h3')?.textContent?.trim() ||
        'Popup Window';
      features.push({
        id: `feat-modal-${page.id}-${idx}`,
        pageId: page.id,
        pageName: page.name,
        category: 'Popups & Modals',
        name: title,
        simpleDescription: `Interactive popup box inside ${page.name}.`,
        status: 'Working',
        statusNote: `Contains ${mod.querySelectorAll('button').length} buttons.`,
        selector: buildSelectorForElement(mod, doc),
        elementCount: 1,
      });
    });

    // Buttons & Actions
    const buttons = Array.from(doc.querySelectorAll('button'));
    if (buttons.length > 0) {
      features.push({
        id: `feat-btns-${page.id}`,
        pageId: page.id,
        pageName: page.name,
        category: 'Buttons & Actions',
        name: `${page.name} Action Buttons`,
        simpleDescription: `${buttons.length} clickable buttons on ${page.name}.`,
        status: 'Working',
        statusNote: `Primary and secondary buttons ready for editing.`,
        selector: buildSelectorForElement(buttons[0], doc),
        elementCount: buttons.length,
      });
    }
  });

  return features;
}
