import React from 'react';
import {
  DEFAULT_SUGGESTION_BAR_CONFIG,
  DEFAULT_TOOLBAR_OUTLINE_CONFIG,
} from '../../data/defaultData';
import {
  Effect3DType,
  EffectSettings,
  KeyboardTopShape,
  PressAnimationType,
  PressEffectType,
  SuggestionBarConfig,
  TalGolState,
  ToolbarOutlineConfig,
} from '../../types/keyboard';
import {
  KeyPressEffectThumbnail,
  TOOLBAR_OUTLINE_PRESETS,
  ToolbarOutlineThumbnail,
  TopShapeThumbnail,
} from '../KeyboardTopOutlineEffect';
import { SuggestionBarThemeSection } from './SuggestionBarThemeSection';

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
  const activeTheme =
    state.themes.find((t) => t.id === state.activeThemeId) ?? state.themes[0];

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

  return (
    <div className="space-y-6">
      {/* 0. Suggestion Bar Style, Extra Customizer & 30 Suggestion Bar Themes */}
      <SuggestionBarThemeSection
        state={state}
        activeTheme={activeTheme}
        sugCfg={sugCfg}
        onUpdateSuggestionCfg={updateSuggestionCfg}
      />



      {/* 1. Key Press Animations */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Key Press Animations</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Physical motion curve applied to keys when tapped
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
          {(
            [
              { id: 'bounce', title: 'Crisp Bounce', desc: 'Fast tactile press' },
              { id: 'spring_pop', title: 'Spring Pop', desc: 'Elastic overshoot' },
              { id: 'jelly', title: 'Jelly Squish', desc: 'Soft fluid wobble' },
              { id: 'press_sink', title: 'Mechanical Sink', desc: 'Deep travel click' },
              { id: 'flip_x', title: '3D Flip X', desc: 'Forward tilt snap' },
              { id: 'pulse_zoom', title: 'Pulse Zoom', desc: 'Quick scale flash' },
              { id: 'wobble', title: 'Wobble Jiggle', desc: 'Playful side wobble' },
              { id: 'tilt_snap', title: '3D Tilt Snap', desc: 'Dynamic angle snap' },
              { id: 'float_lift', title: 'Float Lift', desc: 'Smooth upward rise' },
              { id: 'ripple_press', title: 'Ripple Press', desc: 'Water-soft press wave' },
              { id: 'elastic_snap', title: 'Elastic Snap', desc: 'Snappy rubber recoil' },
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

      {/* 2. কী-প্রেস ইফেক্ট (30 Visual Key-Press Effects + Role & Customization) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                <path d="M12 2l2.1 5.6L19.8 9.7l-5.7 2.1L12 17.5l-2.1-5.7L4.2 9.7l5.7-2.1L12 2zm7 12l1.1 2.9 2.9 1.1-2.9 1.1L19 22l-1.1-2.9L15 18l2.9-1.1L19 14z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">কী-প্রেস ইফেক্ট (৩০টি স্টাইল)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                প্রতি ট্যাপে রঙিন তরঙ্গ, গ্লো, বাবল, ক্রিস্টাল ও ইমোজি বাস্ট ইফেক্ট এবং আলাদা কী-রোলের জন্য কাস্টম ইফেক্ট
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

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {(
            [
              { id: 'glass_press', title: 'গ্লাস প্রেস (Glass Press)', desc: 'স্বচ্ছ কাঁচের আলোর ঝলক' },
              { id: 'jelly_bounce', title: 'জেলি বাউন্স (Jelly Bounce)', desc: 'নরম জেলির মতো বাউন্স ওয়েভ' },
              { id: 'rubber_pop', title: 'রাবার পপ (Rubber Pop)', desc: 'ইলাস্টিক রাবারের দ্রুত ঝাঁকুনি' },
              { id: 'chrome_flash', title: 'ক্রোম ফ্ল্যাশ (Chrome Flash)', desc: 'ধাতব মিরর আলোর ফ্ল্যাশ' },
              { id: 'rainbow_ripple', title: 'রেইনবো রিপল (Rainbow Ripple)', desc: 'সাতরঙা বৃত্তাকার তরঙ্গ' },
              { id: 'neon_glow', title: 'নিয়ন গ্লো (Neon Glow)', desc: 'উজ্জ্বল নিয়ন বর্ডার গ্লো' },
              { id: 'magic_sparkle', title: 'ম্যাজিক স্পার্কেল (Magic Sparkle)', desc: 'ঝিকিমিকি জাদুর তারকা কণা' },
              { id: 'liquid_splash', title: 'লিকুইড স্প্ল্যাশ (Liquid Splash)', desc: 'তরল রঙের স্প্ল্যাশ ছড়ানো' },
              { id: 'cartoon_pop', title: 'কার্টুন পপ (Cartoon Pop)', desc: 'কমিক-স্টাইল রঙিন পপ' },
              { id: 'confetti_burst', title: 'কনফেত্তি বাস্ট (Confetti Burst)', desc: 'মাল্টি-কালার উৎসবের কণা' },
              { id: 'fire_touch', title: 'ফায়ার টাচ (Fire Touch)', desc: 'ট্যাপে জ্বলন্ত আগুনের স্ফুলিঙ্গ' },
              { id: 'ice_touch', title: 'আইস টাচ (Ice Touch)', desc: 'হিমশীতল তুষার-নীল ক্রিস্টাল' },
              { id: 'heart_pop', title: 'হার্ট পপ (Heart Pop)', desc: 'ভেসে ওঠা মিষ্টি হার্ট কণা' },
              { id: 'bubble_pop_fx', title: 'বাবল পপ (Bubble Pop)', desc: 'হালকা স্বচ্ছ বুদবুদ বিস্ফোরণ' },
              { id: 'electric_shock', title: 'ইলেকট্রিক শক (Electric Shock)', desc: 'বিদ্যুতের ঝলকানি ও আর্ক' },
              { id: 'wave_press', title: 'ওয়েভ প্রেস (Wave Press)', desc: 'পুরো কিবোর্ডে নীল জলের ঢেউ' },
              { id: 'pixel_burst', title: 'পিক্সেল বাস্ট (Pixel Burst)', desc: 'ডিজিটাল পিক্সেল ব্লক স্পার্ক' },
              { id: 'star_explosion', title: 'স্টার এক্সপ্লোশন (Star Explosion)', desc: 'চারদিকে সোনালি তারকা রশ্মি' },
              { id: 'flower_bloom', title: 'ফ্লাওয়ার ব্লুম (Flower Bloom)', desc: 'ট্যাপে ফুটে ওঠা ফুলের পাপড়ি' },
              { id: 'smoke_puff', title: 'স্মোক পাফ (Smoke Puff)', desc: 'মসৃণ ধোঁয়ার হালকা মেঘ' },
              { id: 'flip_3d_fx', title: '৩ডি ফ্লিপ (3D Flip)', desc: 'ত্রিমাত্রিক ঘূর্ণায়মান গ্লো' },
              { id: 'spring_bounce', title: 'স্প্রিং বাউন্স (Spring Bounce)', desc: 'স্প্রিং রিং ইলাস্টিক পালস' },
              { id: 'magnetic_pull', title: 'ম্যাগনেটিক পুল (Magnetic Pull)', desc: 'চৌম্বকীয় আলোর আকর্ষণ বলয়' },
              { id: 'laser_flash', title: 'লেজার ফ্ল্যাশ (Laser Flash)', desc: 'ক্রস লেজার রশ্মির ঝলক' },
              { id: 'golden_shine', title: 'গোল্ডেন শাইন (Golden Shine)', desc: 'সোনালি ধাতব শিমার আলো' },
              { id: 'crystal_shatter', title: 'ক্রিস্টাল শ্যাটার (Crystal Shatter)', desc: 'হীরক কণার প্রিজম ঝিলিক' },
              { id: 'liquid_gel', title: 'লিকুইড জেল (Liquid Gel)', desc: 'মসৃণ জেল গ্লসি ফ্ল্যাশ' },
              { id: 'shockwave_ring', title: 'শকওয়েভ রিং (Shockwave Ring)', desc: 'হাই-স্পিড এনার্জি রিং' },
              { id: 'rainbow_trail', title: 'রেইনবো ট্রেইল (Rainbow Trail)', desc: 'রংধনু গ্লো ওয়েভ ট্রেইল' },
              { id: 'emoji_burst', title: 'ইমোজি বাস্ট (Emoji Burst)', desc: 'ট্যাপে উড়ে যাওয়া কিউট ইমোজি' },
            ] as Array<{ id: PressEffectType; title: string; desc: string }>
          ).map((item) => {
            const active = pressEffectsOn && effect.pressEffect === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  updateEffect({
                    pressEffect: item.id,
                    letterPressEffect: item.id,
                    spacePressEffect: item.id,
                    enterPressEffect: item.id,
                    backspacePressEffect: item.id,
                    pressEffectEnabled: true,
                  })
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

        {/* Effect Customization Controls & Per-Key-Role Overrides */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-slate-900">
                ইফেক্ট কাস্টমাইজেশন (Speed, Duration, Size, Glow, Particles, Sound &amp; Color)
              </h3>
              <p className="text-[11px] text-slate-500">
                ইফেক্টের গতি, স্থায়িত্ব, আকার, গ্লো, কণার সংখ্যা এবং লেটার/স্পেস/এন্টার/ব্যাকস্পেস কী-এর আলাদা ইফেক্ট সেট করুন
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                updateEffect({
                  letterPressEffect: effect.pressEffect,
                  spacePressEffect: effect.pressEffect,
                  enterPressEffect: effect.pressEffect,
                  backspacePressEffect: effect.pressEffect,
                })
              }
              className="px-2.5 py-1 rounded-lg bg-sky-50 hover:bg-sky-100 border border-sky-200 text-[11px] font-semibold text-sky-800"
            >
              সক্রিয় ইফেক্ট সব রোলে প্রয়োগ করুন
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                <span>Effect Speed</span>
                <span className="font-mono-tabular text-sky-700">{(effect.effectSpeed ?? 1).toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.4}
                max={2.5}
                step={0.1}
                value={effect.effectSpeed ?? 1}
                onChange={(e) => updateEffect({ effectSpeed: Number(e.target.value) })}
                className="w-full accent-sky-600"
              />
            </label>

            <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                <span>Duration</span>
                <span className="font-mono-tabular text-sky-700">{effect.animationDurationMs ?? 190} ms</span>
              </div>
              <input
                type="range"
                min={80}
                max={500}
                step={10}
                value={effect.animationDurationMs ?? 190}
                onChange={(e) => updateEffect({ animationDurationMs: Number(e.target.value) })}
                className="w-full accent-sky-600"
              />
            </label>

            <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                <span>Effect Size</span>
                <span className="font-mono-tabular text-sky-700">{(effect.effectSize ?? 1).toFixed(2)}x</span>
              </div>
              <input
                type="range"
                min={0.6}
                max={1.8}
                step={0.05}
                value={effect.effectSize ?? 1}
                onChange={(e) => updateEffect({ effectSize: Number(e.target.value) })}
                className="w-full accent-sky-600"
              />
            </label>

            <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                <span>Glow Intensity</span>
                <span className="font-mono-tabular text-sky-700">{effect.effectGlowIntensity ?? 75}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={effect.effectGlowIntensity ?? 75}
                onChange={(e) => updateEffect({ effectGlowIntensity: Number(e.target.value) })}
                className="w-full accent-sky-600"
              />
            </label>

            <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                <span>Particle Amount</span>
                <span className="font-mono-tabular text-sky-700">{effect.effectParticleAmount ?? 8}</span>
              </div>
              <input
                type="range"
                min={1}
                max={16}
                step={1}
                value={effect.effectParticleAmount ?? 8}
                onChange={(e) => updateEffect({ effectParticleAmount: Number(e.target.value) })}
                className="w-full accent-sky-600"
              />
            </label>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 flex flex-col justify-between gap-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => updateEffect({ effectSoundEnabled: !effect.effectSoundEnabled })}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                    effect.effectSoundEnabled
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Effect Sound: {effect.effectSoundEnabled ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  onClick={() => updateEffect({ effectUseCustomColor: !effect.effectUseCustomColor })}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold ${
                    effect.effectUseCustomColor
                      ? 'border-sky-600 bg-sky-50 text-sky-800'
                      : 'border-slate-200 bg-white text-slate-700'
                  }`}
                >
                  Custom Color: {effect.effectUseCustomColor ? 'ON' : 'OFF'}
                </button>
              </div>
              <label className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-slate-700">Effect Color</span>
                <input
                  type="color"
                  value={effect.effectCustomColor ?? '#38BDF8'}
                  onChange={(e) =>
                    updateEffect({
                      effectUseCustomColor: true,
                      effectCustomColor: e.target.value,
                    })
                  }
                  className="w-10 h-6 rounded border border-slate-200 cursor-pointer"
                />
              </label>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {(
              [
                { key: 'letterPressEffect', label: 'Letter Key Effect' },
                { key: 'spacePressEffect', label: 'Space Key Effect' },
                { key: 'enterPressEffect', label: 'Enter Key Effect' },
                { key: 'backspacePressEffect', label: 'Backspace Key Effect' },
              ] as const
            ).map((roleField) => {
              const roleVal = effect[roleField.key] ?? effect.pressEffect;
              return (
                <label key={roleField.key}>
                  <span className="text-[11px] font-semibold text-slate-700 block mb-1">
                    {roleField.label}
                  </span>
                  <select
                    value={roleVal}
                    onChange={(e) =>
                      updateEffect({
                        [roleField.key]: e.target.value as PressEffectType,
                        pressEffectEnabled: true,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-800"
                  >
                    <option value="none">None (বন্ধ)</option>
                    <option value="glass_press">Glass Press</option>
                    <option value="jelly_bounce">Jelly Bounce</option>
                    <option value="rubber_pop">Rubber Pop</option>
                    <option value="chrome_flash">Chrome Flash</option>
                    <option value="rainbow_ripple">Rainbow Ripple</option>
                    <option value="neon_glow">Neon Glow</option>
                    <option value="magic_sparkle">Magic Sparkle</option>
                    <option value="liquid_splash">Liquid Splash</option>
                    <option value="cartoon_pop">Cartoon Pop</option>
                    <option value="confetti_burst">Confetti Burst</option>
                    <option value="fire_touch">Fire Touch</option>
                    <option value="ice_touch">Ice Touch</option>
                    <option value="heart_pop">Heart Pop</option>
                    <option value="bubble_pop_fx">Bubble Pop</option>
                    <option value="electric_shock">Electric Shock</option>
                    <option value="wave_press">Wave Press</option>
                    <option value="pixel_burst">Pixel Burst</option>
                    <option value="star_explosion">Star Explosion</option>
                    <option value="flower_bloom">Flower Bloom</option>
                    <option value="smoke_puff">Smoke Puff</option>
                    <option value="flip_3d_fx">3D Flip</option>
                    <option value="spring_bounce">Spring Bounce</option>
                    <option value="magnetic_pull">Magnetic Pull</option>
                    <option value="laser_flash">Laser Flash</option>
                    <option value="golden_shine">Golden Shine</option>
                    <option value="crystal_shatter">Crystal Shatter</option>
                    <option value="liquid_gel">Liquid Gel</option>
                    <option value="shockwave_ring">Shockwave Ring</option>
                    <option value="rainbow_trail">Rainbow Trail</option>
                    <option value="emoji_burst">Emoji Burst</option>
                  </select>
                </label>
              );
            })}
          </div>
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
                  'টুলবারের উপরের প্রান্ত জুড়ে প্রবাহিত অ্যানিমেটেড আলো, ঝরনা ও লাভা'}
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

    </div>
  );
};
