import React, { useMemo, useState } from 'react';
import { Check, Copy, Heart, Palette, Sparkles, SlidersHorizontal, Trash2 } from 'lucide-react';
import { HomeTab, KeyboardKey, KeyboardTheme, TalGolState } from '../../types/keyboard';
import { ThemeBackgroundLayer } from '../ThemeBackgroundLayer';
import { getThemeVariantKeyOverride, SchemeMotifStickerSvg } from '../ThemeVariantRenderers';

interface PandoraTabProps {
  state: TalGolState;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
  onNavigateTab: (tab: HomeTab) => void;
}

type PandoraFilter = 'all' | 'schemes' | 'favorites' | 'custom';

const MINI_PREVIEW_ROWS: KeyboardKey[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => ({
    id: `p-num-${d}`,
    label: d,
    role: 'char',
    singlePress: d,
    doublePress: '',
    triplePress: '',
    shiftOutput: d,
    longPressAction: 'None',
  })),
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'].map((ch) => ({
    id: `p-r1-${ch}`,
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
      id: 'p-shift',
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
      id: `p-r2-${ch}`,
      label: ch,
      role: 'char' as const,
      singlePress: ch,
      doublePress: '',
      triplePress: '',
      shiftOutput: ch,
      longPressAction: 'None' as const,
    })),
    {
      id: 'p-bs',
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
      id: 'p-sym',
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
      id: 'p-space',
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
      id: 'p-enter',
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

const MiniKeyboardShowcase: React.FC<{ theme: KeyboardTheme }> = ({ theme }) => {
  const rows =
    theme.themeVariant === 'neon_rgb_edge' ? MINI_PREVIEW_ROWS.slice(1) : MINI_PREVIEW_ROWS;

  return (
    <div className="relative rounded-xl overflow-hidden border border-slate-200/80 p-2 space-y-1">
      <ThemeBackgroundLayer config={theme.defaultBackground} />

      {/* Suggestion header strip */}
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

      {/* Key Rows */}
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
                  className="h-6 flex items-center justify-center text-[9px] font-semibold select-none overflow-hidden"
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

export const PandoraTab: React.FC<PandoraTabProps> = ({
  state,
  onUpdateState,
  onNavigateTab,
}) => {
  const [filter, setFilter] = useState<PandoraFilter>('all');
  const [notice, setNotice] = useState<string | null>(null);

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((cur) => (cur === msg ? null : cur)), 2400);
  };

  const activeTheme = useMemo(
    () => state.themes.find((t) => t.id === state.activeThemeId) || state.themes[0],
    [state.themes, state.activeThemeId]
  );

  const filteredThemes = useMemo(() => {
    if (filter === 'schemes') {
      return state.themes.filter(
        (t) =>
          t.id === 'theme-scheme-1' ||
          t.id === 'theme-scheme-2' ||
          t.name.toLowerCase().startsWith('scheme')
      );
    }
    if (filter === 'favorites') {
      return state.themes.filter((t) => t.isFavorite);
    }
    if (filter === 'custom') {
      return state.themes.filter((t) => t.source === 'custom');
    }
    return state.themes;
  }, [state.themes, filter]);

  const applyTheme = (theme: KeyboardTheme) => {
    onUpdateState((prev) => ({
      ...prev,
      activeThemeId: theme.id,
    }));
    flash(`Applied "${theme.name}" to TalGol Keyboard`);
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
      activeThemeId: copy.id,
    }));
    flash(`Saved & applied "${copy.name}"`);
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
    flash('Deleted custom scheme');
  };

  const getSchemeSummary = (theme: KeyboardTheme) => {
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
    return `${theme.source === 'ready' ? 'Curated Scheme' : theme.source === 'custom' ? 'Custom Saved' : 'Play Store Pack'} · Corner radius ${theme.keyStyle.cornerRadius}px`;
  };

  return (
    <div className="space-y-6">
      {/* Header & Filter Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-teal-700">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pandora Theme Vault</span>
              <span aria-hidden="true">·</span>
              <span>Active: {activeTheme?.name}</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-1 text-balance">
              Saved Schemes &amp; Visual Keyboard Styles
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              এক ট্যাপেই Scheme 1–4 ও Scheme 10–40 সহ আপনার সেভ করা যেকোনো থিম Apply বা Edit করুন
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigateTab('theme')}
            className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 min-h-[44px]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Customize in Theme Studio
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'all', label: `All (${state.themes.length})` },
                { id: 'schemes', label: 'Saved Schemes' },
                { id: 'favorites', label: 'Favorites' },
                { id: 'custom', label: 'My Custom' },
              ] as Array<{ id: PandoraFilter; label: string }>
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFilter(item.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  filter === item.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {notice && (
            <div className="text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 rounded-xl px-3 py-1.5 flex items-center gap-1.5">
              <Check className="w-3.5 h-3.5" />
              <span>{notice}</span>
            </div>
          )}
        </div>
      </div>

      {/* Scheme Showcase Grid */}
      {filteredThemes.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-8 text-center text-xs text-slate-500">
          এই ফিল্টারে কোনো থিম নেই। অন্য ট্যাব দেখুন অথবা নতুন স্কিম সেভ করুন।
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredThemes.map((theme) => {
            const isActive = theme.id === state.activeThemeId;
            return (
              <div
                key={theme.id}
                className={`bg-white rounded-2xl border p-4 flex flex-col justify-between gap-4 transition-all ${
                  isActive
                    ? 'border-teal-600 ring-2 ring-teal-500/15'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-bold text-slate-900 truncate">{theme.name}</h2>
                        {isActive && (
                          <span className="text-[11px] font-semibold text-teal-700 whitespace-nowrap">
                            · Active
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                        {getSchemeSummary(theme)}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleFavorite(theme.id)}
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

                  {/* Interactive Mini Keyboard Preview */}
                  <MiniKeyboardShowcase theme={theme} />
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => duplicateScheme(theme)}
                      className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 whitespace-nowrap shrink-0"
                      title="Save editable copy as new Scheme"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      Save Copy
                    </button>
                    {theme.source === 'custom' && (
                      <button
                        type="button"
                        onClick={() => deleteCustomTheme(theme.id)}
                        className="p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-rose-600 hover:border-rose-200 transition-colors shrink-0"
                        title="Delete Custom Scheme"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        applyTheme(theme);
                        onNavigateTab('theme');
                      }}
                      className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 whitespace-nowrap shrink-0"
                    >
                      <Palette className="w-3.5 h-3.5" />
                      Edit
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
                      {isActive ? 'Applied' : 'Apply Theme'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
