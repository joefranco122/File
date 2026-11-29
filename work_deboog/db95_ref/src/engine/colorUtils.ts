export function rgbStringToHexAndRgb(rgbStr: string): {
  hex: string;
  rgb: { r: number; g: number; b: number };
  alpha: number;
} {
  if (!rgbStr || rgbStr === 'transparent' || rgbStr === 'rgba(0, 0, 0, 0)') {
    return { hex: '#FFFFFF', rgb: { r: 255, g: 255, b: 255 }, alpha: 0 };
  }
  const match = rgbStr.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/i);
  if (!match) {
    if (rgbStr.startsWith('#')) {
      const rgb = hexToRgb(rgbStr);
      return { hex: rgbStr.toUpperCase(), rgb, alpha: 1 };
    }
    return { hex: '#0F172A', rgb: { r: 15, g: 23, b: 42 }, alpha: 1 };
  }
  const r = Math.min(255, Math.max(0, parseInt(match[1], 10)));
  const g = Math.min(255, Math.max(0, parseInt(match[2], 10)));
  const b = Math.min(255, Math.max(0, parseInt(match[3], 10)));
  const alpha = match[4] !== undefined ? parseFloat(match[4]) : 1;
  return {
    hex: rgbToHex(r, g, b),
    rgb: { r, g, b },
    alpha,
  };
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.min(255, Math.max(0, Math.round(n)))
      .toString(16)
      .padStart(2, '0')
      .toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const cleaned = hex.replace('#', '').trim();
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16) || 0;
    const g = parseInt(cleaned[1] + cleaned[1], 16) || 0;
    const b = parseInt(cleaned[2] + cleaned[2], 16) || 0;
    return { r, g, b };
  }
  if (cleaned.length === 6) {
    const r = parseInt(cleaned.slice(0, 2), 16) || 0;
    const g = parseInt(cleaned.slice(2, 4), 16) || 0;
    const b = parseInt(cleaned.slice(4, 6), 16) || 0;
    return { r, g, b };
  }
  return { r: 15, g: 23, b: 42 };
}

export function getFriendlyColorName(hexInput: string): string {
  const hex = hexInput.toUpperCase();
  const knownMap: Record<string, string> = {
    '#3459DD': 'Blue',
    '#2948B8': 'Deep Blue',
    '#DBEAFE': 'Soft Blue',
    '#FFFFFF': 'White',
    '#F8FAFC': 'Soft Gray',
    '#F4F6FB': 'Light Cool Gray',
    '#F1F5F9': 'Pale Gray',
    '#E2E8F0': 'Light Border Gray',
    '#CBD5E1': 'Silver Gray',
    '#94A3B8': 'Muted Gray',
    '#64748B': 'Slate Gray',
    '#475569': 'Medium Slate',
    '#334155': 'Charcoal Gray',
    '#1E293B': 'Dark Slate',
    '#0F172A': 'Deep Ink',
    '#111827': 'Almost Black',
    '#15803D': 'Green',
    '#B45309': 'Warm Amber',
    '#DC2626': 'Red',
    '#B91C1C': 'Dark Red',
    '#991B1B': 'Deep Crimson',
    '#7F1D1D': 'Dark Burgundy',
    '#FEF2F2': 'Soft Pink Tint',
    '#FECACA': 'Light Rose Border',
  };
  if (knownMap[hex]) return `${knownMap[hex]} ${hex}`;

  const { r, g, b } = hexToRgb(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const diff = max - min;

  if (diff < 18) {
    if (max > 240) return `White ${hex}`;
    if (max > 200) return `Light Gray ${hex}`;
    if (max > 120) return `Gray ${hex}`;
    if (max > 50) return `Dark Gray ${hex}`;
    return `Black ${hex}`;
  }
  if (b >= r && b >= g) return `Blue ${hex}`;
  if (g >= r && g >= b) return `Green ${hex}`;
  if (r > 180 && g > 120 && b < 80) return `Amber ${hex}`;
  return `Red ${hex}`;
}

export function getContrastRatio(
  fg: { r: number; g: number; b: number },
  bg: { r: number; g: number; b: number }
): number {
  const lum = (c: { r: number; g: number; b: number }) => {
    const a = [c.r, c.g, c.b].map((v) => {
      const s = v / 255;
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    });
    return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
  };
  const l1 = lum(fg);
  const l2 = lum(bg);
  const brightest = Math.max(l1, l2);
  const darkest = Math.min(l1, l2);
  return Number(((brightest + 0.05) / (darkest + 0.05)).toFixed(2));
}

export const SUPPORTED_REAL_FONTS: { name: string; family: string; category: string }[] = [
  { name: 'Inter', family: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif", category: 'Clean Sans' },
  { name: 'System Sans', family: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif', category: 'Clean Sans' },
  { name: 'Arial', family: 'Arial, Helvetica, sans-serif', category: 'Clean Sans' },
  { name: 'Verdana', family: 'Verdana, Geneva, sans-serif', category: 'Clean Sans' },
  { name: 'Trebuchet MS', family: '"Trebuchet MS", sans-serif', category: 'Clean Sans' },
  { name: 'Tahoma', family: 'Tahoma, Geneva, sans-serif', category: 'Clean Sans' },
  { name: 'Georgia', family: 'Georgia, serif', category: 'Classic Serif' },
  { name: 'Times New Roman', family: '"Times New Roman", Times, serif', category: 'Classic Serif' },
  { name: 'Palatino', family: '"Palatino Linotype", "Book Antiqua", Palatino, serif', category: 'Classic Serif' },
  { name: 'JetBrains Mono', family: "'JetBrains Mono', monospace", category: 'Code & Numbers' },
  { name: 'Courier New', family: '"Courier New", Courier, monospace', category: 'Code & Numbers' },
];
