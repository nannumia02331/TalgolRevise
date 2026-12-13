import React, { useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Eye,
  Heart,
  Layers,
  Paintbrush,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  DEFAULT_PANDORA_ANIMATED_CONFIG,
  DEFAULT_SUGGESTION_BAR_CONFIG,
  DEFAULT_TOOLBAR_OUTLINE_CONFIG,
} from '../../data/defaultData';
import {
  HomeTab,
  KeyboardKey,
  KeyboardTheme,
  PandoraParticleEffect,
  TalGolState,
} from '../../types/keyboard';
import { parseExternalPlayStoreTheme } from '../../utils/playStoreThemeBridge';
import { downloadJsonFile } from '../../utils/storage';
import { ThemeBackgroundLayer } from '../ThemeBackgroundLayer';
import { getThemeVariantKeyOverride, SchemeMotifStickerSvg } from '../ThemeVariantRenderers';
import { PandoraAnimatedTab, PandoraWorldPreset } from './PandoraAnimatedTab';
import { CompactKeyboardPreviewModal } from './CompactKeyboardPreviewModal';

interface TalGolThemesTabProps {
  state: TalGolState;
  activePreviewLayoutId: string;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
  onNavigateTab: (tab: HomeTab) => void;
}

type TalGolThemeCategoryId =
  | 'pandora_classic'
  | 'pandora_animated'
  | 'nature'
  | 'animated'
  | 'colorful'
  | 'trending'
  | 'new_arrivals'
  | 'popular'
  | '3d_glassy'
  | 'gradient'
  | 'cute_cartoon'
  | 'live_wallpaper'
  | 'premium';

const TALGOL_THEME_CATEGORIES: Array<{
  id: TalGolThemeCategoryId;
  label: string;
  subtitle: string;
}> = [
  {
    id: 'pandora_classic',
    label: 'Pandora classic',
    subtitle: 'Theme ও Pandora ট্যাবের সমস্ত থিম, স্কিম, ফেভারিট ও কাস্টম কালেকশন',
  },
  {
    id: 'pandora_animated',
    label: 'Pandora animated',
    subtitle: 'চলমান অ্যানিমেটেড কীবোর্ড থিম, পার্টিকেল ওভারলে ও রিয়্যাকটিভ ইফেক্ট',
  },
  { id: 'nature', label: 'Nature', subtitle: 'প্রকৃতি, আকাশ, সমুদ্র ও সবুজ বনের থিম' },
  { id: 'animated', label: 'Animated', subtitle: 'বিশেষ মোশন ও অ্যানিমেটেড থিম কালেকশন' },
  { id: 'colorful', label: 'colorful', subtitle: 'রঙিন, নিয়ন ও গ্র্যাডিয়েন্ট থিম কালেকশন' },
  { id: 'trending', label: 'Trending', subtitle: 'সবার পছন্দের ট্রেন্ডিং থিমসমূহ' },
  { id: 'new_arrivals', label: 'New Arrivals', subtitle: 'নতুন যুক্ত হওয়া কীবোর্ড থিম' },
  { id: 'popular', label: 'Popular', subtitle: 'সবচেয়ে জনপ্রিয় থিম সমূহ' },
  { id: '3d_glassy', label: '3D & Glassy', subtitle: 'ত্রিমাত্রিক কী-ক্যাপ ও কাঁচের গ্লসি থিম' },
  { id: 'gradient', label: 'Gradient', subtitle: 'মসৃণ রঙের ব্লেন্ড ও ডুয়োটোন থিম' },
  { id: 'cute_cartoon', label: 'Cute & Cartoon', subtitle: 'কিউট কার্টুন ও ফ্যান্টাসি থিম' },
  { id: 'live_wallpaper', label: 'Live Wallpaper', subtitle: 'লাইভ ওয়ালপেপার সমৃদ্ধ কীবোর্ড থিম' },
  { id: 'premium', label: 'Premium', subtitle: 'প্রিমিয়াম ডিজাইনার থিম কালেকশন' },
];

