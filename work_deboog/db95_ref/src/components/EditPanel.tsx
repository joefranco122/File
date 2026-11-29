import React, { useEffect, useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  ArrowDown,
  ArrowUp,
  Box,
  ChevronDown,
  ChevronRight,
  Copy,
  Layers,
  Maximize2,
  Move,
  Palette,
  Redo2,
  RotateCcw,
  Search,
  Square,
  Trash2,
  Type,
  Undo2,
} from 'lucide-react';
import { EditScope, SelectedElementInfo } from '../engine/types';
import {
  SUPPORTED_REAL_FONTS,
  getFriendlyColorName,
  hexToRgb,
  rgbToHex,
} from '../engine/colorUtils';

interface EditPanelProps {
  selectedInfo: SelectedElementInfo | null;
  editScope: EditScope;
  onChangeScope: (scope: EditScope) => void;
  onApplyStyle: (changes: Record<string, string>, textChange?: string) => void;
  onElementAction: (
    action: 'move-up' | 'move-down' | 'duplicate' | 'delete' | 'reset-element'
  ) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
}

interface StepNumberControlProps {
  label: string;
  value: number;
  step: number;
  min?: number;
  max?: number;
  unit?: string;
  onChange: (nextVal: number) => void;
}

const StepNumberControl: React.FC<StepNumberControlProps> = ({
  label,
  value,
  step,
  min = 0,
  max = 2000,
  unit = 'px',
  onChange,
}) => {
  const clamp = (n: number) => {
    const rounded = Math.round(n / step) * step;
    return Number(Math.min(max, Math.max(min, rounded)).toFixed(1));
  };

  return (
    <div>
      <label className="block text-[13px] font-medium text-[#334155] mb-1">
        {label}
      </label>
      <div className="flex items-center border border-[#CBD5E1] rounded-md bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => onChange(clamp(value - step))}
          className="px-2.5 py-1.5 text-[13px] font-semibold text-[#334155] bg-[#F8FAFC] hover:bg-[#F1F5F9] border-r border-[#CBD5E1] transition-colors"
        >
          −
        </button>
        <input
          type="number"
          step={step}
          min={min}
          max={max}
          value={value}
          onChange={(e) => {
            const parsed = parseFloat(e.target.value);
            if (!Number.isNaN(parsed)) {
              onChange(Math.min(max, Math.max(min, parsed)));
            }
          }}
          className="w-full px-2 py-1.5 text-[13px] text-center text-[#0F172A] tabular-nums focus:outline-none"
        />
        {unit && (
          <span className="pr-2 text-[13px] text-[#64748B] select-none">{unit}</span>
        )}
        <button
          type="button"
          onClick={() => onChange(clamp(value + step))}
          className="px-2.5 py-1.5 text-[13px] font-semibold text-[#334155] bg-[#F8FAFC] hover:bg-[#F1F5F9] border-l border-[#CBD5E1] transition-colors"
        >
          +
        </button>
      </div>
    </div>
  );
};

interface ColorPopoverFieldProps {
  label: string;
  hexValue: string;
  onChangeHex: (hex: string) => void;
}

