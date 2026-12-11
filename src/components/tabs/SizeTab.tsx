import React, { useState } from 'react';
import { KeyboardKey, KeyboardLayout, TalGolState } from '../../types/keyboard';
import { PaddingSettingsSection } from './PaddingSettingsSection';

interface SizeTabProps {
  state: TalGolState;
  activePreviewLayoutId: string;
  selectedKeyId: string | null;
  onSelectKeyId: (id: string) => void;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

interface SliderWithInputProps {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (val: number) => void;
}

const SliderWithInput: React.FC<SliderWithInputProps> = ({
  label,
  unit,
  value,
  min,
  max,
  step = 1,
  onChange,
}) => (
  <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2">
    <div className="flex items-center justify-between text-xs">
      <span className="font-semibold text-slate-700">{label}</span>
      <span className="font-mono-tabular font-bold text-teal-700">
        {value} {unit}
      </span>
    </div>
    <div className="flex items-center gap-3">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="flex-1 accent-teal-600"
      />
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-mono-tabular text-right"
      />
    </div>
  </div>
);

export const SizeTab: React.FC<SizeTabProps> = ({
  state,
  activePreviewLayoutId,
  selectedKeyId,
  onSelectKeyId,
  onUpdateState,
}) => {
  const layout: KeyboardLayout =
    state.layouts.find((l) => l.id === activePreviewLayoutId) || state.layouts[0];

  const [localKeyId, setLocalKeyId] = useState<string | null>(
    selectedKeyId || layout.rows[0]?.keys[0]?.id || null
  );

  const activeKeyId = selectedKeyId || localKeyId;

  const selectedKey: KeyboardKey | undefined = (() => {
    for (const r of layout.rows) {
      const k = r.keys.find((x) => x.id === activeKeyId);
      if (k) return k;
    }
    return layout.rows[0]?.keys[0];
  })();

  const updateSize = (patch: Partial<typeof state.size>) => {
    onUpdateState((prev) => ({
      ...prev,
      size: { ...prev.size, ...patch },
    }));
  };

  const updateFontOnActiveTheme = (fontSize: number) => {
    onUpdateState((prev) => ({
      ...prev,
      size: { ...prev.size, fontSizePx: fontSize },
      themes: prev.themes.map((t) =>
        t.id === prev.activeThemeId
          ? { ...t, keyStyle: { ...t.keyStyle, fontSize } }
          : t
      ),
    }));
  };

  const updateRowHeight = (rowId: string, heightPx: number) => {
    onUpdateState((prev) => ({
      ...prev,
      layouts: prev.layouts.map((l) =>
        l.id === layout.id
          ? {
              ...l,
              rows: l.rows.map((r) => (r.id === rowId ? { ...r, heightPx } : r)),
            }
          : l
      ),
    }));
  };

  const updateAllLayoutRowsHeight = (heightPx: number) => {
    const safeHeight = Math.max(28, Math.min(92, Number(heightPx) || 48));
    onUpdateState((prev) => ({
      ...prev,
      size: { ...prev.size, rowHeightPx: safeHeight },
      layouts: prev.layouts.map((l) =>
        l.id === layout.id
          ? {
              ...l,
              rows: l.rows.map((r) => ({
                ...r,
                heightPx: safeHeight,
                keys: r.keys.map((k) =>
                  k.heightPx !== undefined ? { ...k, heightPx: undefined } : k
                ),
              })),
            }
          : l
      ),
    }));
  };

  const updateAllLayoutRowsHorizontalGap = (gapPx: number) => {
    const safeGap = Math.max(0, Math.min(16, Number.isFinite(gapPx) ? gapPx : 4));
    onUpdateState((prev) => ({
      ...prev,
      size: { ...prev.size, horizontalGapPx: safeGap },
      layouts: prev.layouts.map((l) =>
        l.id === layout.id
          ? {
              ...l,
              rows: l.rows.map((r) => ({
                ...r,
                horizontalGap: safeGap,
              })),
            }
          : l
      ),
      themes: prev.themes.map((t) =>
        t.id === prev.activeThemeId && t.keyStyle.horizontalGapOverride !== undefined
          ? {
              ...t,
              keyStyle: { ...t.keyStyle, horizontalGapOverride: undefined },
            }
          : t
      ),
    }));
  };

  const updateAllLayoutRowsVerticalGap = (gapPx: number) => {
    const safeGap = Math.max(0, Math.min(20, Number.isFinite(gapPx) ? gapPx : 6));
    onUpdateState((prev) => ({
      ...prev,
      size: { ...prev.size, verticalGapPx: safeGap },
      layouts: prev.layouts.map((l) =>
        l.id === layout.id
          ? {
              ...l,
              rows: l.rows.map((r) => ({
                ...r,
                verticalGap: safeGap,
              })),
            }
          : l
      ),
      themes: prev.themes.map((t) =>
        t.id === prev.activeThemeId && t.keyStyle.verticalGapOverride !== undefined
          ? {
              ...t,
              keyStyle: { ...t.keyStyle, verticalGapOverride: undefined },
            }
          : t
      ),
    }));
  };

  const updateKeyDimensions = (keyId: string, patch: Partial<KeyboardKey>) => {
    onUpdateState((prev) => ({
      ...prev,
      layouts: prev.layouts.map((l) =>
        l.id === layout.id
          ? {
              ...l,
              rows: l.rows.map((r) => ({
                ...r,
                keys: r.keys.map((k) => (k.id === keyId ? { ...k, ...patch } : k)),
              })),
            }
          : l
      ),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Core Dimension Sliders with Direct Numeric Input */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Keyboard Dimensions &amp; Timing</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Adjust with sliders or enter exact pixel / millisecond values directly
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <SliderWithInput
            label={`Keyboard Row Height (${layout.name})`}
            unit="px"
            value={state.size.rowHeightPx}
            min={32}
            max={84}
            onChange={updateAllLayoutRowsHeight}
          />
          <SliderWithInput
            label="Font Size"
            unit="px"
            value={state.size.fontSizePx}
            min={11}
            max={26}
            onChange={updateFontOnActiveTheme}
          />
          <SliderWithInput
            label={`Horizontal Gap (${layout.name})`}
            unit="px"
            value={state.size.horizontalGapPx}
            min={0}
            max={16}
            onChange={updateAllLayoutRowsHorizontalGap}
          />
          <SliderWithInput
            label={`Vertical Gap (${layout.name})`}
            unit="px"
            value={state.size.verticalGapPx}
            min={0}
            max={20}
            onChange={updateAllLayoutRowsVerticalGap}
          />
          <SliderWithInput
            label="Suggestion Bar Height"
            unit="px"
            value={state.size.suggestionBarHeightPx}
            min={26}
            max={76}
            onChange={(v) =>
              updateSize({
                suggestionBarHeightPx: Math.max(26, Math.min(76, Number.isFinite(v) ? v : 44)),
              })
            }
          />
          <SliderWithInput
            label="Double / Triple Tap Timeframe"
            unit="ms"
            value={state.size.doubleTripleTapWindowMs}
            min={150}
            max={800}
            step={10}
            onChange={(v) => updateSize({ doubleTripleTapWindowMs: v })}
          />
          <SliderWithInput
            label="Long Press Timeframe"
            unit="ms"
            value={state.ruleSettings.longPressDelayMs}
            min={180}
            max={1200}
            step={10}
            onChange={(v) =>
              onUpdateState((prev) => ({
                ...prev,
                ruleSettings: {
                  ...prev.ruleSettings,
                  longPressDelayMs: Math.max(180, Math.min(1200, Number.isFinite(v) ? v : 460)),
                },
              }))
            }
          />
        </div>
      </div>

      {/* Keyboard Bottom, Left, Right Margin & Top Row / Suggestion Bar Gap */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Keyboard Margins</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <SliderWithInput
            label="Top Row & Suggestion Bar Gap"
            unit="px"
            value={state.size.topRowSuggestionGapPx ?? 0}
            min={0}
            max={36}
            onChange={(v) =>
              updateSize({
                topRowSuggestionGapPx: Math.max(0, Math.min(36, Number.isFinite(v) ? v : 0)),
              })
            }
          />
          <SliderWithInput
            label="Bottom Margin"
            unit="px"
            value={state.size.marginBottomPx}
            min={0}
            max={48}
            onChange={(v) => updateSize({ marginBottomPx: v })}
          />
          <SliderWithInput
            label="Left Margin"
            unit="px"
            value={state.size.marginLeftPx}
            min={0}
            max={36}
            onChange={(v) => updateSize({ marginLeftPx: v })}
          />
          <SliderWithInput
            label="Right Margin"
            unit="px"
            value={state.size.marginRightPx}
            min={0}
            max={36}
            onChange={(v) => updateSize({ marginRightPx: v })}
          />
        </div>
      </div>

      {/* Individual Per-Row Height Controls */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Per-Row Height ({layout.name})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Set custom height independently for every row in this layout
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {layout.rows.map((row, idx) => (
            <SliderWithInput
              key={row.id}
              label={`Row ${idx + 1} Height`}
              unit="px"
              value={row.heightPx ?? state.size.rowHeightPx}
              min={28}
              max={92}
              onChange={(v) => updateRowHeight(row.id, v)}
            />
          ))}
        </div>
      </div>

      {/* Tap Any Key to Resize Its Individual Width & Height */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Tap Any Key to Customize Its Width &amp; Height
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select a key below (or tap it on the live keyboard) to widen or narrow it individually
          </p>
        </div>

        <div className="bg-slate-900 rounded-2xl p-3 space-y-1.5">
          {layout.rows.map((row) => (
            <div key={row.id} className="flex gap-1">
              {row.keys.map((k) => {
                const active = selectedKey?.id === k.id;
                return (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => {
                      setLocalKeyId(k.id);
                      onSelectKeyId(k.id);
                    }}
                    style={{
                      flex: k.widthPx ? `0 0 ${k.widthPx}px` : `${k.width ?? 1} 1 0%`,
                    }}
                    className={`h-9 rounded-lg text-xs font-semibold transition-all truncate px-1 ${
                      active
                        ? 'bg-teal-600 text-white ring-2 ring-teal-300'
                        : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
                    }`}
                  >
                    {k.label || k.singlePress}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {selectedKey && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            <SliderWithInput
              label={`"${selectedKey.label}" Width Weight`}
              unit="x"
              value={selectedKey.width ?? 1}
              min={0.4}
              max={5}
              step={0.1}
              onChange={(v) => updateKeyDimensions(selectedKey.id, { width: v, widthPx: undefined })}
            />
            <SliderWithInput
              label={`"${selectedKey.label}" Exact Pixel Width (0 = auto)`}
              unit="px"
              value={selectedKey.widthPx ?? 0}
              min={0}
              max={240}
              onChange={(v) =>
                updateKeyDimensions(selectedKey.id, { widthPx: v > 0 ? v : undefined })
              }
            />
            <SliderWithInput
              label={`"${selectedKey.label}" Key Left Gap`}
              unit="px"
              value={selectedKey.marginLeft ?? 0}
              min={0}
              max={32}
              onChange={(v) =>
                updateKeyDimensions(selectedKey.id, {
                  marginLeft: Math.max(0, Math.min(32, Number.isFinite(v) ? v : 0)),
                })
              }
            />
            <SliderWithInput
              label={`"${selectedKey.label}" Key Right Gap`}
              unit="px"
              value={selectedKey.marginRight ?? 0}
              min={0}
              max={32}
              onChange={(v) =>
                updateKeyDimensions(selectedKey.id, {
                  marginRight: Math.max(0, Math.min(32, Number.isFinite(v) ? v : 0)),
                })
              }
            />
            <SliderWithInput
              label={`"${selectedKey.label}" Font Size`}
              unit="px"
              value={selectedKey.fontSizePx ?? state.size.fontSizePx}
              min={9}
              max={36}
              onChange={(v) =>
                updateKeyDimensions(selectedKey.id, {
                  fontSizePx: Math.max(9, Math.min(36, Number.isFinite(v) ? v : state.size.fontSizePx)),
                })
              }
            />
            <SliderWithInput
              label={`"${selectedKey.label}" Font Weight`}
              unit=""
              value={selectedKey.fontWeight ?? 500}
              min={300}
              max={900}
              step={100}
              onChange={(v) =>
                updateKeyDimensions(selectedKey.id, {
                  fontWeight: Math.max(300, Math.min(900, Number.isFinite(v) ? v : 500)),
                })
              }
            />
          </div>
        )}
      </div>

      {/* Moved from Settings Tab: Keyboard Border & Key Gap + Keyboard Padding Controls */}
      <PaddingSettingsSection state={state} onUpdateState={onUpdateState} />
    </div>
  );
};
