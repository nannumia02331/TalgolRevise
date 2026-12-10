import React from 'react';
import { Maximize2, RotateCcw } from 'lucide-react';
import { TalGolState } from '../../types/keyboard';

interface PaddingSettingsSectionProps {
  state: TalGolState;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

export const PaddingSettingsSection: React.FC<PaddingSettingsSectionProps> = ({
  state,
  onUpdateState,
}) => {
  const { size } = state;
  const paddingTop = size.paddingTopPx ?? 4;
  const paddingBottom = size.marginBottomPx ?? 0;
  const paddingLeft = size.marginLeftPx ?? 0;
  const paddingRight = size.marginRightPx ?? 0;

  const updatePadding = (
    patch: Partial<{
      paddingTopPx: number;
      marginBottomPx: number;
      marginLeftPx: number;
      marginRightPx: number;
    }>
  ) => {
    onUpdateState((prev) => ({
      ...prev,
      size: {
        ...prev.size,
        ...patch,
      },
    }));
  };

  const clampPad = (v: number) => Math.max(0, Math.min(36, Math.round(v)));

  const applyUniform = (val: number) => {
    const c = clampPad(val);
    updatePadding({
      paddingTopPx: c,
      marginBottomPx: c,
      marginLeftPx: c,
      marginRightPx: c,
    });
  };

  const sides: Array<{
    key: 'paddingTopPx' | 'marginBottomPx' | 'marginLeftPx' | 'marginRightPx';
    label: string;
    bnLabel: string;
    value: number;
  }> = [
    { key: 'paddingTopPx', label: 'Top Padding', bnLabel: 'উপরের প্যাডিং', value: paddingTop },
    { key: 'marginBottomPx', label: 'Bottom Padding', bnLabel: 'নিচের প্যাডিং', value: paddingBottom },
    { key: 'marginLeftPx', label: 'Left Padding', bnLabel: 'বামের প্যাডিং', value: paddingLeft },
    { key: 'marginRightPx', label: 'Right Padding', bnLabel: 'ডানের প্যাডিং', value: paddingRight },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
            <Maximize2 className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Keyboard Padding Controls (কিবোর্ড প্যাডিং)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              কিবোর্ডের চারপাশের (উপর, নিচ, বাম, ডান) ফাঁকা জায়গা ও প্যাডিং রিয়েল-টাইমে নিয়ন্ত্রণ করুন
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            updatePadding({
              paddingTopPx: 4,
              marginBottomPx: 0,
              marginLeftPx: 0,
              marginRightPx: 0,
            })
          }
          className="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Padding
        </button>
      </div>

      {/* Quick Uniform Presets */}
      <div className="flex flex-wrap items-center gap-2 pt-1">
        <span className="text-[11px] font-semibold text-slate-500 mr-1">Quick All-Sides:</span>
        {[0, 4, 8, 12, 18].map((px) => {
          const matched =
            paddingTop === px &&
            paddingBottom === px &&
            paddingLeft === px &&
            paddingRight === px;
          return (
            <button
              key={px}
              type="button"
              onClick={() => applyUniform(px)}
              className={`px-2.5 py-1 rounded-lg text-xs font-mono-tabular font-semibold transition-colors ${
                matched
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {px}px
            </button>
          );
        })}
      </div>

      {/* 4-Side Sliders + Direct Numeric Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
        {sides.map((side) => (
          <div
            key={side.key}
            className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="text-xs font-bold text-slate-900">{side.label}</div>
                <div className="text-[10px] text-slate-500">{side.bnLabel}</div>
              </div>
              <div className="flex items-center gap-1">
                <input
                  type="number"
                  min={0}
                  max={36}
                  value={side.value}
                  onChange={(e) => {
                    const parsed = parseInt(e.target.value, 10);
                    if (!Number.isNaN(parsed)) {
                      updatePadding({ [side.key]: clampPad(parsed) });
                    }
                  }}
                  aria-label={side.label}
                  className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-mono-tabular font-bold text-slate-900 text-center focus:outline-none focus:border-indigo-600"
                />
                <span className="text-[11px] font-mono-tabular text-slate-500">px</span>
              </div>
            </div>
            <input
              type="range"
              min={0}
              max={36}
              step={1}
              value={side.value}
              onChange={(e) => updatePadding({ [side.key]: clampPad(Number(e.target.value)) })}
              className="w-full accent-indigo-600 cursor-pointer"
            />
          </div>
        ))}
      </div>
    </div>
  );
};