const ColorPopoverField: React.FC<ColorPopoverFieldProps> = ({
  label,
  hexValue,
  onChangeHex,
}) => {
  // Color pickers are closed by default and support HEX and RGB
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [hexDraft, setHexDraft] = useState<string>(hexValue);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setHexDraft(hexValue);
  }, [hexValue]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const rgb = hexToRgb(hexValue);

  const handleRgbPart = (part: 'r' | 'g' | 'b', val: number) => {
    const next = { ...rgb, [part]: Math.min(255, Math.max(0, Math.round(val || 0))) };
    onChangeHex(rgbToHex(next.r, next.g, next.b));
  };

  const SwatchPresets = [
    '#3459DD',
    '#0F172A',
    '#334155',
    '#64748B',
    '#FFFFFF',
    '#F8FAFC',
    '#E2E8F0',
    '#15803D',
    '#B45309',
    '#DC2626',
  ];

  return (
    <div className="relative" ref={containerRef}>
      <label className="block text-[13px] font-medium text-[#334155] mb-1">
        {label}
      </label>
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full flex items-center justify-between px-3 py-2 bg-white border border-[#CBD5E1] hover:border-[#94A3B8] rounded-md text-[13px] transition-colors"
      >
        <div className="flex items-center gap-2">
          <span
            className="w-4 h-4 rounded border border-[#CBD5E1] shrink-0"
            style={{ backgroundColor: hexValue }}
          />
          <span className="font-medium text-[#0F172A]">
            {getFriendlyColorName(hexValue)}
          </span>
        </div>
        <span className="text-[13px] text-[#64748B] font-mono">
          rgb({rgb.r}, {rgb.g}, {rgb.b})
        </span>
      </button>

      {isOpen && (
        <div className="mt-1.5 p-3 bg-white border border-[#CBD5E1] rounded-lg shadow-lg space-y-3 z-30">
          {/* HEX + Native Picker Row */}
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={hexValue}
              onChange={(e) => onChangeHex(e.target.value.toUpperCase())}
              className="w-8 h-8 rounded border border-[#CBD5E1] cursor-pointer p-0.5 bg-white"
            />
            <div className="flex-1">
              <span className="block text-[13px] font-medium text-[#475569] mb-0.5">
                HEX Code
              </span>
              <input
                type="text"
                value={hexDraft}
                onChange={(e) => {
                  const val = e.target.value;
                  setHexDraft(val);
                  if (/^#[0-9A-Fa-f]{6}$/.test(val.trim())) {
                    onChangeHex(val.trim().toUpperCase());
                  }
                }}
                className="w-full px-2.5 py-1 text-[13px] font-mono border border-[#CBD5E1] rounded text-[#0F172A]"
              />
            </div>
          </div>

          {/* RGB Numeric Inputs */}
          <div>
            <span className="block text-[13px] font-medium text-[#475569] mb-1">
              RGB Values
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['r', 'g', 'b'] as const).map((channel) => (
                <div key={channel}>
                  <span className="block text-[13px] text-[#64748B] uppercase mb-0.5">
                    {channel}
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={255}
                    value={rgb[channel]}
                    onChange={(e) => handleRgbPart(channel, Number(e.target.value))}
                    className="w-full px-2 py-1 text-[13px] font-mono border border-[#CBD5E1] rounded text-[#0F172A] tabular-nums"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Quick Swatches */}
          <div className="flex flex-wrap gap-1.5 pt-1 border-t border-[#F1F5F9]">
            {SwatchPresets.map((sw) => (
              <button
                key={sw}
                type="button"
                onClick={() => onChangeHex(sw)}
                className="w-6 h-6 rounded border border-[#CBD5E1]"
                style={{ backgroundColor: sw }}
                title={sw}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const EditPanel: React.FC<EditPanelProps> = ({
  selectedInfo,
  editScope,
  onChangeScope,
  onApplyStyle,
  onElementAction,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
}) => {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    text: true,
    colors: true,
    spacing: true,
    borders: false,
    shadows: false,
    actions: true,
  });

  // Searchable Font Library state (dismisses on Escape or click-outside)
  const [fontMenuOpen, setFontMenuOpen] = useState<boolean>(false);
  const [fontSearch, setFontSearch] = useState<string>('');
  const fontDropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!fontMenuOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setFontMenuOpen(false);
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (fontDropdownRef.current && !fontDropdownRef.current.contains(e.target as Node)) {
        setFontMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKey);
    window.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.removeEventListener('mousedown', handleClickOutside);
    };
  }, [fontMenuOpen]);

  const toggleSec = (key: string) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  if (!selectedInfo) {
    return (
      <div className="p-6 bg-white border border-[#E2E8F0] rounded-lg text-[14px] text-[#475569]">
        Click any item in the website preview to edit its text, colors, size, spacing, borders, or position.
      </div>
    );
  }

  const { computed } = selectedInfo;

  const filteredFonts = SUPPORTED_REAL_FONTS.filter(
    (f) =>
      f.name.toLowerCase().includes(fontSearch.toLowerCase()) ||
      f.category.toLowerCase().includes(fontSearch.toLowerCase())
  );

  const currentFontLabel =
    SUPPORTED_REAL_FONTS.find((f) =>
      computed.fontFamily.toLowerCase().includes(f.name.toLowerCase())
    )?.name || 'System Sans (Original)';

  const scopeOptions: { id: EditScope; label: string; count: number }[] = [
    { id: 'individual', label: 'Single Item', count: 1 },
    { id: 'section', label: 'Section', count: selectedInfo.matchingInSectionCount },
    { id: 'page', label: 'Page', count: selectedInfo.matchingInPageCount },
    { id: 'whole-file', label: 'All Pages', count: selectedInfo.matchingInProjectCount },
  ];

  const updateCustomShadow = (
    nextX: number,
    nextY: number,
    nextBlur: number,
    nextSpread: number,
    nextHex: string
  ) => {
    const rgb = hexToRgb(nextHex);
    onApplyStyle({
      'box-shadow': `${nextX}px ${nextY}px ${nextBlur}px ${nextSpread}px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, 0.14)`,
    });
  };

  return (
    <div className="flex flex-col h-full bg-white border border-[#E2E8F0] rounded-lg overflow-hidden">
      {/* Top Bar: Selected Item + Undo/Redo + Editing Scope */}
      <div className="px-4 py-3 bg-[#F8FAFC] border-b border-[#E2E8F0] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[14px] font-semibold text-[#0F172A] truncate">
              {selectedInfo.friendlyName}
            </div>
            <div className="text-[13px] text-[#64748B] truncate">
              {selectedInfo.pageName} · {selectedInfo.sectionName}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={!canUndo}
              onClick={onUndo}
              className="flex items-center gap-1 px-2.5 py-1.5 text-[13px] font-medium rounded-md border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-40 disabled:pointer-events-none"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Undo</span>
            </button>
            <button
              type="button"
              disabled={!canRedo}
              onClick={onRedo}
              className="flex items-center gap-1 px-2.5 py-1.5 text-[13px] font-medium rounded-md border border-[#CBD5E1] bg-white text-[#334155] hover:bg-[#F1F5F9] disabled:opacity-40 disabled:pointer-events-none"
            >
              <Redo2 className="w-3.5 h-3.5" />
              <span>Redo</span>
            </button>
          </div>
        </div>

        {/* Editing Scope Selector: Individual, Section, Page, Whole-File */}
        <div>
          <div className="flex items-center gap-1.5 text-[13px] font-medium text-[#475569] mb-1">
            <Layers className="w-3.5 h-3.5 text-[#3459DD]" />
            <span>Apply changes to:</span>
          </div>
          <div className="grid grid-cols-4 gap-1 bg-[#E2E8F0]/70 p-1 rounded-md">
            {scopeOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeScope(opt.id)}
                className={`px-2 py-1.5 text-[13px] font-medium rounded transition-colors text-center whitespace-nowrap ${
                  editScope === opt.id
                    ? 'bg-white text-[#3459DD] font-semibold shadow-xs'
                    : 'text-[#475569] hover:text-[#0F172A]'
                }`}
              >
                {opt.label} ({opt.count})
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Expandable Organized Sections */}
      <div className="flex-1 overflow-y-auto divide-y divide-[#E2E8F0]">
        {/* 1. Text and Fonts */}
        <div>
          <button
            type="button"
            onClick={() => toggleSec('text')}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#F8FAFC]"
          >
            <div className="flex items-center gap-2">
              {openSections.text ? (
                <ChevronDown className="w-4 h-4 text-[#64748B]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#64748B]" />
              )}
              <Type className="w-4 h-4 text-[#3459DD]" />
              <span className="text-[14px] font-semibold text-[#0F172A]">
                Text and fonts
              </span>
            </div>
            <span className="text-[13px] text-[#64748B] tabular-nums">
              {computed.fontSizePx}px · {computed.fontWeight}
            </span>
          </button>

          {openSections.text && (
            <div className="px-4 pb-4 space-y-3">
              {selectedInfo.canEditText && (
                <div>
                  <label className="block text-[13px] font-medium text-[#334155] mb-1">
                    Words on Page
                  </label>
                  <input
                    type="text"
                    value={selectedInfo.textContent}
                    onChange={(e) => onApplyStyle({}, e.target.value)}
                    className="w-full px-3 py-1.5 text-[13px] bg-white border border-[#CBD5E1] rounded-md text-[#0F172A]"
                  />
                </div>
              )}

              {/* Searchable Font Library Dropdown */}
              <div className="relative" ref={fontDropdownRef}>
                <label className="block text-[13px] font-medium text-[#334155] mb-1">
                  Font Style
                </label>
                <button
                  type="button"
                  onClick={() => setFontMenuOpen((v) => !v)}
                  className="w-full flex items-center justify-between px-3 py-2 bg-white border border-[#CBD5E1] rounded-md text-[13px] text-[#0F172A] hover:border-[#94A3B8]"
                >
                  <span className="font-medium truncate">{currentFontLabel}</span>
                  <ChevronDown className="w-4 h-4 text-[#64748B]" />
                </button>

                {fontMenuOpen && (
                  <div className="mt-1 p-2 bg-white border border-[#CBD5E1] rounded-lg shadow-lg space-y-2 z-30">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-[#64748B] absolute left-2.5 top-2.5" />
                      <input
                        type="text"
                        value={fontSearch}
                        onChange={(e) => setFontSearch(e.target.value)}
                        placeholder="Search fonts..."
                        className="w-full pl-8 pr-2.5 py-1.5 text-[13px] border border-[#CBD5E1] rounded-md"
                      />
                    </div>
                    <div className="max-h-48 overflow-y-auto divide-y divide-[#F1F5F9]">
                      {filteredFonts.map((font) => (
                        <button
                          key={font.name}
                          type="button"
                          onClick={() => {
                            onApplyStyle({ 'font-family': font.family });
                            setFontMenuOpen(false);
                          }}
                          className="w-full flex items-center justify-between px-2.5 py-2 text-[13px] text-left hover:bg-[#F8FAFC] rounded"
                          style={{ fontFamily: font.family }}
                        >
                          <span className="text-[#0F172A] font-medium">{font.name}</span>
                          <span className="text-[13px] text-[#64748B] font-sans">
                            {font.category}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Font Size (0.5px steps) & Font Weight (50-point steps + manual input) */}
              <div className="grid grid-cols-2 gap-3">
                <StepNumberControl
                  label="Text Size (0.5px steps)"
                  value={computed.fontSizePx}
                  step={0.5}
                  min={8}
                  max={120}
                  unit="px"
                  onChange={(val) => onApplyStyle({ 'font-size': `${val}px` })}
                />
                <StepNumberControl
                  label="Thickness (50-pt steps)"
                  value={computed.fontWeight}
                  step={50}
                  min={100}
                  max={900}
                  unit=""
                  onChange={(val) => onApplyStyle({ 'font-weight': `${Math.round(val)}` })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <StepNumberControl
                  label="Line Spacing"
                  value={computed.lineHeightPx}
                  step={0.5}
                  min={10}
                  max={150}
                  unit="px"
                  onChange={(val) => onApplyStyle({ 'line-height': `${val}px` })}
                />
                <StepNumberControl
                  label="Letter Spacing"
                  value={computed.letterSpacingPx}
                  step={0.5}
                  min={-5}
                  max={30}
                  unit="px"
                  onChange={(val) => onApplyStyle({ 'letter-spacing': `${val}px` })}
                />
              </div>

              {/* Text Alignment */}
              <div>
                <label className="block text-[13px] font-medium text-[#334155] mb-1">
                  Text Alignment
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  {(
                    [
                      { id: 'left', label: 'Left', icon: AlignLeft },
                      { id: 'center', label: 'Center', icon: AlignCenter },
                      { id: 'right', label: 'Right', icon: AlignRight },
                    ] as const
                  ).map(({ id, label, icon: AlignIcon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => onApplyStyle({ 'text-align': id })}
                      className={`flex items-center justify-center gap-1.5 py-1.5 text-[13px] font-medium border rounded-md ${
                        computed.textAlign === id
                          ? 'bg-[#EEF2FF] text-[#3459DD] border-[#3459DD]'
                          : 'bg-white text-[#475569] border-[#CBD5E1] hover:bg-[#F8FAFC]'
                      }`}
                    >
                      <AlignIcon className="w-3.5 h-3.5" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* 2. Colors and Backgrounds */}
        <div>
          <button
            type="button"
            onClick={() => toggleSec('colors')}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#F8FAFC]"
          >
            <div className="flex items-center gap-2">
              {openSections.colors ? (
                <ChevronDown className="w-4 h-4 text-[#64748B]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#64748B]" />
              )}
              <Palette className="w-4 h-4 text-[#3459DD]" />
              <span className="text-[14px] font-semibold text-[#0F172A]">
                Colors and backgrounds
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <span
                className="w-4 h-4 rounded border border-[#CBD5E1]"
                style={{ backgroundColor: computed.colorHex }}
              />
              <span
                className="w-4 h-4 rounded border border-[#CBD5E1]"
                style={{ backgroundColor: computed.backgroundColorHex }}
              />
            </div>
          </button>

          {openSections.colors && (
            <div className="px-4 pb-4 space-y-3">
              <ColorPopoverField
                label="Text Color"
                hexValue={computed.colorHex}
                onChangeHex={(hex) => onApplyStyle({ color: hex })}
              />
              <ColorPopoverField
                label="Background Color"
                hexValue={computed.backgroundColorHex}
                onChangeHex={(hex) => onApplyStyle({ 'background-color': hex })}
              />
            </div>
          )}
        </div>

        {/* 3. Width, Height, and Spacing */}
        <div>
          <button
            type="button"
            onClick={() => toggleSec('spacing')}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#F8FAFC]"
          >
            <div className="flex items-center gap-2">
              {openSections.spacing ? (
                <ChevronDown className="w-4 h-4 text-[#64748B]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#64748B]" />
              )}
              <Maximize2 className="w-4 h-4 text-[#3459DD]" />
              <span className="text-[14px] font-semibold text-[#0F172A]">
                Width, height, and spacing
              </span>
            </div>
            <span className="text-[13px] text-[#64748B] tabular-nums">
              {computed.widthPx} × {computed.heightPx}px
            </span>
          </button>

          {openSections.spacing && (
            <div className="px-4 pb-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <StepNumberControl
                  label="Width"
                  value={computed.widthPx}
                  step={1}
                  min={16}
                  max={2400}
                  unit="px"
                  onChange={(val) => onApplyStyle({ width: `${val}px` })}
                />
                <StepNumberControl
                  label="Height"
                  value={computed.heightPx}
                  step={1}
                  min={16}
                  max={2400}
                  unit="px"
                  onChange={(val) => onApplyStyle({ height: `${val}px` })}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <StepNumberControl
                  label="Inside Space Top/Bottom"
                  value={computed.paddingTop}
                  step={0.5}
                  min={0}
                  max={200}
                  unit="px"
                  onChange={(val) =>
                    onApplyStyle({
                      'padding-top': `${val}px`,
                      'padding-bottom': `${val}px`,
                    })
                  }
                />
                <StepNumberControl
                  label="Inside Space Left/Right"
                  value={computed.paddingLeft}
                  step={0.5}
                  min={0}
                  max={200}
                  unit="px"
                  onChange={(val) =>
                    onApplyStyle({
                      'padding-left': `${val}px`,
                      'padding-right': `${val}px`,
                    })
                  }
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <StepNumberControl
                  label="Outside Space Below"
                  value={computed.marginBottom}
                  step={0.5}
                  min={0}
                  max={200}
                  unit="px"
                  onChange={(val) => onApplyStyle({ 'margin-bottom': `${val}px` })}
                />
                <StepNumberControl
                  label="Gap Between Items"
                  value={computed.gapPx}
                  step={0.5}
                  min={0}
                  max={120}
                  unit="px"
                  onChange={(val) => onApplyStyle({ gap: `${val}px` })}
                />
              </div>
            </div>
          )}
        </div>

        {/* 4. Borders and Corners */}
        <div>
          <button
            type="button"
            onClick={() => toggleSec('borders')}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#F8FAFC]"
          >
            <div className="flex items-center gap-2">
              {openSections.borders ? (
                <ChevronDown className="w-4 h-4 text-[#64748B]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#64748B]" />
              )}
              <Square className="w-4 h-4 text-[#3459DD]" />
              <span className="text-[14px] font-semibold text-[#0F172A]">
                Borders and corners
              </span>
            </div>
            <span className="text-[13px] text-[#64748B] tabular-nums">
              {computed.borderWidthPx}px · {computed.borderRadiusPx}px
            </span>
          </button>

          {openSections.borders && (
            <div className="px-4 pb-4 space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <StepNumberControl
                  label="Border Line Thickness"
                  value={computed.borderWidthPx}
                  step={0.5}
                  min={0}
                  max={24}
                  unit="px"
                  onChange={(val) =>
                    onApplyStyle({
                      'border-width': `${val}px`,
                      'border-style': val > 0 ? computed.borderStyle : 'none',
                    })
                  }
                />
                <StepNumberControl
                  label="Corner Roundness"
                  value={computed.borderRadiusPx}
                  step={0.5}
                  min={0}
                  max={100}
                  unit="px"
                  onChange={(val) => onApplyStyle({ 'border-radius': `${val}px` })}
                />
              </div>

              <ColorPopoverField
                label="Border Line Color"
                hexValue={computed.borderColorHex}
                onChangeHex={(hex) => onApplyStyle({ 'border-color': hex })}
              />
            </div>
          )}
        </div>

        {/* 5. Shadows */}
        <div>
          <button
            type="button"
            onClick={() => toggleSec('shadows')}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#F8FAFC]"
          >
            <div className="flex items-center gap-2">
              {openSections.shadows ? (
                <ChevronDown className="w-4 h-4 text-[#64748B]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#64748B]" />
              )}
              <Box className="w-4 h-4 text-[#3459DD]" />
              <span className="text-[14px] font-semibold text-[#0F172A]">
                Shadows
              </span>
            </div>
            <span className="text-[13px] text-[#64748B]">
              {computed.boxShadow !== 'none' ? 'Active' : 'None'}
            </span>
          </button>

          {openSections.shadows && (
            <div className="px-4 pb-4 space-y-3">
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: 'None', css: 'none' },
                  { label: 'Soft', css: '0 2px 6px rgba(15, 23, 42, 0.06)' },
                  { label: 'Medium', css: '0 6px 16px rgba(15, 23, 42, 0.10)' },
                  { label: 'Deep', css: '0 12px 28px rgba(15, 23, 42, 0.16)' },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => onApplyStyle({ 'box-shadow': preset.css })}
                    className="px-2 py-1.5 text-[13px] font-medium bg-[#F8FAFC] hover:bg-[#EEF2FF] hover:text-[#3459DD] border border-[#CBD5E1] rounded-md"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <StepNumberControl
                  label="Down Offset"
                  value={computed.shadowOffsetY}
                  step={1}
                  min={-40}
                  max={60}
                  unit="px"
                  onChange={(val) =>
                    updateCustomShadow(
                      computed.shadowOffsetX,
                      val,
                      computed.shadowBlur,
                      computed.shadowSpread,
                      computed.shadowColorHex
                    )
                  }
                />
                <StepNumberControl
                  label="Soft Blur"
                  value={computed.shadowBlur}
                  step={1}
                  min={0}
                  max={80}
                  unit="px"
                  onChange={(val) =>
                    updateCustomShadow(
                      computed.shadowOffsetX,
                      computed.shadowOffsetY,
                      val,
                      computed.shadowSpread,
                      computed.shadowColorHex
                    )
                  }
                />
              </div>
            </div>
          )}
        </div>

        {/* 6. Move, Resize, Duplicate, and Delete */}
        <div>
          <button
            type="button"
            onClick={() => toggleSec('actions')}
            className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#F8FAFC]"
          >
            <div className="flex items-center gap-2">
              {openSections.actions ? (
                <ChevronDown className="w-4 h-4 text-[#64748B]" />
              ) : (
                <ChevronRight className="w-4 h-4 text-[#64748B]" />
              )}
              <Move className="w-4 h-4 text-[#3459DD]" />
              <span className="text-[14px] font-semibold text-[#0F172A]">
                Move, resize, duplicate, and delete
              </span>
            </div>
          </button>

          {openSections.actions && (
            <div className="px-4 pb-4 space-y-2.5">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onElementAction('move-up')}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#334155] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md"
                >
                  <ArrowUp className="w-4 h-4" />
                  <span>Move Earlier</span>
                </button>
                <button
                  type="button"
                  onClick={() => onElementAction('move-down')}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#334155] bg-[#F8FAFC] hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-md"
                >
                  <ArrowDown className="w-4 h-4" />
                  <span>Move Later</span>
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onElementAction('duplicate')}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#3459DD] bg-[#EEF2FF] hover:bg-[#E0E7FF] border border-[#C7D2FE] rounded-md"
                >
                  <Copy className="w-4 h-4" />
                  <span>Duplicate Item</span>
                </button>
                <button
                  type="button"
                  onClick={() => onElementAction('reset-element')}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#475569] bg-white hover:bg-[#F8FAFC] border border-[#CBD5E1] rounded-md"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Reset Item</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => onElementAction('delete')}
                className="w-full flex items-center justify-center gap-1.5 px-3 py-2 text-[13px] font-medium text-[#DC2626] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-md"
              >
                <Trash2 className="w-4 h-4" />
                <span>Delete Item</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
