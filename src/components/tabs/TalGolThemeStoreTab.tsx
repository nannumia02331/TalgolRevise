import React, { useMemo, useState } from 'react';
import {
  Check,
  Eye,
  Heart,
  Search,
  Sparkles,
  Store,
  Wand2,
} from 'lucide-react';
import { DEFAULT_PANDORA_ANIMATED_CONFIG } from '../../data/defaultData';
import {
  THEME_STORE_CATALOG,
  THEME_STORE_SUBCATEGORIES,
  THEME_STORE_TOP_CATEGORIES,
  ThemeStoreEntry,
  ThemeStoreModeTag,
  ThemeStoreTopCategoryId,
} from '../../data/themeStoreCatalog';
import {
  HomeTab,
  KeyboardKey,
  KeyboardTheme,
  PandoraAnimatedConfig,
  PandoraParticleEffect,
  TalGolState,
} from '../../types/keyboard';
import { getKeyShapeStylePatch } from '../../utils/keyShapes';
import { PandoraAnimatedOverlay } from '../PandoraAnimatedOverlay';
import { ThemeBackgroundLayer } from '../ThemeBackgroundLayer';
import { getThemeVariantKeyOverride, SchemeMotifStickerSvg } from '../ThemeVariantRenderers';
import { PANDORA_ANIMATED_PRESETS, PandoraAnimatedTab } from './PandoraAnimatedTab';
import { ThemeStoreFullScreenPreview } from './ThemeStoreFullScreenPreview';

interface TalGolThemeStoreTabProps {
  state: TalGolState;
  activePreviewLayoutId: string;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
  onNavigateTab: (tab: HomeTab) => void;
}

type PandoraClassicFilter = 'all' | 'pandora' | 'theme_tab' | 'favorites' | 'custom';

