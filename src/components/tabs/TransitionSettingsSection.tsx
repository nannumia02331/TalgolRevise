import React from 'react';
import { Play, Sparkles, Volume2 } from 'lucide-react';
import {
  KeyboardShowTransitionType,
  LayoutChangeTransitionType,
  TalGolState,
  TransitionSoundType,
} from '../../types/keyboard';
import { playTransitionSound } from '../../utils/soundEngine';

interface TransitionSettingsSectionProps {
  state: TalGolState;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

const KEYBOARD_SHOW_OPTIONS: Array<{
  id: KeyboardShowTransitionType;
  label: string;
  desc: string;
}> = [
  { id: 'spring_rise', label: 'Spring Rise', desc: 'মসৃণ স্প্রিং-সহ নিচ থেকে ওঠা' },
  { id: 'slide_up', label: 'Slide Up', desc: 'নিচ থেকে সোজা স্লাইড' },
  { id: 'fade', label: 'Soft Fade', desc: 'ধীরে ধীরে দৃশ্যমান হওয়া' },
  { id: 'scale_pop', label: 'Scale Pop', desc: 'হালকা জুম পপ-ইন' },
  { id: 'flip_up', label: '3D Flip Up', desc: 'থ্রিডি কার্ডের মতো ফ্লিপ' },
  { id: 'glide_blur', label: 'Glide Blur', desc: 'ব্লার থেকে স্বচ্ছ গ্লাইড' },
  { id: 'none', label: 'None', desc: 'ট্রানজিশন বন্ধ' },
];

const LAYOUT_CHANGE_OPTIONS: Array<{
  id: LayoutChangeTransitionType;
  label: string;
  desc: string;
}> = [
  { id: 'soft_fade', label: 'Soft Fade', desc: 'নরম ও মসৃণ ক্রস-ফেড' },
  { id: 'smooth_slide', label: 'Smooth Slide', desc: 'পেলবভাবে পাশ থেকে স্লাইড' },
  { id: 'gentle_zoom', label: 'Gentle Zoom', desc: 'হালকা জুম ও স্বচ্ছ রূপান্তর' },
  { id: 'silk_flip', label: 'Silk Flip', desc: 'সিল্কি ৩ডি ফ্লিপ পরিবর্তন' },
  { id: 'cascade_wave', label: 'Cascade Wave', desc: 'সারি-ভিত্তিক নরম ওয়েভ' },
  { id: 'none', label: 'None', desc: 'তাৎক্ষণিক পরিবর্তন' },
];

const TRANSITION_SOUND_OPTIONS: Array<{ id: TransitionSoundType; label: string }> = [
  { id: 'none', label: 'Silent (কোনো শব্দ নয়)' },
  { id: 'soft_whoosh', label: 'Soft Whoosh (মৃদু বাতাসের শব্দ)' },
  { id: 'crystal_chime', label: 'Crystal Chime (মিষ্টি ঘণ্টি)' },
  { id: 'bubble_pop', label: 'Bubble Pop (নরম বাবল পপ)' },
  { id: 'silk_swipe', label: 'Silk Swipe (সিল্ক সোয়াইপ)' },
  { id: 'zen_bell', label: 'Zen Bell (শান্ত জেন ধ্বনি)' },
  { id: 'flutter', label: 'Flutter (হালকা পাখা সুর)' },
];

export const TransitionSettingsSection: React.FC<TransitionSettingsSectionProps> = ({
  state,
  onUpdateState,
}) => {
  const { settings, sound } = state;
  const showTransition = settings.keyboardShowTransition ?? 'spring_rise';
  const layoutTransition = settings.layoutChangeTransition ?? 'soft_fade';
  const durationMs = settings.transitionDurationMs ?? 260;
  const transitionSound = settings.transitionSound ?? 'soft_whoosh';

  const updateSettings = (patch: Partial<typeof settings>) => {
    onUpdateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const triggerShowPreview = (overrideType?: KeyboardShowTransitionType) => {
    if (overrideType) {
      updateSettings({ keyboardShowTransition: overrideType });
    }
    window.dispatchEvent(new CustomEvent('talgol:preview-show-transition'));
  };

  const triggerLayoutPreview = (overrideType?: LayoutChangeTransitionType) => {
    if (overrideType) {
      updateSettings({ layoutChangeTransition: overrideType });
    }
    window.dispatchEvent(new CustomEvent('talgol:preview-layout-transition'));
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Keyboard Transitions &amp; Transition Sound
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              কিবোর্ড ওপেন হওয়া ও লেআউট পরিবর্তনের সময় নরম ট্রানজিশন, সময়কাল ও শব্দ বেছে নিন
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => triggerShowPreview()}
            className="px-3 py-1.5 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
          >
            <Play className="w-3 h-3" />
            Preview Show
          </button>
          <button
            type="button"
            onClick={() => triggerLayoutPreview()}
            className="px-3 py-1.5 rounded-xl bg-teal-600 text-white text-xs font-semibold hover:bg-teal-500 flex items-center gap-1.5 transition-colors"
          >
            <Play className="w-3 h-3" />
            Preview Layout
          </button>
        </div>
      </div>

      {/* 1. Keyboard Show Transition */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800">
            Keyboard Show Transition (কিবোর্ড প্রদর্শনের ট্রানজিশন)
          </span>
          <span className="text-[11px] font-mono-tabular text-slate-500">{showTransition}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {KEYBOARD_SHOW_OPTIONS.map((opt) => {
            const active = showTransition === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => triggerShowPreview(opt.id)}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  active
                    ? 'border-teal-600 bg-teal-50/70 ring-1 ring-teal-500'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <div className="text-xs font-bold text-slate-900">{opt.label}</div>
                <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">{opt.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Soft Layout Change Transition */}
      <div className="space-y-2.5 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800">
            Layout Change Transition (লেআউট পরিবর্তনের নরম ট্রানজিশন)
          </span>
          <span className="text-[11px] font-mono-tabular text-slate-500">{layoutTransition}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {LAYOUT_CHANGE_OPTIONS.map((opt) => {
            const active = layoutTransition === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => triggerLayoutPreview(opt.id)}
                className={`p-2.5 rounded-xl border text-left transition-all ${
                  active
                    ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-500'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <div className="text-xs font-bold text-slate-900">{opt.label}</div>
                <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">{opt.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Transition Time Slider & Transition Sound */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-100">
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800">Transition Time (সময়কাল)</span>
            <span className="text-xs font-mono-tabular font-bold text-teal-700">{durationMs} ms</span>
          </div>
          <div className="flex items-center gap-2.5">
            <input
              type="range"
              min={80}
              max={600}
              step={20}
              value={durationMs}
              onChange={(e) => updateSettings({ transitionDurationMs: Number(e.target.value) })}
              className="flex-1 accent-teal-600"
            />
            <input
              type="number"
              min={80}
              max={600}
              step={20}
              value={durationMs}
              onChange={(e) => {
                const v = Number(e.target.value);
                if (!Number.isNaN(v)) {
                  updateSettings({ transitionDurationMs: Math.max(80, Math.min(600, v)) });
                }
              }}
              className="w-16 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-mono-tabular text-center"
            />
          </div>
          <div className="flex items-center gap-1.5">
            {[
              { label: 'Fast (160ms)', ms: 160 },
              { label: 'Smooth (260ms)', ms: 260 },
              { label: 'Silky (380ms)', ms: 380 },
            ].map((p) => (
              <button
                key={p.ms}
                type="button"
                onClick={() => updateSettings({ transitionDurationMs: p.ms })}
                className={`px-2 py-1 rounded-lg text-[10px] font-semibold transition-colors ${
                  durationMs === p.ms
                    ? 'bg-slate-900 text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Volume2 className="w-3.5 h-3.5 text-teal-600" />
              Transition Sound (ট্রানজিশন সাউন্ড)
            </span>
            <button
              type="button"
              onClick={() => playTransitionSound(transitionSound, sound, 'layout')}
              className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700"
            >
              Test Sound
            </button>
          </div>
          <select
            value={transitionSound}
            onChange={(e) => {
              const next = e.target.value as TransitionSoundType;
              updateSettings({ transitionSound: next });
              playTransitionSound(next, sound, 'layout');
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-teal-600"
          >
            {TRANSITION_SOUND_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
          <p className="text-[10px] text-slate-500">
            Sound ট্যাবের ভলিউম ও মিউট সেটিংস অনুযায়ী ট্রানজিশন সাউন্ড বাজবে
          </p>
        </div>
      </div>
    </div>
  );
};
