import React, { useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Eye,
  FileImage,
  ImageIcon,
  Layers,
  Maximize2,
  Minimize2,
  Move,
  Palette,
  Play,
  RotateCcw,
  Sliders,
  Smile,
  Sparkles,
  Trash2,
  Upload,
  Zap,
} from 'lucide-react';
import {
  DEFAULT_SUGGESTION_BAR_CONFIG,
  DEFAULT_TOOLBAR_OUTLINE_CONFIG,
} from '../../data/defaultData';
import {
  Effect3DType,
  EffectSettings,
  KeyboardTopShape,
  KeyImageScaleType,
  PopupAnimationType,
  PopupMotionPreset,
  PopupPositionType,
  PopupShapeStyle,
  PopupStickerStyle,
  PressAnimationType,
  PressEffectType,
  SuggestionBarConfig,
  TalGolState,
  ToolbarOutlineConfig,
} from '../../types/keyboard';
import {
  getPopupAnimationClass,
  getPopupPresentationConfig,
  POPUP_ANIMATION_OPTIONS,
  POPUP_SHAPE_OPTIONS,
  resolveEffectivePopupShape,
} from '../../utils/keyShapes';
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

type EffectTabSectionId =
  | 'sug_bar'
  | 'press_anim'
  | 'press_fx'
  | 'top_shape'
  | 'toolbar_outline'
  | 'effect_3d'
  | 'popup';

const POPUP_POSITION_OPTIONS: Array<{
  id: PopupPositionType;
  label: string;
  desc: string;
  icon: string;
}> = [
  { id: 'above', label: 'সরাসরি উপরে (Above)', desc: 'কী-এর ঠিক উপরে স্বাভাবিক উচ্চতায়', icon: '⬆️' },
  { id: 'high_float', label: 'উঁচুতে ভাসমান (High Float)', desc: 'কী-এর অনেক উপরে নাটকীয়ভাবে ভেসে উঠবে', icon: '🚀' },
  { id: 'top_left', label: 'বামে হেলে (Top Left)', desc: 'উপরে বাম কোণার দিকে অফসেট পপ-আপ', icon: '↖️' },
  { id: 'top_right', label: 'ডানে হেলে (Top Right)', desc: 'উপরে ডান কোণার দিকে অফসেট পপ-আপ', icon: '↗️' },
  { id: 'center', label: 'সেন্টার ফোকাস (Center)', desc: 'কী-এর ঠিক মাঝখানে বড় হয়ে ভেসে উঠবে', icon: '🎯' },
];

const POPUP_MOTION_PRESETS: Array<{
  id: PopupMotionPreset;
  label: string;
  desc: string;
}> = [
  { id: 'scale_up', label: 'স্কেল আপ (Scale Up)', desc: 'কী থেকে বড় হয়ে জুম ইন' },
  { id: 'bounce_up', label: 'বাউন্স আপ (Bounce Up)', desc: 'লাফিয়ে উপরে ভেসে ওঠা' },
  { id: 'fly_away', label: 'ফ্লাই ড্রিপ (Fly Away)', desc: 'ডানা মেলে ভেসে যাওয়ার ভঙ্গি' },
  { id: 'spin_pop', label: 'স্পিন পপ (Spin Pop)', desc: 'সামান্য ঘূর্ণন সহ থ্রিডি পপ' },
  { id: 'fade_float', label: 'ফেড ফ্লোট (Fade Float)', desc: 'মসৃণভাবে মিলিয়ে যাওয়া আলো' },
];

const POPUP_IMAGE_SCALES: Array<{ id: KeyImageScaleType; label: string }> = [
  { id: 'full_cover', label: 'Full Cover (পুরো জায়গা)' },
  { id: 'center_crop', label: 'Center Crop' },
  { id: 'fit_center', label: 'Fit Center' },
  { id: 'fit_xy', label: 'Stretch (Fit XY)' },
  { id: 'center_inside', label: 'Center Inside' },
];

