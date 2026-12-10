import React, { useState } from 'react';
import {
  DEFAULT_SUGGESTION_BAR_CONFIG,
  DEFAULT_TOOLBAR_OUTLINE_CONFIG,
} from '../../data/defaultData';
import {
  DeskBuddyAccessory,
  DeskBuddyId,
  DeskBuddyMood,
  DeskBuddyPlacement,
  DeskBuddyPosition,
  Effect3DType,
  EffectSettings,
  KeyboardTopShape,
  PopupEffectType,
  PressAnimationType,
  PressEffectType,
  SuggestionBarConfig,
  SuggestionBarVisualStyle,
  SuggestionEntranceAnimation,
  SuggestionTapEffect,
  TalGolState,
  ToolbarOutlineConfig,
  ToolbarOutlineStyle,
} from '../../types/keyboard';
import {
  BUDDY_META,
  BuddyActionTrigger,
  DeskBuddyWidget,
} from '../DeskBuddyWidget';
import {
  KeyPressEffectThumbnail,
  TOOLBAR_OUTLINE_PRESETS,
  ToolbarOutlineThumbnail,
  TopShapeThumbnail,
} from '../KeyboardTopOutlineEffect';

interface EffectTabProps {
  state: TalGolState;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

export const EffectTab: React.FC<EffectTabProps> = ({ state, onUpdateState }) => {
  const { effect } = state;
  const sugCfg: SuggestionBarConfig = {
    ...DEFAULT_SUGGESTION_BAR_CONFIG,
    ...(effect.suggestionBarConfig ?? {}),
  };
  const outlineCfg: ToolbarOutlineConfig = {
    ...DEFAULT_TOOLBAR_OUTLINE_CONFIG,
    ...(effect.toolbarOutline ?? {}),
  };
  const topShape: KeyboardTopShape = effect.keyboardTopShape ?? 'rounded';
  const pressEffectsOn = effect.pressEffectEnabled !== false;

  const [previewMood, setPreviewMood] = useState<DeskBuddyMood>('calm');
  const [previewTrigger, setPreviewTrigger] = useState<BuddyActionTrigger>({ type: 'none', id: 0 });

  const updateEffect = (patch: Partial<EffectSettings>) => {
    onUpdateState((prev) => ({
      ...prev,
      effect: { ...prev.effect, ...patch },
    }));
  };

  const updateToolbarOutline = (patch: Partial<ToolbarOutlineConfig>) => {
    onUpdateState((prev) => ({
      ...prev,
      effect: {
        ...prev.effect,
        toolbarOutline: {
          ...DEFAULT_TOOLBAR_OUTLINE_CONFIG,
          ...(prev.effect.toolbarOutline ?? {}),
          ...patch,
        },
      },
    }));
  };

  const updateSuggestionCfg = (patch: Partial<SuggestionBarConfig>) => {
    onUpdateState((prev) => ({
      ...prev,
      effect: {
        ...prev.effect,
        suggestionBarConfig: {
          ...DEFAULT_SUGGESTION_BAR_CONFIG,
          ...(prev.effect.suggestionBarConfig ?? {}),
          ...patch,
        },
      },
    }));
  };

  const triggerPreviewEvent = (
    type: BuddyActionTrigger['type'],
    mood: DeskBuddyMood,
    xPct?: number,
    yPct?: number
  ) => {
    setPreviewMood(mood);
    setPreviewTrigger({ type, id: Date.now(), xPct, yPct });
    window.setTimeout(() => setPreviewMood('calm'), 1800);
  };

  return (
    <div className="space-y-6">
      {/* 0. Suggestion Bar Styles, Micro-Animations & Desk Buddies */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Suggestion Bar &amp; Animated Desk Buddies
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              সাজেশন বারের ভিজ্যুয়াল স্টাইল, অ্যানিমেটেড আইকন এবং কিউট Desk Buddy সঙ্গী নির্বাচন ও এডিট করুন
            </p>
          </div>
          {sugCfg.buddy !== 'none' && (
            <div className="flex items-center gap-2 bg-slate-900/95 text-white px-3 py-1.5 rounded-xl">
              <DeskBuddyWidget
                buddy={sugCfg.buddy}
                accessory={sugCfg.buddyAccessory}
                mood={previewMood}
                moodReactive={sugCfg.buddyMoodReactive}
                tapReactions={sugCfg.buddyTapReactions}
                scale={0.95}
                trigger={previewTrigger}
                compact
              />
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={() => triggerPreviewEvent('typing', 'excited', 18, 36)}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-medium"
                >
                  Left Key
                </button>
                <button
                  type="button"
                  onClick={() => triggerPreviewEvent('typing', 'excited', 82, 36)}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-medium"
                >
                  Right Key
                </button>
                <button
                  type="button"
                  onClick={() => triggerPreviewEvent('space', 'happy', 50, 88)}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-medium"
                >
                  Space Roll
                </button>
                <button
                  type="button"
                  onClick={() => triggerPreviewEvent('word_select', 'happy', 50, 12)}
                  className="px-2 py-0.5 rounded bg-teal-500/80 hover:bg-teal-500 text-[10px] font-medium"
                >
                  Select Spark
                </button>
                <button
                  type="button"
                  onClick={() => triggerPreviewEvent('backspace', 'worried', 92, 65)}
                  className="px-2 py-0.5 rounded bg-rose-500/80 hover:bg-rose-500 text-[10px] font-medium"
                >
                  Backspace
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Visual Graphics Style Switcher */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            1. Suggestion Bar Visual Style (গ্রাফিক্স স্টাইল)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {(
              [
                {
                  id: 'glassmorphism',
                  title: 'Glassmorphism',
                  desc: 'স্বচ্ছ ঝাপসা কাঁচ, উজ্জ্বল বর্ডার ও সফট শ্যাডো',
                  previewStyle:
                    'bg-gradient-to-r from-slate-900/75 via-teal-900/65 to-indigo-900/75 backdrop-blur-md border-white/40 text-white shadow-md',
                },
                {
                  id: 'cyberpunk_neon',
                  title: 'Cyberpunk / Neon',
                  desc: 'ডার্ক ব্যাকগ্রাউন্ড, নিয়নের উজ্জ্বল লেখা ও ইলেকট্রিক গ্লো',
                  previewStyle:
                    'bg-slate-950 border-cyan-400 text-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.45)]',
                },
                {
                  id: 'claymorphism_3d',
                  title: 'Playful 3D / Claymorphism',
                  desc: 'নরম ও ফোলা থ্রিডি বাটন, ট্যাপে স্পঞ্জের মতো বাউন্স',
                  previewStyle:
                    'bg-indigo-50 border-indigo-200 text-indigo-950 shadow-[0_4px_0_#C7D2FE,inset_0_2px_0_#FFFFFF]',
                },
                {
                  id: 'minimalist_pastel',
                  title: 'Minimalist Pastel',
                  desc: 'চোখের আরামদায়ক হালকা গ্রেডিয়েন্ট ও স্মুথ কর্নার',
                  previewStyle:
                    'bg-gradient-to-r from-rose-100 via-amber-50 to-teal-100 border-rose-200 text-slate-800',
                },
                {
                  id: 'theme_default',
                  title: 'Theme Default',
                  desc: 'অ্যাক্টিভ কিবোর্ড থিমের নিজস্ব কালার অনুসরণ করে',
                  previewStyle: 'bg-slate-800 border-slate-700 text-white',
                },
              ] as Array<{
                id: SuggestionBarVisualStyle;
                title: string;
                desc: string;
                previewStyle: string;
              }>
            ).map((item) => {
              const active = sugCfg.visualStyle === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => updateSuggestionCfg({ visualStyle: item.id })}
                  className={`text-left p-3 rounded-xl border transition-all space-y-2 ${
                    active
                      ? 'border-teal-600 ring-2 ring-teal-500/20 bg-teal-50/40'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div
                    className={`h-8 rounded-lg border px-2.5 flex items-center gap-2 text-[11px] font-semibold ${item.previewStyle}`}
                  >
                    <span className="px-2 py-0.5 rounded bg-white/20">বাংলা</span>
                    <span className="opacity-85">TalGol</span>
                    <span className="opacity-70">Hello</span>
                  </div>
                  <div>
                    <div className="text-xs font-bold text-slate-900">{item.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Animations & Colorful Icons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              Word Entrance Animation
            </span>
            <select
              value={sugCfg.entranceAnimation}
              onChange={(e) =>
                updateSuggestionCfg({
                  entranceAnimation: e.target.value as SuggestionEntranceAnimation,
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
            >
              <option value="pop">Pop-Up Scale</option>
              <option value="slide">Smooth Slide</option>
              <option value="bounce">Spring Bounce</option>
              <option value="none">None</option>
            </select>
          </label>

          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              Hover &amp; Tap Effect
            </span>
            <select
              value={sugCfg.tapEffect}
              onChange={(e) =>
                updateSuggestionCfg({ tapEffect: e.target.value as SuggestionTapEffect })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
            >
              <option value="squish_bounce">Squish &amp; Bounce</option>
              <option value="ripple">Water Ripple</option>
              <option value="none">None</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() =>
              updateSuggestionCfg({ ambientGlowOnPrimary: !sugCfg.ambientGlowOnPrimary })
            }
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between self-end ${
              sugCfg.ambientGlowOnPrimary
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <span>Primary Shimmer Glow</span>
            <span>{sugCfg.ambientGlowOnPrimary ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => updateSuggestionCfg({ colorfulIcons: !sugCfg.colorfulIcons })}
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between self-end ${
              sugCfg.colorfulIcons
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <span>Colorful Vector Icons</span>
            <span>{sugCfg.colorfulIcons ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Desk Buddies Selector */}
        <div className="space-y-3 pt-3 border-t border-slate-100">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              2. Desk Buddies Selector (অ্যানিমেটেড সঙ্গী)
            </h3>
            {sugCfg.buddy !== 'none' && (
              <button
                type="button"
                onClick={() => updateSuggestionCfg({ buddy: 'none' })}
                className="text-[11px] font-semibold text-rose-600 hover:text-rose-700"
              >
                Buddy বন্ধ করুন
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
            <button
              type="button"
              onClick={() => updateSuggestionCfg({ buddy: 'none' })}
              className={`p-3 rounded-xl border text-left transition-all flex items-center gap-2.5 ${
                sugCfg.buddy === 'none'
                  ? 'border-teal-600 bg-teal-50/60'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <span className="w-9 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-400">
                OFF
              </span>
              <div>
                <div className="text-xs font-bold text-slate-900">None (বন্ধ)</div>
                <div className="text-[10px] text-slate-500">সঙ্গী লুকিয়ে রাখুন</div>
              </div>
            </button>

            {(Object.keys(BUDDY_META) as Array<Exclude<DeskBuddyId, 'none'>>).map((bId) => {
              const info = BUDDY_META[bId];
              const active = sugCfg.buddy === bId;
              return (
                <button
                  key={bId}
                  type="button"
                  onClick={() => updateSuggestionCfg({ buddy: bId })}
                  className={`p-3 rounded-xl border text-left transition-all flex items-start gap-2.5 ${
                    active
                      ? 'border-teal-600 ring-2 ring-teal-500/20 bg-teal-50/50'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="w-10 h-9 rounded-lg bg-slate-900/90 flex items-center justify-center shrink-0">
                    <DeskBuddyWidget
                      buddy={bId}
                      accessory={active ? sugCfg.buddyAccessory : 'none'}
                      mood="calm"
                      moodReactive={false}
                      tapReactions={false}
                      scale={0.9}
                      compact
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {info.bnName}
                    </div>
                    <div className="text-[10px] text-slate-500 leading-snug mt-0.5">
                      {info.subtitle}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Desk Buddy Customization: Accessories, Placement, Position, Mood & Scale */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              Accessory Hat (টুপি / মুকুট)
            </span>
            <select
              value={sugCfg.buddyAccessory}
              onChange={(e) =>
                updateSuggestionCfg({ buddyAccessory: e.target.value as DeskBuddyAccessory })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
            >
              <option value="none">None (খালি মাথা)</option>
              <option value="crown">Golden Crown (ক্রাউন)</option>
              <option value="cap">Sporty Cap (ক্যাপ)</option>
              <option value="santa_hat">Santa Hat (সান্তা হ্যাট)</option>
            </select>
          </label>

          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              Buddy Placement (কোথায় থাকবে)
            </span>
            <select
              value={sugCfg.buddyPlacement}
              onChange={(e) =>
                updateSuggestionCfg({ buddyPlacement: e.target.value as DeskBuddyPlacement })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
            >
              <option value="above">Above Suggestion Bar (বারের ওপরে)</option>
              <option value="beside">Inside Suggestion Bar (বারের পাশে)</option>
            </select>
          </label>

          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              Horizontal Position (অবস্থান)
            </span>
            <select
              value={sugCfg.buddyPosition}
              onChange={(e) =>
                updateSuggestionCfg({ buddyPosition: e.target.value as DeskBuddyPosition })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
            >
              <option value="left">Left (বামে)</option>
              <option value="center">Center (মাঝে)</option>
              <option value="right">Right (ডানে)</option>
            </select>
          </label>

          <button
            type="button"
            onClick={() => updateSuggestionCfg({ buddyMoodReactive: !sugCfg.buddyMoodReactive })}
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
              sugCfg.buddyMoodReactive
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <span>Smart Mood System (গতি/ব্যাকস্পেস রিঅ্যাকশন)</span>
            <span>{sugCfg.buddyMoodReactive ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => updateSuggestionCfg({ buddyTapReactions: !sugCfg.buddyTapReactions })}
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
              sugCfg.buddyTapReactions
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <span>Tap Hearts &amp; Speech Bubble</span>
            <span>{sugCfg.buddyTapReactions ? 'ON' : 'OFF'}</span>
          </button>

          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              Buddy Size ({sugCfg.buddySizeScale.toFixed(2)}x)
            </span>
            <input
              type="range"
              min={0.75}
              max={1.35}
              step={0.05}
              value={sugCfg.buddySizeScale}
              onChange={(e) =>
                updateSuggestionCfg({ buddySizeScale: Number(e.target.value) })
              }
              className="w-full accent-teal-600"
            />
          </label>

          <div className="sm:col-span-2 lg:col-span-2 space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <label className="block">
              <span className="text-xs font-medium text-slate-700 block mb-1">
                Desk Buddy Area Height ({sugCfg.buddyHeightPx ?? 38} px)
              </span>
              <input
                type="range"
                min={22}
                max={80}
                step={2}
                value={sugCfg.buddyHeightPx ?? 38}
                onChange={(e) =>
                  updateSuggestionCfg({ buddyHeightPx: Number(e.target.value) })
                }
                className="w-full accent-teal-600"
              />
            </label>

            <label className="block pt-2 border-t border-slate-200/80">
              <div className="flex items-center justify-between gap-2 mb-1">
                <span className="text-xs font-semibold text-slate-800">
                  আউটলাইন কানেক্টর থেকে বাডির উচ্চতা (Buddy Height Above Outline)
                </span>
                <span className="text-xs font-bold font-mono-tabular text-teal-700">
                  {sugCfg.buddyOffsetAboveOutlinePx ?? 4} px
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={42}
                step={1}
                value={sugCfg.buddyOffsetAboveOutlinePx ?? 4}
                onChange={(e) =>
                  updateSuggestionCfg({ buddyOffsetAboveOutlinePx: Number(e.target.value) })
                }
                className="w-full accent-teal-600"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() =>
              updateSuggestionCfg({ buddyDynamicMotion: !(sugCfg.buddyDynamicMotion !== false) })
            }
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
              sugCfg.buddyDynamicMotion !== false
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <span>Dynamic Typing Dance (টাইপ অ্যানিমেশন)</span>
            <span>{sugCfg.buddyDynamicMotion !== false ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* 1. Key Press Animations */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Key Press Animations</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Physical motion curve applied to keys when tapped
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(
            [
              { id: 'bounce', title: 'Crisp Bounce', desc: 'Fast tactile press' },
              { id: 'spring_pop', title: 'Spring Pop', desc: 'Elastic overshoot' },
              { id: 'jelly', title: 'Jelly Squish', desc: 'Soft fluid wobble' },
              { id: 'press_sink', title: 'Mechanical Sink', desc: 'Deep travel click' },
              { id: 'flip_x', title: '3D Flip X', desc: 'Forward tilt snap' },
              { id: 'pulse_zoom', title: 'Pulse Zoom', desc: 'Quick scale flash' },
              { id: 'none', title: 'Static', desc: 'No motion' },
            ] as Array<{ id: PressAnimationType; title: string; desc: string }>
          ).map((item) => {
            const active = (effect.pressAnimation ?? 'bounce') === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => updateEffect({ pressAnimation: item.id })}
                className={`text-left p-3 rounded-xl border transition-all ${
                  active
                    ? 'border-teal-600 bg-teal-50/60'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="text-xs font-bold text-slate-900">{item.title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. কী-প্রেস ইফেক্ট (Visual Key-Press Effects) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                <path d="M12 2l2.1 5.6L19.8 9.7l-5.7 2.1L12 17.5l-2.1-5.7L4.2 9.7l5.7-2.1L12 2zm7 12l1.1 2.9 2.9 1.1-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">কী-প্রেস ইফেক্ট</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                প্রতি ট্যাপে পুরো কিবোর্ড জুড়ে ছড়িয়ে পড়া রঙিন তরঙ্গ, গ্লো, সার্কিট ও অগ্নিশিখা ইফেক্ট
              </p>
            </div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={pressEffectsOn}
            onClick={() => updateEffect({ pressEffectEnabled: !pressEffectsOn })}
            className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full transition-colors ${
              pressEffectsOn ? 'bg-emerald-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-5.5 w-5.5 transform rounded-full bg-white shadow transition-transform ${
                pressEffectsOn ? 'translate-x-6.5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {(
            [
              { id: 'color_wave', title: 'কালার ওয়েভ', desc: 'পুরো কিবোর্ডে রঙিন তরঙ্গ' },
              { id: 'mech_glow', title: 'মেক গ্লো (আউটলাইন)', desc: 'নীল নিয়নের কিনারা আলো' },
              { id: 'circuit_pulse', title: 'সার্কিট পালস', desc: 'সবুজ সার্কিট লাইট ট্রেস' },
              { id: 'particle_burst', title: 'পার্টিকেল বাস্ট', desc: 'ছিটকে যাওয়া রঙিন কণা' },
              { id: 'key_blaze', title: 'অগ্নিশিখা (Key Blaze)', desc: 'ট্যাপে জ্বলন্ত আগুনের শিখা' },
              { id: 'frost_crystal', title: 'বরফ স্ফটিক (Frost)', desc: 'তুষার-নীল ক্রিস্টাল বিচ্ছুরণ' },
              { id: 'aurora_prism', title: 'অরোরা প্রিজম', desc: 'রংধনু প্রিজম আলোর ঢেউ' },
              { id: 'heart_pop', title: 'হৃদয় পপ (Hearts)', desc: 'ভেসে ওঠা কিউট হার্ট ইফেক্ট' },
              { id: 'matrix_flash', title: 'ম্যাট্রিক্স ফ্ল্যাশ', desc: 'ডিজিটাল সাইবার স্ক্যান ঝলক' },
              { id: 'ripple', title: 'ওয়াটার রিপল', desc: 'জলের বৃত্তাকার তরঙ্গ' },
              { id: 'shockwave_ring', title: 'শকওয়েভ রিং', desc: 'হাই-স্পিড গোল পালস' },
              { id: 'confetti_burst', title: 'কালার কনফেত্তি', desc: 'মাল্টি-কালার ঝিলিক' },
              { id: 'spark', title: 'স্পার্ক বাস্ট', desc: 'চারদিকে আলোর কণা' },
              { id: 'laser_cross', title: 'ক্রসহেয়ার ফ্ল্যাশ', desc: 'লেজার ক্রস ঝলকানি' },
              { id: 'glow', title: 'গ্লো ফ্ল্যাশ', desc: 'সম্পূর্ণ কী-ক্যাপ আলো' },
              { id: 'ink', title: 'ইঙ্ক স্প্ল্যাশ', desc: 'হাই-কন্ট্রাস্ট কালি ঢেউ' },
            ] as Array<{ id: PressEffectType; title: string; desc: string }>
          ).map((item) => {
            const active = pressEffectsOn && effect.pressEffect === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  updateEffect({ pressEffect: item.id, pressEffectEnabled: true })
                }
                className={`group text-left rounded-2xl p-2 transition-all ${
                  active
                    ? 'ring-2 ring-emerald-500 bg-emerald-50/40'
                    : 'hover:bg-slate-50 border border-slate-100'
                }`}
              >
                <div className="relative">
                  <KeyPressEffectThumbnail type={item.id} />
                  {active && (
                    <span className="absolute inset-0 flex items-center justify-center bg-slate-900/10 rounded-xl">
                      <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow">
                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                    </span>
                  )}
                </div>
                <div className="mt-2 px-0.5 text-center">
                  <div
                    className={`text-xs font-bold leading-snug ${
                      active ? 'text-emerald-700' : 'text-slate-800'
                    }`}
                  >
                    {item.title}
                  </div>
                  <div className="text-[10px] text-slate-500 truncate mt-0.5">
                    {item.desc}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2B. কিবোর্ডের উপরের অংশের ধরন (Keyboard Top Area Shape) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
              <path d="M14 6l-3.75 5 2.85 3.8-1.6 1.2C9.81 13.75 7 10 7 10l-6 8h22L14 6z" />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">কিবোর্ডের উপরের অংশের ধরন</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              কিবোর্ডের উপরের প্রান্ত ও টুলবার কেমন দেখাবে তা প্রিভিউ দেখে সরাসরি বেছে নিন ও ইচ্ছামতো কাস্টমাইজ করুন
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {(
            [
              {
                id: 'default',
                title: 'ডিফল্ট',
                desc: 'সংযুক্ত ক্লাসিক সমতল টুলবার ও প্রান্ত',
              },
              {
                id: 'rounded',
                title: 'রাউন্ডেড',
                desc: 'উপরের দুই কোণা মসৃণ গোলাকার আর্চ',
              },
              {
                id: 'pill_gap',
                title: 'পিল টুলবার ও ফাঁক',
                desc: 'আলাদা ক্যাপসুল টুলবার, উজ্জ্বল রিম ও ফাঁক',
              },
              {
                id: 'notch_island',
                title: 'ডায়নামিক আইল্যান্ড',
                desc: 'মাঝে ভাসমান কম্প্যাক্ট পিল ও আধুনিক কার্ড',
              },
              {
                id: 'floating_bar',
                title: 'ফ্লোটিং গ্লাস ডক',
                desc: 'ফ্রস্টেড গ্লাস ডক ও কী বোর্ডের মধ্যে ফাঁক',
              },
              {
                id: 'split_deck',
                title: 'ডুয়াল স্প্লিট ডেক',
                desc: 'আলাদা বাম বাটন পিল ও ডান টুলবার প্যানেল',
              },
              {
                id: 'curved_wave',
                title: 'তরঙ্গ কার্ভড আর্চ',
                desc: 'মসৃণ বাঁকানো গম্বুজ আকৃতির উপরের বর্ডার',
              },
              {
                id: 'chamfer_cyber',
                title: 'সাইবার কাট কর্নার',
                desc: 'কৌণিক কাটা-কোণা ফিউচারিস্টিক ফ্রেম',
              },
            ] as Array<{ id: KeyboardTopShape; title: string; desc: string }>
          ).map((item) => {
            const active = topShape === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => updateEffect({ keyboardTopShape: item.id })}
                className={`text-left rounded-2xl p-2.5 transition-all ${
                  active
                    ? 'border-2 border-emerald-600 bg-emerald-50/35 shadow-xs'
                    : 'border border-slate-200 bg-slate-50/70 hover:border-slate-300'
                }`}
              >
                <div className="relative">
                  <TopShapeThumbnail shape={item.id} />
                  {active && (
                    <span className="absolute bottom-1 right-1 w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow">
                      <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </span>
                  )}
                </div>
                <div className="mt-2 text-center">
                  <div
                    className={`text-xs font-bold ${
                      active ? 'text-emerald-700' : 'text-slate-800'
                    }`}
                  >
                    {item.title}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">{item.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Customizer Panel for Pill Toolbar & Top Separated/Detached Modes */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-slate-900">
                পিল ও ফ্লোটিং টুলবার কাস্টমাইজেশন (Gap, Radius &amp; Glow Rim)
              </h3>
              <p className="text-[11px] text-slate-500">
                টুলবার ও কী-গুলোর মাঝের ফাঁক, পাশে ছাড় ও কার্ডের গোলাকারত্ব ইচ্ছামতো সাজান
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateEffect({
                  topShapeGapPx: 8,
                  topShapeSideInsetPx: 8,
                  topShapeRadiusPx: 22,
                  topShapeMatrixRadiusPx: 18,
                  topShapeGlassTint: true,
                  topShapeAccentRim: true,
                })
              }
              className="px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 text-[11px] font-semibold text-slate-600"
            >
              Reset Default
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                <span>টুলবার ও কী ফাঁক</span>
                <span className="font-mono-tabular text-indigo-700">{effect.topShapeGapPx ?? 8}px</span>
              </div>
              <input
                type="range"
                min={2}
                max={20}
                step={1}
                value={effect.topShapeGapPx ?? 8}
                onChange={(e) => updateEffect({ topShapeGapPx: Number(e.target.value) })}
                className="w-full accent-indigo-600"
              />
            </label>

            <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                <span>টুলবার পাশের ইনসেট</span>
                <span className="font-mono-tabular text-indigo-700">{effect.topShapeSideInsetPx ?? 8}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={40}
                step={1}
                value={effect.topShapeSideInsetPx ?? 8}
                onChange={(e) => updateEffect({ topShapeSideInsetPx: Number(e.target.value) })}
                className="w-full accent-indigo-600"
              />
            </label>

            <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                <span>টুলবার কর্নার রেডিয়াস</span>
                <span className="font-mono-tabular text-indigo-700">{effect.topShapeRadiusPx ?? 22}px</span>
              </div>
              <input
                type="range"
                min={6}
                max={30}
                step={1}
                value={effect.topShapeRadiusPx ?? 22}
                onChange={(e) => updateEffect({ topShapeRadiusPx: Number(e.target.value) })}
                className="w-full accent-indigo-600"
              />
            </label>

            <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                <span>কী কার্ড কর্নার রেডিয়াস</span>
                <span className="font-mono-tabular text-indigo-700">{effect.topShapeMatrixRadiusPx ?? 18}px</span>
              </div>
              <input
                type="range"
                min={4}
                max={28}
                step={1}
                value={effect.topShapeMatrixRadiusPx ?? 18}
                onChange={(e) => updateEffect({ topShapeMatrixRadiusPx: Number(e.target.value) })}
                className="w-full accent-indigo-600"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => updateEffect({ topShapeAccentRim: !(effect.topShapeAccentRim !== false) })}
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
                effect.topShapeAccentRim !== false
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <span>Accent Luminous Border Rim (উজ্জ্বল রিম বর্ডার)</span>
              <span>{effect.topShapeAccentRim !== false ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={() => updateEffect({ topShapeGlassTint: !(effect.topShapeGlassTint !== false) })}
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
                effect.topShapeGlassTint !== false
                  ? 'border-indigo-600 bg-indigo-50 text-indigo-900'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <span>Floating Frosted Card Depth (গ্লাস ছায়া ও হাইলাইট)</span>
              <span>{effect.topShapeGlassTint !== false ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* 2C. টুলবার আউটলাইন কানেক্টর (Animated Top Border Designer) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                <path d="M11 2l1.8 4.8L17.6 8.6l-4.8 1.8L11 15.2l-1.8-4.8L4.4 8.6l4.8-1.8L11 2zm7.5 11.5l1 2.6 2.6 1-2.6 1-1 2.6-1-2.6-2.6-1 2.6-1 1-2.6z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">টুলবার আউটলাইন কানেক্টর</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {TOOLBAR_OUTLINE_PRESETS.find((p) => p.id === outlineCfg.style)?.subtitle ??
                  'টুলবারের উপরের প্রান্ত জুড়ে প্রবাহিত অ্যানিমেটেড আলো, ঝরনা, লাভা ও ডেস্ক বাডি'}
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={outlineCfg.enabled}
            onClick={() => updateToolbarOutline({ enabled: !outlineCfg.enabled })}
            className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full transition-colors ${
              outlineCfg.enabled ? 'bg-emerald-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-5.5 w-5.5 transform rounded-full bg-white shadow transition-transform ${
                outlineCfg.enabled ? 'translate-x-6.5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {TOOLBAR_OUTLINE_PRESETS.map((preset) => {
            const active = outlineCfg.enabled && outlineCfg.style === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  updateToolbarOutline({
                    enabled: true,
                    style: preset.id,
                    ...(outlineCfg.useCustomColors
                      ? {}
                      : {
                          primaryColor: preset.defaultPrimary,
                          secondaryColor: preset.defaultSecondary,
                        }),
                  });
                  if (preset.id === 'desk_buddy_rim' && sugCfg.buddy === 'none') {
                    updateSuggestionCfg({ buddy: 'pixel_cat', buddyPlacement: 'above' });
                  }
                }}
                className={`text-left rounded-2xl p-2 transition-all ${
                  active
                    ? 'ring-2 ring-emerald-500 bg-emerald-50/40'
                    : 'hover:bg-slate-50 border border-slate-100'
                }`}
              >
                <div className="relative">
                  <ToolbarOutlineThumbnail
                    styleId={preset.id}
                    dotColor={preset.dotColor}
                  />
                  {active && (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/20 rounded-xl">
                      <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow">
                        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="3">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                      </span>
                    </span>
                  )}
                </div>
                <div className="mt-2 text-center">
                  <div
                    className={`text-xs font-bold ${
                      active ? 'text-emerald-700' : 'text-slate-800'
                    }`}
                  >
                    {preset.title}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Animated Top Border Fine-Tuning & Custom Color Controls */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
              টপ বর্ডার কাস্টমাইজেশন (গতি, পুরুত্ব, গ্লো ও কালার)
            </span>
            {outlineCfg.useCustomColors && (
              <button
                type="button"
                onClick={() => {
                  const preset =
                    TOOLBAR_OUTLINE_PRESETS.find((p) => p.id === outlineCfg.style) ??
                    TOOLBAR_OUTLINE_PRESETS[0];
                  updateToolbarOutline({
                    useCustomColors: false,
                    primaryColor: preset.defaultPrimary,
                    secondaryColor: preset.defaultSecondary,
                  });
                }}
                className="text-[11px] font-semibold text-teal-700 hover:text-teal-800"
              >
                প্রিসেট কালারে ফিরিয়ে নিন
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <label>
              <span className="text-xs font-medium text-slate-700 block mb-1">
                অ্যানিমেশন স্পিড ({outlineCfg.speed.toFixed(1)}x)
              </span>
              <input
                type="range"
                min={0.5}
                max={2.5}
                step={0.1}
                value={outlineCfg.speed}
                onChange={(e) =>
                  updateToolbarOutline({ speed: Number(e.target.value) })
                }
                className="w-full accent-violet-600"
              />
            </label>

            <label>
              <span className="text-xs font-medium text-slate-700 block mb-1">
                বর্ডার পুরুত্ব ({outlineCfg.thicknessPx} px)
              </span>
              <input
                type="range"
                min={2}
                max={8}
                step={1}
                value={outlineCfg.thicknessPx}
                onChange={(e) =>
                  updateToolbarOutline({ thicknessPx: Number(e.target.value) })
                }
                className="w-full accent-violet-600"
              />
            </label>

            <label>
              <span className="text-xs font-medium text-slate-700 block mb-1">
                গ্লো ও শিমার ({outlineCfg.glowIntensity}%)
              </span>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={outlineCfg.glowIntensity}
                onChange={(e) =>
                  updateToolbarOutline({ glowIntensity: Number(e.target.value) })
                }
                className="w-full accent-violet-600"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <button
              type="button"
              onClick={() =>
                updateToolbarOutline({
                  useCustomColors: !outlineCfg.useCustomColors,
                })
              }
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
                outlineCfg.useCustomColors
                  ? 'border-violet-600 bg-violet-50 text-violet-900'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <span>কাস্টম কালার ব্যবহার করুন</span>
              <span>{outlineCfg.useCustomColors ? 'ON' : 'OFF'}</span>
            </button>

            <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
              <span className="text-xs font-medium text-slate-700 flex-1">
                প্রাইমারি কালার
              </span>
              <input
                type="color"
                value={outlineCfg.primaryColor}
                onChange={(e) =>
                  updateToolbarOutline({
                    useCustomColors: true,
                    primaryColor: e.target.value,
                  })
                }
                className="w-9 h-7 rounded-lg border border-slate-200 cursor-pointer"
              />
            </label>

            <label className="flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5">
              <span className="text-xs font-medium text-slate-700 flex-1">
                সেকেন্ডারি কালার
              </span>
              <input
                type="color"
                value={outlineCfg.secondaryColor}
                onChange={(e) =>
                  updateToolbarOutline({
                    useCustomColors: true,
                    secondaryColor: e.target.value,
                  })
                }
                className="w-9 h-7 rounded-lg border border-slate-200 cursor-pointer"
              />
            </label>
          </div>
        </div>
      </div>

      {/* 3. 3D Keyboard & Keycap Effects */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-slate-900">3D Keycap &amp; Perspective Effects</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Add hardware keycap depth, perspective tilt, isometric blocks, or floating elevation
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {(
            [
              { id: 'none', title: 'Flat 2D', desc: 'Clean planar keys' },
              { id: 'tactile_keycap', title: '3D Tactile Keycap', desc: 'Physical raised bottom lip' },
              { id: 'tilt_perspective', title: '3D Perspective Tilt', desc: 'Tilted keyboard plane' },
              { id: 'floating_elevate', title: '3D Floating Lift', desc: 'Keys rise & cast deep shadow' },
              { id: 'isometric_block', title: 'Isometric 3D Block', desc: 'Sculpted side-wall extrusion' },
              { id: 'flip_card', title: '3D Card Flip', desc: 'Rotational depth snap' },
            ] as Array<{ id: Effect3DType; title: string; desc: string }>
          ).map((item) => {
            const active = (effect.effect3d ?? 'tactile_keycap') === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => updateEffect({ effect3d: item.id })}
                className={`text-left p-3.5 rounded-xl border transition-all ${
                  active
                    ? 'border-teal-600 bg-teal-50/60'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="text-xs font-bold text-slate-900">{item.title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              3D Keycap Depth ({effect.depth3dPx ?? 4} px)
            </span>
            <input
              type="range"
              min={1}
              max={12}
              value={effect.depth3dPx ?? 4}
              onChange={(e) => updateEffect({ depth3dPx: Number(e.target.value) })}
              className="w-full accent-teal-600"
            />
          </label>
          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              3D Perspective Distance ({effect.perspective3dPx ?? 750} px)
            </span>
            <input
              type="range"
              min={350}
              max={1400}
              step={50}
              value={effect.perspective3dPx ?? 750}
              onChange={(e) => updateEffect({ perspective3dPx: Number(e.target.value) })}
              className="w-full accent-teal-600"
            />
          </label>
        </div>
      </div>

      {/* 4. Key Popup Style, Touch Trail & Voice Wave */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <h2 className="text-base font-bold text-slate-900">
          Popup Styles, Touch Trail &amp; Voice Animation
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">Popup Style</span>
            <select
              value={effect.popupEffect}
              onChange={(e) => updateEffect({ popupEffect: e.target.value as PopupEffectType })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              <option value="bubble">Floating Bubble</option>
              <option value="slide_up">Slide Up Badge</option>
              <option value="teardrop_3d">3D Teardrop Cap</option>
              <option value="glass_pill">Frosted Glass Card</option>
              <option value="neon_card">Glowing Rim Card</option>
              <option value="none">Disabled</option>
            </select>
          </label>
          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">Popup Color</span>
            <input
              type="color"
              value={effect.popupColor}
              onChange={(e) => updateEffect({ popupColor: e.target.value })}
              className="w-full h-10 rounded-xl border border-slate-200 cursor-pointer"
            />
          </label>
          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              Popup Scale ({effect.popupScale.toFixed(2)}x)
            </span>
            <input
              type="range"
              min={1}
              max={1.6}
              step={0.05}
              value={effect.popupScale}
              onChange={(e) => updateEffect({ popupScale: Number(e.target.value) })}
              className="w-full accent-teal-600 mt-2"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 items-center">
          <button
            type="button"
            onClick={() => updateEffect({ swipeTrailEnabled: !effect.swipeTrailEnabled })}
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
              effect.swipeTrailEnabled
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <span>Touch Trail</span>
            <span>{effect.swipeTrailEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <label>
            <span className="text-[11px] text-slate-600 block mb-1">Trail Style</span>
            <select
              value={effect.swipeTrailStyle ?? 'glow_line'}
              onChange={(e) =>
                updateEffect({
                  swipeTrailStyle: e.target.value as EffectSettings['swipeTrailStyle'],
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            >
              <option value="glow_line">Glow Line</option>
              <option value="spark_dots">Spark Dots</option>
              <option value="ribbon">Smooth Ribbon</option>
            </select>
          </label>

          <label>
            <span className="text-[11px] text-slate-600 block mb-1">Trail Color</span>
            <input
              type="color"
              value={effect.swipeTrailColor}
              onChange={(e) => updateEffect({ swipeTrailColor: e.target.value })}
              className="w-full h-9 rounded-xl border border-slate-200 cursor-pointer"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              Effect Duration ({effect.animationDurationMs} ms)
            </span>
            <input
              type="range"
              min={80}
              max={420}
              step={10}
              value={effect.animationDurationMs}
              onChange={(e) => updateEffect({ animationDurationMs: Number(e.target.value) })}
              className="w-full accent-teal-600"
            />
          </label>

          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              Suggestion Bar Voice Wave Style
            </span>
            <select
              value={effect.voiceWaveStyle}
              onChange={(e) =>
                updateEffect({ voiceWaveStyle: e.target.value as EffectSettings['voiceWaveStyle'] })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              <option value="bars">Equalizer Bars</option>
              <option value="pulse">Pulse Glow</option>
              <option value="ribbon">Wave Ribbon</option>
            </select>
          </label>
        </div>
      </div>
    </div>
  );
};
