import React, { useState } from 'react';
import { DEFAULT_SUGGESTION_BAR_CONFIG } from '../../data/defaultData';
import {
  DeskBuddyAccessory,
  DeskBuddyId,
  DeskBuddyMood,
  DeskBuddyPlacement,
  DeskBuddyPosition,
  Effect3DType,
  EffectSettings,
  PopupEffectType,
  PressAnimationType,
  PressEffectType,
  SuggestionBarConfig,
  SuggestionBarVisualStyle,
  SuggestionEntranceAnimation,
  SuggestionTapEffect,
  TalGolState,
} from '../../types/keyboard';
import {
  BUDDY_META,
  BuddyActionTrigger,
  DeskBuddyWidget,
} from '../DeskBuddyWidget';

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

  const [previewMood, setPreviewMood] = useState<DeskBuddyMood>('calm');
  const [previewTrigger, setPreviewTrigger] = useState<BuddyActionTrigger>({ type: 'none', id: 0 });

  const updateEffect = (patch: Partial<EffectSettings>) => {
    onUpdateState((prev) => ({
      ...prev,
      effect: { ...prev.effect, ...patch },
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

  const triggerPreviewEvent = (type: BuddyActionTrigger['type'], mood: DeskBuddyMood) => {
    setPreviewMood(mood);
    setPreviewTrigger({ type, id: Date.now() });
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
                  onClick={() => triggerPreviewEvent('typing', 'excited')}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-medium"
                >
                  Fast Type
                </button>
                <button
                  type="button"
                  onClick={() => triggerPreviewEvent('space', 'happy')}
                  className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/20 text-[10px] font-medium"
                >
                  Space Roll
                </button>
                <button
                  type="button"
                  onClick={() => triggerPreviewEvent('word_select', 'happy')}
                  className="px-2 py-0.5 rounded bg-teal-500/80 hover:bg-teal-500 text-[10px] font-medium"
                >
                  Select Spark
                </button>
                <button
                  type="button"
                  onClick={() => triggerPreviewEvent('backspace', 'worried')}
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

      {/* 2. Touch & Particle Effects */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Touch &amp; Particle Effects</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Visual touch bursts, shockwaves, and sparks radiating on tap
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {(
            [
              { id: 'ripple', title: 'Water Ripple', desc: 'Expanding radial ring' },
              { id: 'glow', title: 'Glow Flash', desc: 'Full keycap luminescence' },
              { id: 'shockwave_ring', title: 'Shockwave Ring', desc: 'Crisp double pulse halo' },
              { id: 'spark', title: 'Spark Burst', desc: '4-way energy sparks' },
              { id: 'confetti_burst', title: 'Color Particles', desc: 'Multi-hue micro burst' },
              { id: 'ink', title: 'Ink Splash', desc: 'High-contrast ink wave' },
              { id: 'laser_cross', title: 'Crosshair Flash', desc: 'Intersecting light lines' },
              { id: 'bounce', title: 'Tactile Shadow', desc: 'Subtle depth flash' },
              { id: 'none', title: 'None', desc: 'Disabled' },
            ] as Array<{ id: PressEffectType; title: string; desc: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => updateEffect({ pressEffect: item.id })}
              className={`text-left p-3.5 rounded-xl border transition-all ${
                effect.pressEffect === item.id
                  ? 'border-teal-600 bg-teal-50/60'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="text-sm font-bold text-slate-900">{item.title}</div>
              <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
            </button>
          ))}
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