type ClassicSubFilter = 'all' | 'ready' | 'schemes' | 'favorites' | 'custom';

const MINI_PREVIEW_ROWS: KeyboardKey[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => ({
    id: `t-num-${d}`,
    label: d,
    role: 'char',
    singlePress: d,
    doublePress: '',
    triplePress: '',
    shiftOutput: d,
    longPressAction: 'None',
  })),
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'].map((ch) => ({
    id: `t-r1-${ch}`,
    label: ch,
    role: 'char',
    singlePress: ch,
    doublePress: '',
    triplePress: '',
    shiftOutput: ch,
    longPressAction: 'None',
  })),
  [
    {
      id: 't-shift',
      label: '⇧',
      role: 'shift',
      singlePress: '',
      doublePress: '',
      triplePress: '',
      shiftOutput: '',
      longPressAction: 'None',
      width: 1.35,
    },
    ...['Z', 'X', 'C', 'V', 'B', 'N', 'M'].map((ch) => ({
      id: `t-r2-${ch}`,
      label: ch,
      role: 'char' as const,
      singlePress: ch,
      doublePress: '',
      triplePress: '',
      shiftOutput: ch,
      longPressAction: 'None' as const,
    })),
    {
      id: 't-bs',
      label: '⌫',
      role: 'backspace',
      singlePress: '',
      doublePress: '',
      triplePress: '',
      shiftOutput: '',
      longPressAction: 'None',
      width: 1.35,
    },
  ],
  [
    {
      id: 't-sym',
      label: '?123',
      role: 'symbol',
      singlePress: '',
      doublePress: '',
      triplePress: '',
      shiftOutput: '',
      longPressAction: 'None',
      width: 1.35,
    },
    {
      id: 't-space',
      label: 'Space',
      role: 'space',
      singlePress: ' ',
      doublePress: '',
      triplePress: '',
      shiftOutput: ' ',
      longPressAction: 'None',
      width: 4.5,
    },
    {
      id: 't-enter',
      label: '↵',
      role: 'enter',
      singlePress: '\n',
      doublePress: '',
      triplePress: '',
      shiftOutput: '\n',
      longPressAction: 'None',
      width: 1.35,
    },
  ],
];