const MINI_PREVIEW_ROWS: KeyboardKey[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((d) => ({
    id: `ts-num-${d}`,
    label: d,
    role: 'char',
    singlePress: d,
    doublePress: '',
    triplePress: '',
    shiftOutput: d,
    longPressAction: 'None',
  })),
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'].map((ch) => ({
    id: `ts-r1-${ch}`,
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
      id: 'ts-shift',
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
      id: `ts-r2-${ch}`,
      label: ch,
      role: 'char' as const,
      singlePress: ch,
      doublePress: '',
      triplePress: '',
      shiftOutput: ch,
      longPressAction: 'None' as const,
    })),
    {
      id: 'ts-bs',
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
      id: 'ts-sym',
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
      id: 'ts-space',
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
      id: 'ts-enter',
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

const PandoraMiniCardShowcase: React.FC<{
  theme: KeyboardTheme;
  particleOverlay?: PandoraParticleEffect;
  onOpenPreview: () => void;
}> = ({ theme, particleOverlay = 'none', onOpenPreview }) => {
  const rows =
    theme.themeVariant === 'neon_rgb_edge' ? MINI_PREVIEW_ROWS.slice(1) : MINI_PREVIEW_ROWS;
  const depth3d = theme.keyStyle.keyDepth3dPx ?? 0;

  const animConfig: PandoraAnimatedConfig = {
    enabled: particleOverlay !== 'none',
    presetId: theme.id,
    particleOverlay,
    intensity: 75,
    speed: 1,
    reactiveBoost: false,
    keyShimmerWave: particleOverlay !== 'none',
    borderPulse: false,
    autoCycleEnabled: false,
    autoCycleSeconds: 20,
  };

  return (
    <button
      type="button"
      onClick={onOpenPreview}
      className="relative w-full text-left rounded-xl overflow-hidden border border-slate-200/80 p-2 space-y-1 cursor-pointer group focus:outline-none focus:ring-2 focus:ring-teal-500"
      title="ট্যাপ করে Full-Screen Preview ও টাইপিং টেস্ট করুন"
    >
      <ThemeBackgroundLayer config={theme.defaultBackground} />
      <PandoraAnimatedOverlay config={animConfig} />

      {/* Suggestion header strip */}
      <div
        className="relative z-10 h-5 px-2 rounded-md flex items-center justify-between text-[10px] font-medium"
        style={{
          backgroundColor: theme.suggestionBar.backgroundColor,
          color: theme.suggestionBar.textColor,
        }}
      >
        <span>আমি · TalGol · বাংলা</span>
        <span className="opacity-75 truncate max-w-[110px]">{theme.name}</span>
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
              const useGrad = !isSpecial && theme.keyStyle.useGradient;
              const shapePatch = getKeyShapeStylePatch(
                theme.keyShape,
                theme.keyStyle,
                theme.accentColor,
                key,
                false
              );

              return (
                <div
                  key={key.id}
                  style={{
                    flex: `${key.width ?? 1} 1 0%`,
                    backgroundColor: useGrad ? undefined : bg,
                    backgroundImage: useGrad
                      ? `linear-gradient(${theme.keyStyle.gradientAngle ?? 145}deg, ${
                          theme.keyStyle.gradientFrom || bg
                        }, ${theme.keyStyle.gradientTo || bg})`
                      : undefined,
                    color: fg,
                    borderRadius: shapePatch.borderRadius,
                    clipPath: shapePatch.clipPath,
                    border: theme.keyStyle.borderWidth
                      ? `${Math.min(1.5, theme.keyStyle.borderWidth)}px solid ${
                          theme.keyStyle.borderColor || 'rgba(255,255,255,0.2)'
                        }`
                      : undefined,
                    boxShadow: depth3d
                      ? `0 ${Math.min(3, depth3d)}px 0 ${theme.keyStyle.keyDepthColor || '#0F172A'}`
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

      {/* Hover Full-Screen Test Hint */}
      <div className="pointer-events-none absolute inset-0 z-20 bg-slate-950/0 group-hover:bg-slate-950/35 transition-colors flex items-center justify-center">
        <span className="opacity-0 group-hover:opacity-100 transition-opacity px-3 py-1.5 rounded-xl bg-white/95 text-slate-900 text-xs font-bold inline-flex items-center gap-1.5 shadow-lg">
          <Eye className="w-3.5 h-3.5 text-teal-700" />
          Preview &amp; Test
        </span>
      </div>
    </button>
  );
};

export const TalGolThemeStoreTab: React.FC<TalGolThemeStoreTabProps> = ({
  state,
  activePreviewLayoutId,
  onUpdateState,
  onNavigateTab,
}) => {
  const [selectedTopCategory, setSelectedTopCategory] =
    useState<ThemeStoreTopCategoryId>('pandora_classic');
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>('all');
  const [modeFilter, setModeFilter] = useState<'all' | ThemeStoreModeTag>('all');
  const [pandoraFilter, setPandoraFilter] = useState<PandoraClassicFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Full-Screen Preview modal state
  const [previewState, setPreviewState] = useState<{
    open: boolean;
    theme: KeyboardTheme | null;
    particleOverlay: PandoraParticleEffect;
    modeLabel?: string;
    subtitle?: string;
    alreadyApplied: boolean;
    entry?: ThemeStoreEntry;
  }>({
    open: false,
    theme: null,
    particleOverlay: 'none',
    alreadyApplied: false,
  });

  const activeCategoryDef =
    THEME_STORE_TOP_CATEGORIES.find((c) => c.id === selectedTopCategory) ||
    THEME_STORE_TOP_CATEGORIES[1];

  const subCategoriesForActiveTop = useMemo(() => {
    if (
      selectedTopCategory === 'popular' ||
      selectedTopCategory === 'pandora_classic' ||
      selectedTopCategory === 'pandora_animated'
    ) {
      return [];
    }
    return THEME_STORE_SUBCATEGORIES.filter((s) => s.topCategoryId === selectedTopCategory);
  }, [selectedTopCategory]);

  // Pandora Classic themes from Theme tab + Pandora tab
  const pandoraClassicThemes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.themes.filter((t) => {
      if (q && !t.name.toLowerCase().includes(q)) return false;
      const isPandora =
        Boolean(t.themeVariant) ||
        t.id === 'theme-scheme-1' ||
        t.id === 'theme-scheme-2' ||
        t.name.toLowerCase().startsWith('scheme');
      if (pandoraFilter === 'pandora') return isPandora;
      if (pandoraFilter === 'theme_tab') return !isPandora;
      if (pandoraFilter === 'favorites') return t.isFavorite;
      if (pandoraFilter === 'custom') return t.source === 'custom';
      return true;
    });
  }, [state.themes, pandoraFilter, searchQuery]);

  // Catalog themes for Nature, Animated, 3D, Colorful
  const filteredCatalogEntries = useMemo(() => {
    if (
      selectedTopCategory !== 'nature' &&
      selectedTopCategory !== 'animated' &&
      selectedTopCategory !== '3d' &&
      selectedTopCategory !== 'colorful'
    ) {
      return [];
    }
    const q = searchQuery.trim().toLowerCase();
    return THEME_STORE_CATALOG.filter((entry) => {
      if (entry.topCategoryId !== selectedTopCategory) return false;
      if (selectedSubCategory !== 'all' && entry.subCategoryId !== selectedSubCategory) return false;
      if (
        selectedTopCategory !== 'animated' &&
        modeFilter !== 'all' &&
        entry.modeTag !== modeFilter
      ) {
        return false;
      }
      if (q) {
        const hay = `${entry.theme.name} ${entry.subCategoryLabel} ${entry.subtitle}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedTopCategory, selectedSubCategory, modeFilter, searchQuery]);

  const handleSelectTopCategory = (catId: ThemeStoreTopCategoryId) => {
    setSelectedTopCategory(catId);
    setSelectedSubCategory('all');
    setModeFilter('all');
  };

  const applyClassicThemeAndOpenFullscreen = (theme: KeyboardTheme) => {
    onUpdateState((prev) => ({
      ...prev,
      themes: prev.themes.some((x) => x.id === theme.id) ? prev.themes : [...prev.themes, theme],
      activeThemeId: theme.id,
    }));

    setPreviewState({
      open: true,
      theme,
      particleOverlay: state.effect.pandoraAnimated?.enabled
        ? state.effect.pandoraAnimated.particleOverlay
        : 'none',
      modeLabel: theme.themeVariant ? 'Pandora Scheme' : 'Pandora Classic',
      subtitle: 'থিমটি সফলভাবে অ্যাপ্লাই হয়েছে — এখন লাইভ টেস্ট করুন',
      alreadyApplied: true,
    });
  };

  const applyStoreEntryAndOpenFullscreen = (entry: ThemeStoreEntry) => {
    const theme = entry.theme;
    onUpdateState((prev) => {
      const exists = prev.themes.some((t) => t.id === theme.id);
      const nextThemes = exists
        ? prev.themes.map((t) => (t.id === theme.id ? theme : t))
        : [...prev.themes, theme];

      const enableParticles = entry.particleOverlay !== 'none';

      return {
        ...prev,
        themes: nextThemes,
        activeThemeId: theme.id,
        effect: {
          ...prev.effect,
          pressEffectEnabled: true,
          pressEffect: entry.pressEffect,
          effect3d: entry.effect3d,
          toolbarOutline: {
            ...(prev.effect.toolbarOutline ?? {
              enabled: true,
              style: entry.outlineStyle,
              speed: 1,
              thicknessPx: 3,
              glowIntensity: 75,
              useCustomColors: false,
              primaryColor: theme.accentColor,
              secondaryColor: theme.specialKeyBgColor,
            }),
            enabled: true,
            style: entry.outlineStyle,
          },
          pandoraAnimated: enableParticles
            ? {
                ...(prev.effect.pandoraAnimated ?? DEFAULT_PANDORA_ANIMATED_CONFIG),
                enabled: true,
                presetId: entry.id,
                particleOverlay: entry.particleOverlay,
                keyShimmerWave: true,
                borderPulse: true,
              }
            : {
                ...(prev.effect.pandoraAnimated ?? DEFAULT_PANDORA_ANIMATED_CONFIG),
                enabled: false,
                particleOverlay: 'none',
              },
        },
      };
    });

    setPreviewState({
      open: true,
      theme,
      particleOverlay: entry.particleOverlay,
      modeLabel: `${entry.subCategoryLabel} · ${entry.modeTag}`,
      subtitle: 'থিমটি অ্যাপ্লাই হয়েছে — ফুল-স্ক্রিনে টাইপ করে পরীক্ষা করুন',
      alreadyApplied: true,
      entry,
    });
  };

  const openPandoraAnimatedFullScreen = () => {
    const activeTheme = state.themes.find((t) => t.id === state.activeThemeId) || state.themes[0];
    const preset = PANDORA_ANIMATED_PRESETS.find(
      (p) => p.id === state.effect.pandoraAnimated?.presetId
    );
    setPreviewState({
      open: true,
      theme: activeTheme,
      particleOverlay: state.effect.pandoraAnimated?.particleOverlay ?? preset?.particleOverlay ?? 'aurora_ribbon',
      modeLabel: `Pandora Animated · ${preset?.name || 'Live World'}`,
      subtitle: 'বর্তমান Pandora Animated সেটআপ ফুল-স্ক্রিনে পরীক্ষা করুন',
      alreadyApplied: true,
    });
  };

  const toggleClassicFavorite = (themeId: string) => {
    onUpdateState((prev) => ({
      ...prev,
      themes: prev.themes.map((t) =>
        t.id === themeId ? { ...t, isFavorite: !t.isFavorite } : t
      ),
    }));
  };

  return (
    <div className="space-y-4">
      {/* Header Banner */}
      <div
        className="rounded-2xl border border-white/80 p-4 sm:p-5 text-white shadow-lg relative overflow-hidden"
        style={{
          background: `linear-gradient(135deg, ${activeCategoryDef.accentFrom} 0%, #0F172A 58%, ${activeCategoryDef.accentTo} 100%)`,
        }}
      >
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold text-white/85">
              <Store className="w-4 h-4" />
              <span>TalGol themeStore · {activeCategoryDef.label}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight mt-0.5">
              {activeCategoryDef.emoji} TalGol themeStore
            </h1>
            <p className="text-xs sm:text-sm text-white/85 mt-1">{activeCategoryDef.bnDesc}</p>
          </div>

          <div className="relative min-w-[200px] sm:w-64">
            <Search className="w-4 h-4 text-slate-300 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search themes..."
              className="w-full min-h-[40px] pl-9 pr-3 rounded-xl bg-white/15 border border-white/25 text-xs sm:text-sm text-white placeholder-white/65 focus:outline-none focus:bg-white/20 focus:border-white/60"
            />
          </div>
        </div>
      </div>

      {/* Horizontally Scrollable 7 Top Categories */}
      <div className="bg-white border border-slate-200 rounded-2xl p-2.5 shadow-sm">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          {THEME_STORE_TOP_CATEGORIES.map((cat) => {
            const active = selectedTopCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectTopCategory(cat.id)}
                style={
                  active
                    ? {
                        background: `linear-gradient(135deg, ${cat.accentFrom}, ${cat.accentTo})`,
                      }
                    : undefined
                }
                className={`shrink-0 whitespace-nowrap min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all ${
                  active
                    ? 'text-white shadow-md scale-[1.01]'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Sub-Category Horizontal Selector & Mode Filter for Nature, Animated, 3D, Colorful */}
      {subCategoriesForActiveTop.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl p-3 space-y-2.5 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800">
              Sub-Category নির্বাচন করুন ({subCategoriesForActiveTop.length}টি)
            </span>
            {selectedTopCategory !== 'animated' && (
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {(['all', 'Static', 'Animated', '3D'] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setModeFilter(m)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 ${
                      modeFilter === m
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {m === 'all' ? 'All Modes' : m}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedSubCategory('all')}
              className={`shrink-0 whitespace-nowrap min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors ${
                selectedSubCategory === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              All ({filteredCatalogEntries.length})
            </button>
            {subCategoriesForActiveTop.map((sub) => {
              const active = selectedSubCategory === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubCategory(sub.id)}
                  className={`shrink-0 whitespace-nowrap min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                    active
                      ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== CATEGORY 1: POPULAR (EMPTY) ==================== */}
      {selectedTopCategory === 'popular' && (
        <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto text-2xl">
            🔥
          </div>
          <h3 className="text-base font-bold text-slate-900">Popular Themes</h3>
          <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
            এই ক্যাটাগরিটি বর্তমানে খালি রয়েছে। অনুগ্রহ করে উপরের{' '}
            <span className="font-semibold text-slate-700">
              Pandora classic, Pandora animated, Nature, Animated, 3D
            </span>{' '}
            অথবা <span className="font-semibold text-slate-700">Colorful</span> ক্যাটাগরি থেকে পছন্দের থিম ব্রাউজ ও অ্যাপ্লাই করুন।
          </p>
        </div>
      )}

      {/* ==================== CATEGORY 2: PANDORA CLASSIC ==================== */}
      {selectedTopCategory === 'pandora_classic' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-2xl p-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'all', label: `All (${state.themes.length})` },
                  { id: 'theme_tab', label: 'Theme Tab' },
                  { id: 'pandora', label: 'Pandora Schemes' },
                  { id: 'favorites', label: 'Favorites' },
                  { id: 'custom', label: 'Custom' },
                ] as Array<{ id: PandoraClassicFilter; label: string }>
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setPandoraFilter(f.id)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    pandoraFilter === f.id
                      ? 'bg-teal-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigateTab('pandora')}
              className="text-xs font-semibold text-teal-700 hover:underline whitespace-nowrap shrink-0"
            >
              Open Pandora Tab →
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {pandoraClassicThemes.map((theme) => {
              const isActive = state.activeThemeId === theme.id;
              return (
                <div
                  key={theme.id}
                  className={`bg-white border rounded-2xl p-4 space-y-3 transition-all ${
                    isActive
                      ? 'border-teal-600 ring-2 ring-teal-500/20 shadow-md'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <PandoraMiniCardShowcase
                    theme={theme}
                    onOpenPreview={() =>
                      setPreviewState({
                        open: true,
                        theme,
                        particleOverlay: 'none',
                        modeLabel: theme.themeVariant ? 'Pandora Scheme' : 'Theme Vault',
                        subtitle: 'অ্যাপ্লাই করার আগে ফুল-স্ক্রিনে টাইপ করে পরীক্ষা করুন',
                        alreadyApplied: isActive,
                      })
                    }
                  />

                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 truncate">{theme.name}</h3>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        {theme.themeVariant ? 'Pandora Scheme' : 'Theme Vault'} · {theme.source}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleClassicFavorite(theme.id)}
                      className={`p-2 rounded-xl border min-w-[38px] min-h-[38px] flex items-center justify-center shrink-0 ${
                        theme.isFavorite
                          ? 'bg-rose-50 border-rose-200 text-rose-600'
                          : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-rose-500'
                      }`}
                      title="Favorite"
                    >
                      <Heart className={`w-4 h-4 ${theme.isFavorite ? 'fill-rose-500' : ''}`} />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewState({
                          open: true,
                          theme,
                          particleOverlay: 'none',
                          modeLabel: theme.themeVariant ? 'Pandora Scheme' : 'Theme Vault',
                          subtitle: 'অ্যাপ্লাই করার আগে ফুল-স্ক্রিনে টাইপ করে পরীক্ষা করুন',
                          alreadyApplied: isActive,
                        })
                      }
                      className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      Preview &amp; Test
                    </button>
                    <button
                      type="button"
                      onClick={() => applyClassicThemeAndOpenFullscreen(theme)}
                      className={`flex-1 min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                        isActive
                          ? 'bg-teal-600 text-white'
                          : 'bg-slate-900 hover:bg-slate-800 text-white'
                      }`}
                    >
                      {isActive ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          Applied · View
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5" />
                          Apply
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ==================== CATEGORY 3: PANDORA ANIMATED ==================== */}
      {selectedTopCategory === 'pandora_animated' && (
        <div className="space-y-4">
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Wand2 className="w-4 h-4 text-violet-600" />
                Pandora Animated Studio &amp; Full-Screen Preview
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                যেকোনো লিভিং ওয়ার্ল্ড বেছে নিন এবং ফুল-স্ক্রিনে লাইভ টাইপ করে দেখুন
              </p>
            </div>
            <button
              type="button"
              onClick={openPandoraAnimatedFullScreen}
              className="min-h-[42px] px-4 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold inline-flex items-center gap-1.5 shadow-sm"
            >
              <Eye className="w-4 h-4" />
              Full-Screen Live Preview
            </button>
          </div>

          <PandoraAnimatedTab state={state} onUpdateState={onUpdateState} />
        </div>
      )}

      {/* ==================== CATEGORIES 4-7: NATURE / ANIMATED / 3D / COLORFUL ==================== */}
      {(selectedTopCategory === 'nature' ||
        selectedTopCategory === 'animated' ||
        selectedTopCategory === '3d' ||
        selectedTopCategory === 'colorful') && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1 text-xs text-slate-600 font-medium">
            <span>
              মোট {filteredCatalogEntries.length}টি থিম পাওয়া গেছে
            </span>
            <span>কার্ডে ট্যাপ করে আগে পরীক্ষা করুন অথবা সরাসরি Apply করুন</span>
          </div>

          {filteredCatalogEntries.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-2xl p-8 text-center text-sm text-slate-500">
              এই ফিল্টারে কোনো থিম পাওয়া যায়নি। সার্চ বা সাব-ক্যাটাগরি পরিবর্তন করে দেখুন।
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {filteredCatalogEntries.map((entry) => {
                const isActive = state.activeThemeId === entry.theme.id;
                return (
                  <div
                    key={entry.id}
                    className={`bg-white border rounded-2xl p-4 space-y-3 transition-all ${
                      isActive
                        ? 'border-teal-600 ring-2 ring-teal-500/20 shadow-md'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <PandoraMiniCardShowcase
                      theme={entry.theme}
                      particleOverlay={entry.particleOverlay}
                      onOpenPreview={() =>
                        setPreviewState({
                          open: true,
                          theme: entry.theme,
                          particleOverlay: entry.particleOverlay,
                          modeLabel: `${entry.subCategoryLabel} · ${entry.modeTag}`,
                          subtitle: entry.subtitle,
                          alreadyApplied: isActive,
                          entry,
                        })
                      }
                    />

                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-slate-900 truncate">
                          {entry.theme.name}
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {entry.subCategoryLabel} · {entry.modeTag}
                        </p>
                      </div>
                      <span className="text-[11px] font-bold text-slate-700 shrink-0">
                        {entry.modeTag}
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewState({
                            open: true,
                            theme: entry.theme,
                            particleOverlay: entry.particleOverlay,
                            modeLabel: `${entry.subCategoryLabel} · ${entry.modeTag}`,
                            subtitle: entry.subtitle,
                            alreadyApplied: isActive,
                            entry,
                          })
                        }
                        className="flex-1 min-h-[42px] px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Preview &amp; Test
                      </button>
                      <button
                        type="button"
                        onClick={() => applyStoreEntryAndOpenFullscreen(entry)}
                        className={`flex-1 min-h-[42px] px-3 py-2 rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors ${
                          isActive
                            ? 'bg-teal-600 text-white'
                            : 'bg-slate-900 hover:bg-slate-800 text-white'
                        }`}
                      >
                        {isActive ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Applied · View
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            Apply
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Full-Screen Preview & Test Modal (Before & After Apply) */}
      <ThemeStoreFullScreenPreview
        open={previewState.open}
        theme={previewState.theme}
        particleOverlay={previewState.particleOverlay}
        modeLabel={previewState.modeLabel}
        subtitle={previewState.subtitle}
        alreadyApplied={previewState.alreadyApplied}
        state={state}
        activePreviewLayoutId={activePreviewLayoutId}
        onApply={() => {
          if (previewState.entry) {
            applyStoreEntryAndOpenFullscreen(previewState.entry);
          } else if (previewState.theme) {
            applyClassicThemeAndOpenFullscreen(previewState.theme);
          }
        }}
        onClose={() => setPreviewState((prev) => ({ ...prev, open: false }))}
      />
    </div>
  );
};
