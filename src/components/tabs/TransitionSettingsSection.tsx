import React, { useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Play, Sparkles, Upload, Volume2 } from 'lucide-react';
import {
  CustomSoundAsset,
  KeyboardShowTransitionType,
  LayoutChangeTransitionType,
  TalGolState,
  TransitionSoundType,
} from '../../types/keyboard';
import { playTransitionSound } from '../../utils/soundEngine';
import { fileToDataUrl } from '../../utils/storage';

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
  { id: 'ppt_curtain', label: 'Curtain (PPT)', desc: 'পর্দা খোলার মতো উন্মোচন' },
  { id: 'ppt_morph', label: 'Morph (PPT)', desc: 'মসৃণ পাওয়ারপয়েন্ট মর্ফ' },
  { id: 'ppt_origami', label: 'Origami (PPT)', desc: 'অরিগ্যামি ভাঁজ খুলে আসা' },
  { id: 'ppt_cube', label: 'Cube Spin (PPT)', desc: '৩ডি কিউব ঘুরে প্রদর্শন' },
  { id: 'ppt_blinds', label: 'Blinds (PPT)', desc: 'ব্লাইন্ড স্ল্যাট খুলে আসা' },
  { id: 'ppt_crush', label: 'Crush (PPT)', desc: 'ক্রাশ ইফেক্টে দৃশ্যমান' },
  { id: 'ppt_zoom_portal', label: 'Zoom Portal (PPT)', desc: 'গভীর থেকে জুম পোর্টাল' },
  { id: 'ppt_ripple', label: 'Ripple Dissolve (PPT)', desc: 'জলের তরঙ্গ ডিজলভ' },
  { id: 'ppt_peel', label: 'Page Peel (PPT)', desc: 'পাতা উল্টানোর মতো খোলা' },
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
  { id: 'ppt_curtain', label: 'Curtain (PPT)', desc: 'পর্দা স্লাইড লেআউট বদল' },
  { id: 'ppt_morph', label: 'Morph (PPT)', desc: 'স্মুথ মর্ফ ট্রানজিশন' },
  { id: 'ppt_origami', label: 'Origami (PPT)', desc: 'কাগজের ভাঁজ রূপান্তর' },
  { id: 'ppt_cube', label: 'Cube Spin (PPT)', desc: '৩ডি কিউব রোটেশন' },
  { id: 'ppt_blinds', label: 'Blinds (PPT)', desc: 'ভেনেশিয়ান ব্লাইন্ডস স্লাইড' },
  { id: 'ppt_crush', label: 'Crush (PPT)', desc: 'ক্রাশ জুম রূপান্তর' },
  { id: 'ppt_zoom_portal', label: 'Zoom Portal (PPT)', desc: 'ডায়নামিক পোর্টাল জুম' },
  { id: 'ppt_ripple', label: 'Ripple Dissolve (PPT)', desc: 'তরঙ্গ ডিজলভ পরিবর্তন' },
  { id: 'ppt_peel', label: 'Page Peel (PPT)', desc: 'পাতা উল্টে নতুন লেআউট' },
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
  { id: 'digital_spark', label: 'Digital Spark (ডিজিটাল স্পার্ক)' },
  { id: 'magic_sparkle', label: 'Magic Sparkle (ম্যাজিক সুর)' },
  { id: 'paper_flip', label: 'Paper Flip (পাতা উল্টানো)' },
  { id: 'neon_zap', label: 'Neon Zap (নিয়ন জ্যাপ)' },
  { id: 'water_ripple', label: 'Water Ripple (জলের তরঙ্গ)' },
  { id: 'cosmic_glide', label: 'Cosmic Glide (মহাকাশ গ্লাইড)' },
  { id: 'wooden_knock', label: 'Wooden Knock (কাঠের নক)' },
  { id: 'custom', label: 'Custom Audio File (নিজের অডিও)' },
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
  const customTransitionSoundId = settings.customTransitionSoundId ?? '';
  const customAudioRef = useRef<HTMLInputElement | null>(null);
  const [isOpen, setIsOpen] = useState(false);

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

  const handleUploadCustomTransitionAudio = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await fileToDataUrl(file);
      const asset: CustomSoundAsset = {
        id: `tr-snd-${Date.now()}`,
        name: file.name,
        mimeType: file.type || 'audio/mpeg',
        dataUrl,
      };
      onUpdateState((prev) => ({
        ...prev,
        customSounds: [asset, ...prev.customSounds],
        settings: {
          ...prev.settings,
          transitionSound: 'custom',
          customTransitionSoundId: asset.id,
        },
      }));
      playTransitionSound('custom', sound, 'layout', [asset], asset.id);
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="bg-violet-50/45 border border-violet-200 rounded-2xl shadow-xs overflow-hidden transition-all">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-violet-50/90 to-white hover:bg-violet-50 transition-colors"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <h2 className="text-sm sm:text-base font-bold text-slate-900">
            Keyboard Transitions &amp; Transition Sound
          </h2>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-violet-200/80 text-violet-800 text-[11px] font-semibold shrink-0">
          <span>{isOpen ? 'Hide' : 'Show'}</span>
          {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </div>
      </button>

      {isOpen && (
        <div className="p-4 sm:p-6 border-t border-violet-100 bg-white/75 space-y-6">
          <div className="flex flex-wrap items-center justify-end gap-2">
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

      {/* 2. Soft & PowerPoint Layout Change Transition */}
      <div className="space-y-2.5 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-800">
            Layout Change Transition (লেআউট পরিবর্তনের ট্রানজিশন)
          </span>
          <span className="text-[11px] font-mono-tabular text-slate-500">{layoutTransition}</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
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
              onClick={() =>
                playTransitionSound(
                  transitionSound,
                  sound,
                  'layout',
                  state.customSounds,
                  customTransitionSoundId
                )
              }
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
              playTransitionSound(next, sound, 'layout', state.customSounds, customTransitionSoundId);
            }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-900 focus:outline-none focus:border-teal-600"
          >
            {TRANSITION_SOUND_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>

          {/* Custom Transition Audio Upload / Selector */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {state.customSounds.length > 0 && (
              <select
                value={customTransitionSoundId}
                onChange={(e) => {
                  const id = e.target.value;
                  updateSettings({ transitionSound: 'custom', customTransitionSoundId: id });
                  playTransitionSound('custom', sound, 'layout', state.customSounds, id);
                }}
                className="flex-1 min-w-[140px] rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-800"
              >
                <option value="">Select Custom Sound...</option>
                {state.customSounds.map((cs) => (
                  <option key={cs.id} value={cs.id}>
                    {cs.name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => customAudioRef.current?.click()}
              className="px-2.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold flex items-center gap-1"
            >
              <Upload className="w-3 h-3" />
              Add Custom Sound
            </button>
            <input
              ref={customAudioRef}
              type="file"
              accept=".mp3,.ogg,.wav,audio/*"
              onChange={handleUploadCustomTransitionAudio}
              className="hidden"
            />
          </div>
        </div>
      </div>
        </div>
      )}
    </div>
  );
};