const PandoraMiniKeyboardCardPreview: React.FC<{
  theme: KeyboardTheme;
  tall?: boolean;
}> = ({ theme, tall = false }) => {
  const rows =
    theme.themeVariant === 'neon_rgb_edge' ? MINI_PREVIEW_ROWS.slice(1) : MINI_PREVIEW_ROWS;

  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-200/80 p-2 space-y-1">
      <ThemeBackgroundLayer config={theme.defaultBackground} />

      <div
        className="relative z-10 h-5 px-2 rounded-md flex items-center justify-between text-[10px] font-medium"
        style={{
          backgroundColor: theme.suggestionBar.backgroundColor,
          color: theme.suggestionBar.textColor,
        }}
      >
        <span>আমি · TalGol · বাংলা</span>
        <span className="opacity-70">{theme.name}</span>
      </div>

      <div className="relative z-10 space-y-1">
        {rows.map((row, rIdx) => (
          <div key={rIdx} className="flex items-center gap-1">
            {row.map((key, kIdx) => {
              const isSpecial = key.role && key.role !== 'char';
              const variant = getThemeVariantKeyOverride(
                theme,
                key,
                rIdx,
                kIdx,
                row.length,
                false,
                false
              );
              const bg = isSpecial ? theme.specialKeyBgColor : theme.keyStyle.backgroundColor;
              const fg = isSpecial ? theme.specialKeyTextColor : theme.keyStyle.textColor;

              return (
                <div
                  key={key.id}
                  style={{
                    flex: `${key.width ?? 1} 1 0%`,
                    backgroundColor: bg,
                    color: fg,
                    borderRadius: `${Math.min(10, theme.keyStyle.cornerRadius)}px`,
                    border: theme.keyStyle.borderWidth
                      ? `${Math.min(1.5, theme.keyStyle.borderWidth)}px solid ${
                          theme.keyStyle.borderColor || 'rgba(255,255,255,0.2)'
                        }`
                      : undefined,
                    ...(variant?.stylePatch ?? {}),
                  }}
                  className={`${
                    tall ? 'h-7 text-[10px]' : 'h-6 text-[9px]'
                  } flex items-center justify-center font-semibold select-none overflow-hidden`}
                >
                  {variant?.stickerVariant && variant?.stickerRole ? (
                    <SchemeMotifStickerSvg
                      variant={variant.stickerVariant}
                      role={variant.stickerRole}
                      className={variant.stickerRole === 'space' ? 'w-12 h-4' : 'w-4 h-4'}
                    />
                  ) : variant?.isNeonSpacebar ? (
                    <span className="w-8 h-[1.5px] rounded-full bg-white/35 block" />
                  ) : (
                    <span className="truncate px-0.5">
                      {theme.themeVariant === 'neon_rgb_edge' && key.role === 'char'
                        ? key.label.toLowerCase()
                        : key.label}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

function getSchemeSummary(theme: KeyboardTheme): string {
  const summaries: Record<string, string> = {
    capybara_cream: 'Honey cream backdrop · Caramel number & space keys · Capybara mascot stickers',
    neon_rgb_edge: 'Obsidian jet-black keycaps · Flowing RGB rainbow neon borders · High-contrast glyphs',
    tropical_beach: 'Sunny ocean beach backdrop · Coconut shell brown number row · Rounded white coconut keys',
    emerald_forest: 'Deep forest night & fireflies · Frosted dark glass pills · Crisp white borders',
    strawberry_bear: 'Pastel pink polka-dot backdrop · Rose-pink number row · Frosted blush oval keys',
    lavender_sky: 'Violet twilight cloud gradient · Starlight sparkles · Translucent frosted keys',
    pastel_stitch: 'Cotton-candy pastel gradient · Soft lilac number & spacebar keys · Milky white pills',
    purple_lanterns: 'Twilight purple lantern sky · White keycaps · Coral-pink accent & festive lanterns',
    lucky_crimson: 'Festive crimson & lucky gold coins · Amber number & spacebar keys · Crisp white keys',
    sunset_slate: 'Warm dawn amber & pine horizon · Smoky sage glass accents · Frosted slate keycaps',
    arctic_igloo: 'Ice-blue falling snowflakes · Sky-blue number pills · Igloo, polar bear & penguin stickers',
    pine_holiday: 'Matte pine forest · Sage green number row & corner stickers · Snowy backdrop',
    holly_gloss: 'Deep evergreen gloss · Crimson holiday corner tiles · Bright gold spacebar',
    velvet_berry: 'Deep ruby crimson · Glossy berry keys · Evergreen corner tiles & blush spacebar',
    gingerbread_stitch: 'Warm gingerbread caramel · White dashed cookie-stitch borders · Cream corner tiles',
    cyber_christmas: 'Synthwave neon grid · Midnight navy keys · Glowing cyan & hot-pink neon rings',
    daisy_meadow: 'Mint aqua daisy garden · Sunny yellow number & space pills · Lilac pastel keys',
    mint_cocoa: 'Glacier mint snowflakes · Cranberry red number & spacebar keys · Cozy marshmallow mugs',
    plaid_cozy: 'Classic red-black buffalo plaid · Ivory dashed-stitch keycaps · Evergreen Cozy Vibes bar',
    neon_xmas: 'Midnight bokeh holiday lights · Cyan number & magenta letter rings · Neon Xmas glow',
    omnom_frog: 'Vibrant lime frog backdrop · Frosted olive tiles · Playful green character stickers',
    monster_pearl: 'Cosmic night sparkle · Glossy pearlescent round pills · Colorful monster stickers',
    evergreen_neon: 'Deep pine black · Glowing emerald & crimson neon rings · Festive corner icons',
    lime_citrus: 'Fresh lime zest backdrop · Bright kiwi number & space keys · Creamy citrus keycaps',
    demon_magenta: 'Dark charcoal-fuchsia glow · Hot neon magenta number & corner pills · Smoked glass keys',
    deep_space: 'Milky Way starfield · Translucent cosmos glass · Blue-rimmed keys & planet stickers',
    kpop_scrapbook: 'Pastel scrapbook collage · Clean warm cream keys · Polaroid, star & ribbon accents',
    kpop_galaxy: 'Deep galaxy violet cosmos · Iridescent indigo keys · Saturn, moon & Galaxy K-POP bar',
    kpop_dream: 'Aurora pastel sky · Frosted pearlescent lavender glass · Mic, headphones & Dream K-POP bar',
    kpop_sunny: 'Sunny golden-lemon clouds · Warm butter-cream keys · Kawaii sun & Sunny K-POP bar',
    rose_hearts: 'Watercolor blush rose lace · Soft milky keys · Glossy crimson hearts & love envelope',
  };
  if (theme.themeVariant && summaries[theme.themeVariant]) {
    return summaries[theme.themeVariant];
  }
  return `${
    theme.source === 'ready'
      ? 'Curated Theme'
      : theme.source === 'custom'
      ? 'Custom Saved'
      : 'Imported Pack'
  } · Corner radius ${theme.keyStyle.cornerRadius}px`;
}

export const TalGolThemesTab: React.FC<TalGolThemesTabProps> = ({
  state,
  activePreviewLayoutId,
  onUpdateState,
  onNavigateTab,
}) => {
  const [selectedCategory, setSelectedCategory] =
    useState<TalGolThemeCategoryId>('pandora_classic');
  const [subFilter, setSubFilter] = useState<ClassicSubFilter>('all');
  const [previewThemeId, setPreviewThemeId] = useState<string>(state.activeThemeId);
  const [fullScreenPreviewTarget, setFullScreenPreviewTarget] = useState<{
    theme: KeyboardTheme;
    particleOverlay: PandoraParticleEffect;
    animatedPreset?: PandoraWorldPreset;
  } | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const importThemeRef = useRef<HTMLInputElement | null>(null);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((c) => (c === msg ? null : c)), 2500);
  };

  const activeTheme = useMemo(
    () => state.themes.find((t) => t.id === state.activeThemeId) || state.themes[0],
    [state.themes, state.activeThemeId]
  );

  const selectedPreviewTheme = useMemo(
    () => state.themes.find((t) => t.id === previewThemeId) || activeTheme,
    [state.themes, previewThemeId, activeTheme]
  );

  const filteredClassicThemes = useMemo(() => {
    if (subFilter === 'ready') return state.themes.filter((t) => t.source === 'ready');
    if (subFilter === 'schemes') {
      return state.themes.filter(
        (t) =>
          t.id === 'theme-scheme-1' ||
          t.id === 'theme-scheme-2' ||
          t.name.toLowerCase().startsWith('scheme')
      );
    }
    if (subFilter === 'favorites') return state.themes.filter((t) => t.isFavorite);
    if (subFilter === 'custom') {
      return state.themes.filter((t) => t.source === 'custom' || t.source === 'playstore');
    }
    return state.themes;
  }, [state.themes, subFilter]);

  const applyTheme = (theme: KeyboardTheme) => {
    onUpdateState((prev) => ({
      ...prev,
      activeThemeId: theme.id,
    }));
    setPreviewThemeId(theme.id);
    flash(`Applied "${theme.name}" to TalGol Keyboard`);
  };

  const selectForPreview = (theme: KeyboardTheme) => {
    setPreviewThemeId(theme.id);
  };

  const toggleFavorite = (themeId: string) => {
    onUpdateState((prev) => ({
      ...prev,
      themes: prev.themes.map((t) => (t.id === themeId ? { ...t, isFavorite: !t.isFavorite } : t)),
    }));
  };

  const duplicateScheme = (theme: KeyboardTheme) => {
    const schemeCount =
      state.themes.filter((t) => t.name.toLowerCase().startsWith('scheme')).length + 1;
    const copy: KeyboardTheme = {
      ...theme,
      id: `theme-pandora-${Date.now()}`,
      name: `Scheme ${schemeCount}`,
      source: 'custom',
      isFavorite: true,
      perKeyStyles: { ...(theme.perKeyStyles ?? {}) },
      perLayoutBackgrounds: { ...(theme.perLayoutBackgrounds ?? {}) },
    };
    onUpdateState((prev) => ({
      ...prev,
      themes: [copy, ...prev.themes],
    }));
    setPreviewThemeId(copy.id);
    flash(`Saved copy "${copy.name}" — tap Apply to set`);
  };

  const deleteCustomTheme = (themeId: string) => {
    onUpdateState((prev) => {
      const remaining = prev.themes.filter((t) => t.id !== themeId);
      return {
        ...prev,
        themes: remaining,
        activeThemeId:
          prev.activeThemeId === themeId ? remaining[0]?.id ?? prev.activeThemeId : prev.activeThemeId,
      };
    });
    flash('Deleted custom theme');
  };

  const handleExportTheme = () => {
    const target = selectedPreviewTheme || activeTheme;
    downloadJsonFile(target, target.name || 'talgol_theme');
    flash(`Exported ${target.name}.json`);
  };

  const handleImportTheme = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseExternalPlayStoreTheme(text, file.name);
      if (!parsed) {
        flash('Invalid theme JSON/XML file');
        return;
      }
      const imported: KeyboardTheme = {
        ...parsed,
        id: `theme-import-${Date.now()}`,
        source: 'custom',
      };
      onUpdateState((prev) => ({
        ...prev,
        themes: [imported, ...prev.themes],
      }));
      setSubFilter('custom');
      setPreviewThemeId(imported.id);
      flash(`Imported "${imported.name}" — previewing now`);
    } catch {
      flash('Could not parse theme file');
    } finally {
      e.target.value = '';
    }
  };

  const buildTempThemeFromPreset = (preset: PandoraWorldPreset): KeyboardTheme => {
    const animatedThemeId = `theme-pandora-anim-${preset.id}`;
    return {
      ...activeTheme,
      id: animatedThemeId,
      name: `${preset.name} (Animated)`,
      source: 'custom',
      themeVariant: undefined,
      disableVariantStickers: true,
      accentColor: preset.accentColor,
      specialKeyBgColor: preset.accentColor,
      specialKeyTextColor: '#0F172A',
      defaultBackground: preset.livePreset
        ? {
            type: 'live_wallpaper',
            solidColor: preset.gradientFrom,
            gradientFrom: preset.gradientFrom,
            gradientTo: preset.gradientTo,
            gradientAngle: 135,
            livePreset: preset.livePreset,
          }
        : {
            type: 'animation',
            solidColor: preset.gradientFrom,
            gradientFrom: preset.gradientFrom,
            gradientTo: preset.gradientTo,
            gradientAngle: 135,
            animationStyle: 'aurora',
          },
      perLayoutBackgrounds: {},
      keyStyle: {
        ...activeTheme.keyStyle,
        backgroundColor: preset.keyBg,
        textColor: preset.keyText,
        borderWidth: 1,
        borderColor: `${preset.accentColor}55`,
        glossy: true,
      },
    };
  };

  const applyAnimatedPreset = (preset: PandoraWorldPreset) => {
    onUpdateState((prev) => {
      const animatedThemeId = `theme-pandora-anim-${preset.id}`;
      const baseTheme = prev.themes.find((t) => t.id === prev.activeThemeId) ?? prev.themes[0];
      const existingAnimTheme = prev.themes.find((t) => t.id === animatedThemeId);
      const builtTheme: KeyboardTheme = {
        ...baseTheme,
        id: animatedThemeId,
        name: `${preset.name} (Animated)`,
        source: 'custom',
        themeVariant: undefined,
        disableVariantStickers: true,
        accentColor: preset.accentColor,
        specialKeyBgColor: preset.accentColor,
        specialKeyTextColor: '#0F172A',
        defaultBackground: preset.livePreset
          ? {
              type: 'live_wallpaper',
              solidColor: preset.gradientFrom,
              gradientFrom: preset.gradientFrom,
              gradientTo: preset.gradientTo,
              gradientAngle: 135,
              livePreset: preset.livePreset,
            }
          : {
              type: 'animation',
              solidColor: preset.gradientFrom,
              gradientFrom: preset.gradientFrom,
              gradientTo: preset.gradientTo,
              gradientAngle: 135,
              animationStyle: 'aurora',
            },
        perLayoutBackgrounds: {},
        keyStyle: {
          ...baseTheme.keyStyle,
          backgroundColor: preset.keyBg,
          textColor: preset.keyText,
          borderWidth: 1,
          borderColor: `${preset.accentColor}55`,
          glossy: true,
        },
      };

      const nextThemes = existingAnimTheme
        ? prev.themes.map((t) => (t.id === animatedThemeId ? builtTheme : t))
        : [builtTheme, ...prev.themes];

      return {
        ...prev,
        themes: nextThemes,
        activeThemeId: animatedThemeId,
        effect: {
          ...prev.effect,
          pressEffectEnabled: true,
          pressEffect: preset.pressEffect,
          toolbarOutline: {
            ...DEFAULT_TOOLBAR_OUTLINE_CONFIG,
            ...(prev.effect.toolbarOutline ?? {}),
            enabled: true,
            style: preset.outlineStyle,
          },
          suggestionBarConfig: {
            ...DEFAULT_SUGGESTION_BAR_CONFIG,
            ...(prev.effect.suggestionBarConfig ?? {}),
            themeId: preset.sugThemeId,
          },
          pandoraAnimated: {
            ...DEFAULT_PANDORA_ANIMATED_CONFIG,
            ...(prev.effect.pandoraAnimated ?? {}),
            enabled: true,
            presetId: preset.id,
            particleOverlay: preset.particleOverlay,
          },
        },
      };
    });
    flash(`Applied "${preset.bnName}" to keyboard!`);
  };

  const activeCategoryMeta =
    TALGOL_THEME_CATEGORIES.find((c) => c.id === selectedCategory) || TALGOL_THEME_CATEGORIES[0];

  const isPreviewSameAsActive = selectedPreviewTheme.id === state.activeThemeId;

  return (
    <div className="space-y-5">
      {/* Header + 13-Category Horizontal Scrollbar */}
      <div className="bg-teal-50/45 border border-teal-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-700">
              <Sparkles className="w-3.5 h-3.5" />
              <span>TalGol Themes</span>
              <span aria-hidden="true">·</span>
              <span>Active: {activeTheme?.name}</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-1 text-balance">
              {activeCategoryMeta.label}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">{activeCategoryMeta.subtitle}</p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('theme_studio')}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[42px]"
          >
            <Paintbrush className="w-3.5 h-3.5" />
            Theme Editor Studio
          </button>
        </div>

        {/* Horizontal Scroll Bar for all 13 Theme Categories */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 pt-1 border-t border-slate-100">
          {TALGOL_THEME_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 min-h-[40px] transition-all border ${
                  active
                    ? 'bg-teal-600 border-teal-600 text-white shadow-sm'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {notice && (
          <div className="text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200 rounded-xl px-3.5 py-2 flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}
      </div>

      {/* Category 1: Pandora classic (Combines Theme tab + Pandora tab) */}
      {selectedCategory === 'pandora_classic' && (
        <div className="space-y-5">
          {/* Immediate Selected Theme Preview Bar (Preview before Apply) */}
          {selectedPreviewTheme && (
            <div className="bg-sky-50/45 border-2 border-sky-300/70 rounded-2xl p-4 sm:p-5 space-y-3 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-teal-700 uppercase tracking-wide">
                      Live Theme Preview
                    </span>
                    {isPreviewSameAsActive ? (
                      <span className="text-[11px] font-semibold text-emerald-700">
                        · Active on Keyboard
                      </span>
                    ) : (
                      <span className="text-[11px] font-semibold text-amber-700">
                        · Preview Mode (Apply করতে ডানে চাপুন)
                      </span>
                    )}
                  </div>
                  <h2 className="text-base font-bold text-slate-900 truncate mt-0.5">
                    {selectedPreviewTheme.name}
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      setFullScreenPreviewTarget({
                        theme: selectedPreviewTheme,
                        particleOverlay: 'none',
                      })
                    }
                    className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 flex items-center gap-1.5 min-h-[40px]"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Preview
                  </button>
                  <button
                    type="button"
                    onClick={() => applyTheme(selectedPreviewTheme)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 min-h-[40px] transition-colors ${
                      isPreviewSameAsActive
                        ? 'bg-teal-600 text-white'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    {isPreviewSameAsActive ? 'Applied to Keyboard' : 'Apply Theme'}
                  </button>
                </div>
              </div>

              <PandoraMiniKeyboardCardPreview theme={selectedPreviewTheme} tall />
            </div>
          )}

          {/* Classic Filter Strip & Theme Backup/Import */}
          <div className="bg-amber-50/45 border border-amber-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto no-scrollbar">
              {(
                [
                  { id: 'all', label: `All (${state.themes.length})` },
                  { id: 'ready', label: 'Ready Themes' },
                  { id: 'schemes', label: 'Saved Schemes' },
                  { id: 'favorites', label: 'Favorites' },
                  { id: 'custom', label: 'My Custom' },
                ] as Array<{ id: ClassicSubFilter; label: string }>
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSubFilter(item.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    subFilter === item.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleExportTheme}
                className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Backup Theme
              </button>
              <button
                type="button"
                onClick={() => importThemeRef.current?.click()}
                className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                Import JSON / XML
              </button>
              <input
                ref={importThemeRef}
                type="file"
                accept=".json,.xml,application/json,text/xml"
                onChange={handleImportTheme}
                className="hidden"
              />
            </div>
          </div>

          {/* Pandora Style Theme Grid */}
          {filteredClassicThemes.length === 0 ? (
            <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-xs text-slate-500">
              এই ফিল্টারে কোনো থিম নেই। অন্য সাব-ফিল্টার দেখুন অথবা Theme Editor Studio থেকে নতুন থিম তৈরি করুন।
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredClassicThemes.map((theme) => {
                const isActive = theme.id === state.activeThemeId;
                const isPreviewSelected = theme.id === selectedPreviewTheme.id;
                return (
                  <div
                    key={theme.id}
                    onClick={() => selectForPreview(theme)}
                    className={`cursor-pointer bg-white rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-all ${
                      isActive
                        ? 'border-teal-600 ring-2 ring-teal-500/20'
                        : isPreviewSelected
                        ? 'border-indigo-500 ring-2 ring-indigo-500/15'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-bold text-slate-900 truncate">
                              {theme.name}
                            </h3>
                            {isActive ? (
                              <span className="text-[11px] font-semibold text-teal-700 whitespace-nowrap">
                                · Active
                              </span>
                            ) : isPreviewSelected ? (
                              <span className="text-[11px] font-semibold text-indigo-700 whitespace-nowrap">
                                · Previewing
                              </span>
                            ) : null}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                            {getSchemeSummary(theme)}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleFavorite(theme.id);
                          }}
                          className={`p-2 rounded-xl border transition-colors shrink-0 ${
                            theme.isFavorite
                              ? 'text-rose-500 bg-rose-50 border-rose-200'
                              : 'text-slate-400 border-slate-200 hover:text-rose-500'
                          }`}
                          title="Toggle Favorite"
                        >
                          <Heart className={`w-4 h-4 ${theme.isFavorite ? 'fill-current' : ''}`} />
                        </button>
                      </div>

                      <PandoraMiniKeyboardCardPreview theme={theme} />
                    </div>

                    <div
                      className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => duplicateScheme(theme)}
                          className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 whitespace-nowrap shrink-0"
                          title="Save editable copy"
                        >
                          <Copy className="w-3.5 h-3.5" />
                          Copy
                        </button>
                        {(theme.source === 'custom' || theme.source === 'playstore') && (
                          <button
                            type="button"
                            onClick={() => deleteCustomTheme(theme.id)}
                            className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 transition-colors shrink-0"
                            title="Delete Custom Theme"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            selectForPreview(theme);
                            setFullScreenPreviewTarget({
                              theme,
                              particleOverlay: 'none',
                            });
                          }}
                          className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 whitespace-nowrap shrink-0"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Preview
                        </button>

                        <button
                          type="button"
                          onClick={() => applyTheme(theme)}
                          className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[40px] transition-colors ${
                            isActive
                              ? 'bg-teal-600 text-white'
                              : 'bg-slate-900 hover:bg-slate-800 text-white'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          {isActive ? 'Applied' : 'Apply'}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Category 2: Pandora animated */}
      {selectedCategory === 'pandora_animated' && (
        <PandoraAnimatedTab
          state={state}
          onUpdateState={onUpdateState}
          onPreviewPreset={(preset) => {
            const tempTheme = buildTempThemeFromPreset(preset);
            setFullScreenPreviewTarget({
              theme: tempTheme,
              particleOverlay: preset.particleOverlay,
              animatedPreset: preset,
            });
          }}
        />
      )}

      {/* Categories 3–13: Empty Store Categories Ready for Future Packs */}
      {selectedCategory !== 'pandora_classic' && selectedCategory !== 'pandora_animated' && (
        <div className="bg-violet-50/45 border border-dashed border-violet-300 rounded-2xl p-10 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-600 flex items-center justify-center mx-auto">
            <Layers className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-slate-900">{activeCategoryMeta.label}</h2>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            এই ক্যাটাগরিতে এখনো কোনো থিম যুক্ত করা হয়নি। এখন{' '}
            <button
              type="button"
              onClick={() => setSelectedCategory('pandora_classic')}
              className="text-teal-700 font-semibold underline underline-offset-2"
            >
              Pandora classic
            </button>{' '}
            বা{' '}
            <button
              type="button"
              onClick={() => setSelectedCategory('pandora_animated')}
              className="text-fuchsia-700 font-semibold underline underline-offset-2"
            >
              Pandora animated
            </button>{' '}
            থেকে থিম প্রিভিউ ও অ্যাপ্লাই করতে পারেন।
          </p>
        </div>
      )}

      {/* Compact Keyboard-Only Preview Modal (Keyboard + Apply below) */}
      <CompactKeyboardPreviewModal
        open={Boolean(fullScreenPreviewTarget)}
        theme={fullScreenPreviewTarget?.theme ?? null}
        particleOverlay={fullScreenPreviewTarget?.particleOverlay ?? 'none'}
        alreadyApplied={
          Boolean(
            fullScreenPreviewTarget &&
              fullScreenPreviewTarget.theme.id === state.activeThemeId
          )
        }
        state={state}
        activePreviewLayoutId={activePreviewLayoutId}
        onApply={() => {
          if (!fullScreenPreviewTarget) return;
          if (fullScreenPreviewTarget.animatedPreset) {
            applyAnimatedPreset(fullScreenPreviewTarget.animatedPreset);
          } else {
            applyTheme(fullScreenPreviewTarget.theme);
          }
          setFullScreenPreviewTarget(null);
        }}
        onClose={() => setFullScreenPreviewTarget(null)}
      />
    </div>
  );
};