const STICKER_OPTIONS: Array<{ id: PopupStickerStyle; emoji: string; label: string }> = [
  { id: 'heart', emoji: '💖', label: 'Heart' },
  { id: 'star', emoji: '⭐', label: 'Star' },
  { id: 'flower', emoji: '🌸', label: 'Flower' },
  { id: 'bubble', emoji: '🫧', label: 'Bubble' },
  { id: 'magic', emoji: '✨', label: 'Magic' },
  { id: 'firework', emoji: '🎆', label: 'Firework' },
  { id: 'diamond', emoji: '💎', label: 'Diamond' },
  { id: 'butterfly', emoji: '🦋', label: 'Butterfly' },
  { id: 'music', emoji: '🎵', label: 'Music' },
];

export const EffectTab: React.FC<EffectTabProps> = ({ state, onUpdateState }) => {
  const { effect, settings } = state;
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

  // Independent show/hide state for each section
  const [openSections, setOpenSections] = useState<Record<EffectTabSectionId, boolean>>({
    sug_bar: false,
    press_anim: false,
    press_fx: false,
    top_shape: false,
    toolbar_outline: false,
    effect_3d: false,
    popup: true,
  });
  const [testPopupActive, setTestPopupActive] = useState<boolean>(true);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const toggleSection = (id: EffectTabSectionId) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const updateEffect = (patch: Partial<EffectSettings>) => {
    onUpdateState((prev) => ({
      ...prev,
      effect: { ...prev.effect, ...patch },
    }));
  };

  const updateSettings = (patch: Partial<TalGolState['settings']>) => {
    onUpdateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      if (result) {
        updateEffect({ popupImageUrl: result });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const effectivePopupShape = resolveEffectivePopupShape(
    effect.popupShapeStyle,
    activeTheme.keyShape,
    effect.popupEffect
  );

  const popupPresentation = getPopupPresentationConfig(
    effectivePopupShape,
    effect.popupColor || '#0F172A',
    effect.popupScale || 1.15,
    activeTheme.accentColor || '#38BDF8',
    Boolean(effect.popupImageUrl),
    effect.popupPosition || 'above',
    effect.popupOffsetY ?? 0
  );

  const popupAnimClass = getPopupAnimationClass(effect.popupAnimation);

  return (
    <div className="space-y-4 pb-12">
      {/* 0. Suggestion Bar Style & 36 Themes Accordion */}
      <div className="bg-teal-50/45 border border-teal-200 rounded-2xl shadow-xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('sug_bar')}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-teal-50/90 to-white hover:bg-teal-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  সাজেশন বার স্টাইল, থিম ও লাইভ ওয়ালপেপার
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-teal-100 text-teal-800 text-[10px] font-bold">
                  36+ Themes
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                সাজেশন বারের ব্যাকগ্রাউন্ড, গতি, ফন্ট, বর্ডার ও কাস্টম থিম স্টুডিও
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-teal-200/80 text-teal-800 text-[11px] font-semibold shrink-0">
            <span>{openSections.sug_bar ? 'Hide' : 'Show'}</span>
            {openSections.sug_bar ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {openSections.sug_bar && (
          <div className="p-4 sm:p-6 border-t border-teal-100 bg-white/75">
            <SuggestionBarThemeSection
              state={state}
              activeTheme={activeTheme}
              sugCfg={sugCfg}
              onUpdateSuggestionCfg={updateSuggestionCfg}
            />
          </div>
        )}
      </div>

      {/* 1. Key Press Animations Accordion */}
      <div className="bg-sky-50/45 border border-sky-200 rounded-2xl shadow-xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('press_anim')}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-sky-50/90 to-white hover:bg-sky-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  Key Press Animations (কী-প্রেস মোশন)
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">
                  {effect.pressAnimation ?? 'bounce'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                কী ট্যাপ করার পর বাউন্স, স্প্রিং, জেলি ও ৩ডি টিল্ট মোশন কার্ভ
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-sky-200/80 text-sky-800 text-[11px] font-semibold shrink-0">
            <span>{openSections.press_anim ? 'Hide' : 'Show'}</span>
            {openSections.press_anim ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {openSections.press_anim && (
          <div className="p-4 sm:p-6 border-t border-sky-100 bg-white/75 space-y-4">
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
                        ? 'border-teal-600 bg-teal-50/70 shadow-xs ring-1 ring-teal-500'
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
        )}
      </div>

      {/* 2. কী-প্রেস ইফেক্ট (30 Visual Key-Press Effects) Accordion */}
      <div className="bg-cyan-50/45 border border-cyan-200 rounded-2xl shadow-xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('press_fx')}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-cyan-50/90 to-white hover:bg-cyan-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-cyan-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  কী-প্রেস ইফেক্ট (৩০টি স্টাইল ও পার-কী রোল)
                </h2>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  pressEffectsOn ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-600'
                }`}>
                  {pressEffectsOn ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                ট্যাপে রঙিন তরঙ্গ, গ্লো, বাবল, ক্রিস্টাল, স্পার্ক ও ইমোজি বাস্ট
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-cyan-200/80 text-cyan-800 text-[11px] font-semibold shrink-0">
            <span>{openSections.press_fx ? 'Hide' : 'Show'}</span>
            {openSections.press_fx ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {openSections.press_fx && (
          <div className="p-4 sm:p-6 border-t border-cyan-100 bg-white/75 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-800">
                মাস্টার ইফেক্ট অন / অফ সুইচ
              </span>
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

            {/* 30 Visual Thumbnails */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {(
                [
                  { id: 'glass_press', title: 'গ্লাস প্রেস', desc: 'স্বচ্ছ কাঁচের আলোর ঝলক' },
                  { id: 'jelly_bounce', title: 'জেলি বাউন্স', desc: 'নরম জেলির মতো বাউন্স ওয়েভ' },
                  { id: 'rubber_pop', title: 'রাবার পপ', desc: 'ইলাস্টিক রাবারের দ্রুত ঝাঁকুনি' },
                  { id: 'chrome_flash', title: 'ক্রোম ফ্ল্যাশ', desc: 'ধাতব মিরর আলোর ফ্ল্যাশ' },
                  { id: 'rainbow_ripple', title: 'রেইনবো রিপল', desc: 'সাতরঙা বৃত্তাকার তরঙ্গ' },
                  { id: 'neon_glow', title: 'নিয়ন গ্লো', desc: 'উজ্জ্বল নিয়ন বর্ডার গ্লো' },
                  { id: 'magic_sparkle', title: 'ম্যাজিক স্পার্কেল', desc: 'ঝিকিমিকি জাদুর তারকা কণা' },
                  { id: 'liquid_splash', title: 'লিকুইড স্প্ল্যাশ', desc: 'তরল রঙের স্প্ল্যাশ ছড়ানো' },
                  { id: 'cartoon_pop', title: 'কার্টুন পপ', desc: 'কমিক-স্টাইল রঙিন পপ' },
                  { id: 'confetti_burst', title: 'কনফেত্তি বাস্ট', desc: 'মাল্টি-কালার উৎসবের কণা' },
                  { id: 'fire_touch', title: 'ফায়ার টাচ', desc: 'ট্যাপে জ্বলন্ত আগুনের স্ফুলিঙ্গ' },
                  { id: 'ice_touch', title: 'আইস টাচ', desc: 'হিমশীতল তুষার-নীল ক্রিস্টাল' },
                  { id: 'heart_pop', title: 'হার্ট পপ', desc: 'ভেসে ওঠা মিষ্টি হার্ট কণা' },
                  { id: 'bubble_pop_fx', title: 'বাবল পপ', desc: 'হালকা স্বচ্ছ বুদবুদ বিস্ফোরণ' },
                  { id: 'electric_shock', title: 'ইলেকট্রিক শক', desc: 'বিদ্যুতের ঝলকানি ও আর্ক' },
                  { id: 'wave_press', title: 'ওয়েভ প্রেস', desc: 'পুরো কিবোর্ডে নীল জলের ঢেউ' },
                  { id: 'pixel_burst', title: 'পিক্সেল বাস্ট', desc: 'ডিজিটাল পিক্সেল ব্লক স্পার্ক' },
                  { id: 'star_explosion', title: 'স্টার এক্সপ্লোশন', desc: 'চারদিকে সোনালি তারকা রশ্মি' },
                  { id: 'flower_bloom', title: 'ফ্লাওয়ার ব্লুম', desc: 'ট্যাপে ফুটে ওঠা ফুলের পাপড়ি' },
                  { id: 'smoke_puff', title: 'স্মোক পাফ', desc: 'মসৃণ ধোঁয়ার হালকা মেঘ' },
                  { id: 'flip_3d_fx', title: '৩ডি ফ্লিপ', desc: 'ত্রিমাত্রিক ঘূর্ণায়মান গ্লো' },
                  { id: 'spring_bounce', title: 'স্প্রিং বাউন্স', desc: 'স্প্রিং রিং ইলাস্টিক পালস' },
                  { id: 'magnetic_pull', title: 'ম্যাগনেটিক পুল', desc: 'চৌম্বকীয় আলোর আকর্ষণ বলয়' },
                  { id: 'laser_flash', title: 'লেজার ফ্ল্যাশ', desc: 'ক্রস লেজার রশ্মির ঝলক' },
                  { id: 'golden_shine', title: 'গোল্ডেন শাইন', desc: 'সোনালি ধাতব শিমার আলো' },
                  { id: 'crystal_shatter', title: 'ক্রিস্টাল শ্যাটার', desc: 'হীরক কণার প্রিজম ঝিলিক' },
                  { id: 'liquid_gel', title: 'লিকুইড জেল', desc: 'মসৃণ জেল গ্লসি ফ্ল্যাশ' },
                  { id: 'shockwave_ring', title: 'শকওয়েভ রিং', desc: 'হাই-স্পিড এনার্জি রিং' },
                  { id: 'rainbow_trail', title: 'রেইনবো ট্রেইল', desc: 'রংধনু গ্লো ওয়েভ ট্রেইল' },
                  { id: 'emoji_burst', title: 'ইমোজি বাস্ট', desc: 'ট্যাপে উড়ে যাওয়া কিউট ইমোজি' },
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
                        ? 'ring-2 ring-emerald-500 bg-emerald-50/40 shadow-xs'
                        : 'hover:bg-slate-50 border border-slate-100'
                    }`}
                  >
                    <div className="relative">
                      <KeyPressEffectThumbnail type={item.id} />
                      {active && (
                        <span className="absolute inset-0 flex items-center justify-center bg-slate-900/10 rounded-xl">
                          <span className="w-7 h-7 rounded-full bg-emerald-600 text-white flex items-center justify-center shadow">
                            ✓
                          </span>
                        </span>
                      )}
                    </div>
                    <div className="mt-2 text-center">
                      <div className={`text-xs font-bold truncate ${active ? 'text-emerald-700' : 'text-slate-800'}`}>
                        {item.title}
                      </div>
                      <div className="text-[10px] text-slate-500 truncate mt-0.5">{item.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Customizer Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
              <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
                  <span>Speed</span>
                  <span className="font-mono-tabular text-sky-700">{(effect.effectSpeed ?? 1).toFixed(1)}x</span>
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

              <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
                  <span>Size</span>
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

              <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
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

              <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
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
            </div>
          </div>
        )}
      </div>

      {/* 3. কিবোর্ডের উপরের অংশের ধরন (Keyboard Top Shape) Accordion */}
      <div className="bg-indigo-50/45 border border-indigo-200 rounded-2xl shadow-xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('top_shape')}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-indigo-50/90 to-white hover:bg-indigo-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  কিবোর্ডের উপরের অংশের ধরন (Top Shape Studio)
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-800 text-[10px] font-bold">
                  {topShape}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                ক্লাসিক, স্মুথ, পিল টুলবার ও নতুন ৭টি স্বতন্ত্র টপ ফ্রেম ডিজাইন
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-indigo-200/80 text-indigo-800 text-[11px] font-semibold shrink-0">
            <span>{openSections.top_shape ? 'Hide' : 'Show'}</span>
            {openSections.top_shape ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {openSections.top_shape && (
          <div className="p-4 sm:p-6 border-t border-indigo-100 bg-white/75 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {(
                [
                  { id: 'default', title: 'ডিফল্ট সমতল', desc: 'সংযুক্ত ক্লাসিক সমতল টুলবার', badge: 'Classic' },
                  { id: 'rounded', title: 'স্মুথ আর্চ রাউন্ডেড', desc: 'উপরের দুই কোণা মসৃণ গোলাকার', badge: 'Smooth' },
                  { id: 'pill_gap', title: 'পিল টুলবার ও ফাঁক', desc: 'আলাদা ভাসমান পিল ও কী-কার্ড', badge: 'Pill Gap' },
                  { id: 'crown_arch', title: 'ক্রাউন ডোম আর্চ', desc: 'মাঝখানে উঁচু রাজকীয় গম্বুজ আর্চ', badge: 'Crown' },
                  { id: 'twin_pods', title: 'টুইন পড ক্যাপসুল', desc: 'বাম ও ডানে দুটি আলাদা ক্যাপসুল পড', badge: 'Twin Pods' },
                  { id: 'bevel_hex', title: 'ডায়মন্ড বেভেল কাট', desc: '৪৫° কৌণিক কাটা জ্যামিতিক প্রান্ত', badge: 'Bevel' },
                  { id: 'floating_ribbon', title: 'ফ্লোটিং রিবন স্ট্রিপ', desc: 'সরু ও মার্জিত ভাসমান রিবন টুলবার', badge: 'Ribbon' },
                  { id: 'stepped_terrace', title: 'স্টেপড টেরেস ডেক', desc: 'দুই ধাপের সিঁড়ির মতো টপ প্ল্যাটফর্ম', badge: 'Terrace' },
                  { id: 'concave_dip', title: 'কনকেভ ওয়েভ ডিপ', desc: 'মাঝখানে মসৃণ U-আকৃতির ভেতরের বাঁক', badge: 'Concave' },
                  { id: 'bracket_wing', title: 'উইং ব্র্যাকেট ফ্রেম', desc: 'দুই পাশে ডানার মতো প্রসারিত প্রান্ত', badge: 'Winged' },
                ] as Array<{ id: KeyboardTopShape; title: string; desc: string; badge: string }>
              ).map((item) => {
                const active = topShape === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => updateEffect({ keyboardTopShape: item.id })}
                    className={`text-left rounded-2xl p-2.5 transition-all relative flex flex-col justify-between ${
                      active
                        ? 'border-2 border-indigo-600 bg-indigo-50/40 shadow-sm ring-1 ring-indigo-400'
                        : 'border border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="px-1.5 py-0.5 rounded-md bg-slate-900 text-white text-[9px] font-bold">
                          {item.badge}
                        </span>
                        {active && (
                          <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px] font-bold">
                            ✓
                          </span>
                        )}
                      </div>
                      <div className="relative overflow-hidden rounded-xl bg-slate-100/60 p-1">
                        <TopShapeThumbnail shape={item.id} />
                      </div>
                    </div>
                    <div className="mt-2 text-center">
                      <div className={`text-xs font-bold ${active ? 'text-indigo-700' : 'text-slate-800'}`}>
                        {item.title}
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">{item.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Gap and Radius Sliders */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
              <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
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

              <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
                  <span>পাশের ইনসেট</span>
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

              <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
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

              <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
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
          </div>
        )}
      </div>

      {/* 4. টুলবার আউটলাইন কানেক্টর Accordion */}
      <div className="bg-violet-50/45 border border-violet-200 rounded-2xl shadow-xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('toolbar_outline')}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-violet-50/90 to-white hover:bg-violet-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  টুলবার আউটলাইন কানেক্টর (প্রবাহিত অ্যানিমেটেড রিম)
                </h2>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                  outlineCfg.enabled ? 'bg-violet-100 text-violet-800' : 'bg-slate-200 text-slate-600'
                }`}>
                  {outlineCfg.enabled ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                অরোরা সিল্ক, লাভা, তরল ঝরনা, ইলেকট্রিক লাইটনিং ও মিউজিক স্পেকট্রাম
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-violet-200/80 text-violet-800 text-[11px] font-semibold shrink-0">
            <span>{openSections.toolbar_outline ? 'Hide' : 'Show'}</span>
            {openSections.toolbar_outline ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {openSections.toolbar_outline && (
          <div className="p-4 sm:p-6 border-t border-violet-100 bg-white/75 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-slate-800">
                টুলবার আউটলাইন অন / অফ
              </span>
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
                            ✓
                          </span>
                        </span>
                      )}
                    </div>
                    <div className="mt-2 text-center">
                      <div className={`text-xs font-bold ${active ? 'text-emerald-700' : 'text-slate-800'}`}>
                        {preset.title}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* 5. 3D Keycap & Perspective Effects Accordion */}
      <div className="bg-amber-50/45 border border-amber-200 rounded-2xl shadow-xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('effect_3d')}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-amber-50/90 to-white hover:bg-amber-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Maximize2 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold text-slate-900">
                  3D Keycap &amp; Perspective Effects
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                  {effect.effect3d ?? 'tactile_keycap'}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                কী-এর ফিজিক্যাল গভীরতা, পারসপেক্টিভ টিল্ট ও থ্রিডি শ্যাডো
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-amber-200/80 text-amber-800 text-[11px] font-semibold shrink-0">
            <span>{openSections.effect_3d ? 'Hide' : 'Show'}</span>
            {openSections.effect_3d ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {openSections.effect_3d && (
          <div className="p-4 sm:p-6 border-t border-amber-100 bg-white/75 space-y-4">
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
                        ? 'border-amber-600 bg-amber-50/70 shadow-xs ring-1 ring-amber-500'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div className="text-xs font-bold text-slate-900">{item.title}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-slate-100">
              <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
                  <span>3D Keycap Depth</span>
                  <span className="font-mono-tabular text-amber-700">{effect.depth3dPx ?? 4} px</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={12}
                  value={effect.depth3dPx ?? 4}
                  onChange={(e) => updateEffect({ depth3dPx: Number(e.target.value) })}
                  className="w-full accent-amber-600"
                />
              </label>

              <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
                  <span>3D Perspective Distance</span>
                  <span className="font-mono-tabular text-amber-700">{effect.perspective3dPx ?? 750} px</span>
                </div>
                <input
                  type="range"
                  min={350}
                  max={1400}
                  step={50}
                  value={effect.perspective3dPx ?? 750}
                  onChange={(e) => updateEffect({ perspective3dPx: Number(e.target.value) })}
                  className="w-full accent-amber-600"
                />
              </label>
            </div>
          </div>
        )}
      </div>

      {/* 6. Pop-up settings Accordion */}
      <div className="bg-rose-50/45 border border-rose-200 rounded-3xl shadow-sm overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('popup')}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-rose-50/90 via-white to-pink-50/60 hover:bg-rose-50/60 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 via-fuchsia-600 to-pink-500 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Smile className="w-5 h-5" />
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Pop-up settings
            </h2>
          </div>

          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/85 border border-rose-200 text-rose-800 text-[11px] font-semibold shrink-0">
            <span>{openSections.popup ? 'Hide' : 'Show'}</span>
            {openSections.popup ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {openSections.popup && (
          <div className="p-4 sm:p-6 border-t border-rose-100 bg-white/75 space-y-6">
            {/* Pop-up Enable Switch & Live Interactive Preview Box */}
            <div className="rounded-2xl border border-indigo-200 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-5 text-white shadow-lg space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold text-indigo-300">লাইভ পপ-আপ ইন্টারঅ্যাক্টিভ সিমুলেটর</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setTestPopupActive(false);
                      window.setTimeout(() => setTestPopupActive(true), 150);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-bold flex items-center gap-1 active:scale-95 transition-all"
                  >
                    <Play className="w-3.5 h-3.5" />
                    <span>টেস্ট পপ (Pop Now)</span>
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.keyPopupPreview}
                    onClick={() => updateSettings({ keyPopupPreview: !settings.keyPopupPreview })}
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                      settings.keyPopupPreview ? 'bg-indigo-500' : 'bg-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${
                        settings.keyPopupPreview ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Stage Simulation: Simulated Key with Dynamic Pop-up Preview */}
              <div className="relative min-h-[140px] flex items-end justify-center pb-2 select-none">
                <div className="relative">
                  {/* The Simulated Keycap */}
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-b from-slate-800 to-slate-900 border-2 border-indigo-400 flex items-center justify-center font-bold text-xl text-white shadow-lg">
                    ক
                  </div>

                  {/* The Live Popping Bubble */}
                  {settings.keyPopupPreview && testPopupActive && (
                    <div
                      className={`absolute z-30 flex items-center justify-center pointer-events-none ${popupPresentation.positionClass} ${popupPresentation.shapeClass} ${popupAnimClass}`}
                      style={popupPresentation.inlineStyle}
                    >
                      {/* Background Image if set */}
                      {effect.popupImageUrl && (
                        <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
                          <img
                            src={effect.popupImageUrl}
                            alt="Popup BG"
                            className={`w-full h-full pointer-events-none ${
                              effect.popupImageScale === 'fit_center'
                                ? 'object-contain'
                                : effect.popupImageScale === 'center_inside'
                                ? 'object-scale-down'
                                : effect.popupImageScale === 'center_crop'
                                ? 'object-cover'
                                : effect.popupImageScale === 'fit_xy'
                                ? 'object-fill'
                                : 'object-cover'
                            }`}
                          />
                          <div className="absolute inset-0 bg-black/25 backdrop-blur-[0.5px]" />
                        </div>
                      )}

                      <span className="relative z-10 font-bold text-lg text-white drop-shadow">
                        ক
                      </span>

                      {effect.popupStickerStyle && (
                        <span className="absolute -top-1.5 -right-1.5 text-xs drop-shadow">
                          {STICKER_OPTIONS.find((s) => s.id === effect.popupStickerStyle)?.emoji ?? '✨'}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="text-center text-[11px] text-slate-400">
                পপ-আপ শেপ: <strong className="text-white">{effectivePopupShape}</strong> | পজিশন:{' '}
                <strong className="text-white">{effect.popupPosition ?? 'above'}</strong> | অ্যানিমেশন:{' '}
                <strong className="text-white">{effect.popupAnimation ?? 'spring_pop'}</strong>
              </div>
            </div>

            {/* 1. Pop-up Showing Position Options */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Move className="w-3.5 h-3.5 text-indigo-600" />
                <span>পপ-আপ প্রদর্শনের অবস্থান (Popup Showing Position)</span>
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                {POPUP_POSITION_OPTIONS.map((pos) => {
                  const active = (effect.popupPosition ?? 'above') === pos.id;
                  return (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() => updateEffect({ popupPosition: pos.id })}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        active
                          ? 'border-indigo-600 bg-indigo-50/80 shadow-xs ring-1 ring-indigo-500'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="text-base mb-1">{pos.icon}</div>
                      <div className="text-xs font-bold text-slate-900">{pos.label}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">{pos.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 2. Pop-up Shape Styles (17 distinct shapes) */}
            <div className="space-y-3">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                <span>পপ-আপের আকৃতি ও স্টাইল (Popup Showing Shape - ১৭টি আইটেম)</span>
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 max-h-[300px] overflow-y-auto pr-1">
                {POPUP_SHAPE_OPTIONS.map((shape) => {
                  const active = (effect.popupShapeStyle ?? 'auto') === shape.id;
                  return (
                    <button
                      key={shape.id}
                      type="button"
                      onClick={() =>
                        updateEffect({
                          popupShapeStyle: shape.id,
                          popupEffect:
                            shape.id !== 'auto' && shape.id !== 'normal'
                              ? (shape.id as import('../../types/keyboard').PopupEffectType)
                              : effect.popupEffect,
                        })
                      }
                      className={`p-3 rounded-xl border text-left transition-all relative ${
                        active
                          ? 'border-indigo-600 bg-indigo-50/80 shadow-xs ring-1 ring-indigo-500'
                          : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs font-bold text-slate-900">{shape.label}</span>
                        {active && (
                          <span className="w-4 h-4 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">
                            ✓
                          </span>
                        )}
                      </div>
                      <div className="text-[10px] text-slate-500 leading-snug">{shape.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 3. Pop-up Animations & Motion Presets */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">
                  পপ-আপ এন্ট্রান্স অ্যানিমেশন (Entrance Animation)
                </label>
                <select
                  value={effect.popupAnimation ?? 'spring_pop'}
                  onChange={(e) =>
                    updateEffect({ popupAnimation: e.target.value as PopupAnimationType })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800"
                >
                  {POPUP_ANIMATION_OPTIONS.map((anim) => (
                    <option key={anim.id} value={anim.id}>
                      {anim.label} ({anim.desc})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">
                  পপ-আপ মোশন ইফেক্ট (Motion Preset)
                </label>
                <select
                  value={effect.popupMotionPreset ?? 'scale_up'}
                  onChange={(e) =>
                    updateEffect({ popupMotionPreset: e.target.value as PopupMotionPreset })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800"
                >
                  {POPUP_MOTION_PRESETS.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.label} - {m.desc}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* 4. Pop-up Size, Height Above Key & Color Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-slate-50/80 rounded-2xl border border-slate-200 p-4">
              <label className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
                  <span>Pop-up Size (পপ-আপ সাইজ)</span>
                  <span className="font-mono-tabular text-indigo-700 font-bold">
                    {(effect.popupScale ?? 1.15).toFixed(2)}x
                  </span>
                </div>
                <input
                  type="range"
                  min={0.7}
                  max={2.2}
                  step={0.05}
                  value={effect.popupScale ?? 1.15}
                  onChange={(e) => updateEffect({ popupScale: Number(e.target.value) })}
                  className="w-full accent-indigo-600"
                />
              </label>

              <label className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-800">
                  <span>Height Above Key (কী থেকে উচ্চতা)</span>
                  <span className="font-mono-tabular text-rose-700 font-bold">
                    {effect.popupOffsetY ?? 0} px
                  </span>
                </div>
                <input
                  type="range"
                  min={-12}
                  max={72}
                  step={2}
                  value={effect.popupOffsetY ?? 0}
                  onChange={(e) => updateEffect({ popupOffsetY: Number(e.target.value) })}
                  className="w-full accent-rose-600"
                />
              </label>

              <label className="flex items-center justify-between gap-2 bg-white rounded-xl border border-slate-200 px-3 py-2">
                <span className="text-xs font-bold text-slate-800">পপ-আপ ব্যাকগ্রাউন্ড কালার</span>
                <input
                  type="color"
                  value={effect.popupColor || '#0F172A'}
                  onChange={(e) => updateEffect({ popupColor: e.target.value })}
                  className="w-9 h-7 rounded-lg border border-slate-200 cursor-pointer"
                />
              </label>

              <div className="flex items-center justify-between gap-2 bg-white rounded-xl border border-slate-200 px-3 py-2">
                <span className="text-xs font-bold text-slate-800">র‍্যান্ডম পপ-আপ ইমোজি</span>
                <button
                  type="button"
                  onClick={() =>
                    updateEffect({ randomPopupEnabled: !effect.randomPopupEnabled })
                  }
                  className={`px-3 py-1 rounded-full text-xs font-bold transition-colors ${
                    effect.randomPopupEnabled
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {effect.randomPopupEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
            </div>

            {/* 5. Pop-up Key Background Image Upload/Set & Scale */}
            <div className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0">
                    <FileImage className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-xs sm:text-sm font-bold text-indigo-950">
                      পপ-আপ কী ব্যাকগ্রাউন্ড ইমেজ (Set Image as Popup Key BG)
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      পপ-আপ কী-এর ভেতর নিজের পছন্দের ছবি ব্যাকগ্রাউন্ড হিসেবে যুক্ত করুন
                    </p>
                  </div>
                </div>

                {/* Upload Button */}
                <div className="flex items-center gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Image</span>
                  </button>

                  {effect.popupImageUrl && (
                    <button
                      type="button"
                      onClick={() => updateEffect({ popupImageUrl: undefined })}
                      className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-1 border border-rose-200"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Image Preview & Scale Options */}
              {effect.popupImageUrl && (
                <div className="flex flex-col sm:flex-row items-center gap-4 bg-white rounded-xl border border-slate-200 p-3.5">
                  <div className="w-20 h-20 rounded-xl overflow-hidden border border-slate-200 shrink-0 bg-slate-100 flex items-center justify-center">
                    <img
                      src={effect.popupImageUrl}
                      alt="Popup preview"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="flex-1 w-full space-y-2">
                    <span className="text-xs font-bold text-slate-800 block">
                      ইমেজ স্কেল মোড (Image Scale Mode)
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {POPUP_IMAGE_SCALES.map((scale) => {
                        const active = (effect.popupImageScale ?? 'full_cover') === scale.id;
                        return (
                          <button
                            key={scale.id}
                            type="button"
                            onClick={() => updateEffect({ popupImageScale: scale.id })}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border text-center transition-colors ${
                              active
                                ? 'border-indigo-600 bg-indigo-50 text-indigo-800 font-bold'
                                : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {scale.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
