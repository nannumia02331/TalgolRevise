import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  ClipboardCopy,
  ClipboardPaste,
  Download,
  Heart,
  Layers,
  PackageCheck,
  Plus,
  RotateCcw,
  Store,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import { PLAYSTORE_THEME_PACKS, PlayStoreThemePack } from '../../data/defaultData';
import {
  BackdropPatternType,
  BackgroundMediaType,
  KeyboardLayout,
  KeyboardTheme,
  KeyShapeType,
  KeyVisualStyle,
  LayoutBackgroundConfig,
  LiveWallpaperPreset,
  SuggestionAnimationType,
  SuggestionIconStyle,
  TalGolState,
} from '../../types/keyboard';
import { parseCustomCss } from '../../utils/cssParser';
import {
  BUILT_IN_KEY_FONT_OPTIONS,
  deleteFontDataFromIdb,
  parseFontUploadFiles,
  registerAndInjectCustomFonts,
  resolveKeyFontFamily,
} from '../../utils/fontManager';
import { getKeyImageObjectStyle, KEY_IMAGE_SCALE_OPTIONS } from '../../utils/keyImageScale';
import { getKeyShapeStylePatch } from '../../utils/keyShapes';
import { parseExternalPlayStoreTheme } from '../../utils/playStoreThemeBridge';
import { downloadJsonFile, fileToDataUrl } from '../../utils/storage';
import { ThemeBackgroundLayer } from '../ThemeBackgroundLayer';
import { getThemeVariantKeyOverride, sampleNeonSpectrum, SchemeMotifStickerSvg } from '../ThemeVariantRenderers';
import { KeyShapeAndPopupSection } from './KeyShapeAndPopupSection';

interface ThemeTabProps {
  state: TalGolState;
  activePreviewLayoutId: string;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

type ThemeSubMenu = 'ready' | 'favorite' | 'custom' | 'playstore';
type KeySelectionMode = 'all' | 'special' | 'single' | 'multi';

const QUICK_SWATCHES = [
  '#0F172A',
  '#1E293B',
  '#0D9488',
  '#059669',
  '#0284C7',
  '#D97706',
  '#DC2626',
  '#7C3AED',
  '#FFFFFF',
  '#F1F5F9',
];

function toHexForColorInput(color: string | undefined, fallback = '#1E293B'): string {
  if (!color) return fallback;
  if (/^#[0-9a-fA-F]{6}$/.test(color)) return color;
  if (/^#[0-9a-fA-F]{3}$/.test(color)) {
    return `#${color[1]}${color[1]}${color[2]}${color[2]}${color[3]}${color[3]}`;
  }
  const rgbaMatch = color.match(/rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/i);
  if (rgbaMatch) {
    const r = Math.min(255, Number(rgbaMatch[1])).toString(16).padStart(2, '0');
    const g = Math.min(255, Number(rgbaMatch[2])).toString(16).padStart(2, '0');
    const b = Math.min(255, Number(rgbaMatch[3])).toString(16).padStart(2, '0');
    return `#${r}${g}${b}`;
  }
  return fallback;
}

export const ThemeTab: React.FC<ThemeTabProps> = ({
  state,
  activePreviewLayoutId,
  onUpdateState,
}) => {
  const [subMenu, setSubMenu] = useState<ThemeSubMenu>('ready');
  const activeTheme = state.themes.find((t) => t.id === state.activeThemeId) || state.themes[0];
  const activeLayout: KeyboardLayout =
    state.layouts.find((l) => l.id === activePreviewLayoutId) || state.layouts[0];

  const [draftName, setDraftName] = useState(activeTheme.name);
  const [selectedLayoutKey, setSelectedLayoutKey] = useState<string>('default');
  const [selectionMode, setSelectionMode] = useState<KeySelectionMode>('single');
  const [selectedKeyIds, setSelectedKeyIds] = useState<string[]>(() => {
    const firstKey = activeLayout.rows[0]?.keys[0]?.id;
    return firstKey ? [firstKey] : [];
  });
  const [copiedKeyStyle, setCopiedKeyStyle] = useState<Partial<KeyVisualStyle> | null>(null);
  const [playStorePackageInput, setPlayStorePackageInput] = useState('');
  const [autoAdaptPlayStore, setAutoAdaptPlayStore] = useState(true);
  const [banner, setBanner] = useState<string | null>(null);

  const bgFileRef = useRef<HTMLInputElement | null>(null);
  const keyImgRef = useRef<HTMLInputElement | null>(null);
  const keyFontFileRef = useRef<HTMLInputElement | null>(null);
  const sugMediaRef = useRef<HTMLInputElement | null>(null);
  const importThemeRef = useRef<HTMLInputElement | null>(null);
  const playStoreFileRef = useRef<HTMLInputElement | null>(null);

  // Sync draftName when active theme switches externally
  useEffect(() => {
    setDraftName(activeTheme.name);
  }, [activeTheme.id, activeTheme.name]);

  // Ensure selectedKeyIds stays valid if user switches layout
  useEffect(() => {
    const allIds = new Set(activeLayout.rows.flatMap((r) => r.keys.map((k) => k.id)));
    const valid = selectedKeyIds.filter((id) => allIds.has(id));
    if (valid.length === 0) {
      const first = activeLayout.rows[0]?.keys[0]?.id;
      if (first) setSelectedKeyIds([first]);
    }
  }, [activeLayout, selectedKeyIds]);

  const flash = (msg: string) => {
    setBanner(msg);
    window.setTimeout(() => setBanner((c) => (c === msg ? null : c)), 2500);
  };

  /**
   * Live-mutates the active theme in global state immediately so every single color,
   * gradient, shadow, radius, size, image, or CSS tweak appears instantaneously on
   * both the Theme Studio key preview and the Live Keyboard Emulator!
   * If the active theme is a readymade/Play Store preset, forks a live custom copy seamlessly.
   */
  const mutateLiveTheme = (transformer: (theme: KeyboardTheme) => KeyboardTheme) => {
    onUpdateState((prev) => {
      const current = prev.themes.find((t) => t.id === prev.activeThemeId) || prev.themes[0];
      if (current.source === 'custom') {
        const updated = transformer({
          ...current,
          perKeyStyles: current.perKeyStyles ?? {},
        });
        return {
          ...prev,
          themes: prev.themes.map((t) => (t.id === current.id ? updated : t)),
        };
      }

      // Fork a live custom working theme from the selected ready/playstore theme
      const forkedName =
        draftName && draftName !== current.name
          ? draftName
          : `${current.name} Custom`;
      const forkedBase: KeyboardTheme = {
        ...current,
        id: `theme-custom-${Date.now()}`,
        name: forkedName,
        source: 'custom',
        perKeyStyles: { ...(current.perKeyStyles ?? {}) },
      };
      const updated = transformer(forkedBase);
      return {
        ...prev,
        themes: [...prev.themes, updated],
        activeThemeId: updated.id,
      };
    });
  };

  const filteredThemes = state.themes.filter((t) => {
    if (subMenu === 'ready') return t.source === 'ready';
    if (subMenu === 'favorite') return t.isFavorite;
    if (subMenu === 'playstore') return t.source === 'playstore';
    return t.source === 'custom';
  });

  const applyTheme = (theme: KeyboardTheme) => {
    onUpdateState((prev) => ({
      ...prev,
      activeThemeId: theme.id,
    }));
    setDraftName(theme.name);
    flash(`Applied theme "${theme.name}"`);
  };

  const toggleFavorite = (themeId: string) => {
    onUpdateState((prev) => ({
      ...prev,
      themes: prev.themes.map((t) => (t.id === themeId ? { ...t, isFavorite: !t.isFavorite } : t)),
    }));
  };

  const installAndApplyPlayStorePack = (pack: PlayStoreThemePack) => {
    onUpdateState((prev) => {
      const exists = prev.themes.some(
        (t) => t.externalPackageId === pack.packageId || t.id === pack.theme.id
      );
      const nextThemes = exists
        ? prev.themes
        : [...prev.themes, { ...pack.theme, perKeyStyles: pack.theme.perKeyStyles ?? {} }];
      return {
        ...prev,
        themes: nextThemes,
        activeThemeId: pack.theme.id,
      };
    });
    setDraftName(pack.theme.name);
    flash(`Activated Play Store theme "${pack.title}" (${pack.packageId})`);
  };

  const handleInstallPlayStoreByPackageId = () => {
    const pkg = playStorePackageInput.trim();
    if (!pkg) return;
    const matched = PLAYSTORE_THEME_PACKS.find(
      (p) => p.packageId.toLowerCase() === pkg.toLowerCase()
    );
    if (matched) {
      installAndApplyPlayStorePack(matched);
      setPlayStorePackageInput('');
      return;
    }

    let hash = 0;
    for (let i = 0; i < pkg.length; i++) {
      hash = (hash * 31 + pkg.charCodeAt(i)) % 360;
    }
    const hue = Math.abs(hash);
    const shortName = pkg.split('.').pop() || 'PlayStore Theme';
    const bridged: KeyboardTheme = {
      id: `ps-pkg-${Date.now()}`,
      name: `${shortName.charAt(0).toUpperCase() + shortName.slice(1)} (Play Store)`,
      source: 'playstore',
      externalPackageId: pkg,
      isFavorite: false,
      defaultBackground: {
        type: 'gradient',
        solidColor: `hsl(${hue}, 32%, 13%)`,
        gradientFrom: `hsl(${hue}, 38%, 16%)`,
        gradientTo: `hsl(${(hue + 28) % 360}, 40%, 10%)`,
        gradientAngle: 145,
      },
      perLayoutBackgrounds: {},
      perKeyStyles: {},
      keyStyle: {
        backgroundColor: `hsl(${hue}, 26%, 24%)`,
        textColor: '#F8FAFC',
        cornerRadius: 10,
        fontSize: 16,
        shadowColor: '#020617',
        shadowRadius: 4,
        textShadowColor: '#000000',
        textShadowRadius: 0,
        glossy: true,
        keyDepth3dPx: 3,
        keyDepthColor: `hsl(${hue}, 30%, 14%)`,
        customCss: '',
      },
      specialKeyBgColor: `hsl(${hue}, 62%, 42%)`,
      specialKeyTextColor: '#FFFFFF',
      accentColor: `hsl(${hue}, 70%, 50%)`,
      suggestionBar: {
        backgroundColor: `hsl(${hue}, 35%, 10%)`,
        textColor: '#F1F5F9',
        animation: 'shimmer',
        iconStyle: 'duotone',
        mediaType: 'none',
      },
    };
    onUpdateState((prev) => ({
      ...prev,
      themes: [...prev.themes, bridged],
      activeThemeId: bridged.id,
    }));
    setDraftName(bridged.name);
    setPlayStorePackageInput('');
    flash(`Bridged & activated Play Store package: ${pkg}`);
  };

  const handleUploadExternalThemePackage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseExternalPlayStoreTheme(text, file.name);
      if (!parsed) {
        flash('Unsupported external theme file format');
        return;
      }
      onUpdateState((prev) => ({
        ...prev,
        themes: [...prev.themes, parsed],
        activeThemeId: parsed.id,
      }));
      setDraftName(parsed.name);
      setSubMenu('playstore');
      flash(`Imported Play Store theme "${parsed.name}"`);
    } catch {
      flash('Could not read external theme package');
    } finally {
      e.target.value = '';
    }
  };

  const activeBgConfig: LayoutBackgroundConfig =
    selectedLayoutKey === 'default'
      ? activeTheme.defaultBackground
      : activeTheme.perLayoutBackgrounds[selectedLayoutKey] || activeTheme.defaultBackground;

  const updateActiveBgConfig = (patch: Partial<LayoutBackgroundConfig>) => {
    mutateLiveTheme((t) => {
      const currentBg =
        selectedLayoutKey === 'default'
          ? t.defaultBackground
          : t.perLayoutBackgrounds[selectedLayoutKey] || t.defaultBackground;
      const merged: LayoutBackgroundConfig = { ...currentBg, ...patch };
      if (selectedLayoutKey === 'default') {
        return { ...t, defaultBackground: merged };
      }
      return {
        ...t,
        perLayoutBackgrounds: { ...t.perLayoutBackgrounds, [selectedLayoutKey]: merged },
      };
    });
  };

  const primaryKeyId = selectedKeyIds[0];
  const primaryKeyObj = activeLayout.rows
    .flatMap((r) => r.keys)
    .find((k) => k.id === primaryKeyId);

  const currentKeyOverride =
    selectionMode === 'single' || selectionMode === 'multi'
      ? primaryKeyId
        ? activeTheme.perKeyStyles?.[primaryKeyId]
        : undefined
      : undefined;

  const resolvedTargetKeyStyle: KeyVisualStyle =
    selectionMode === 'special'
      ? {
          ...activeTheme.keyStyle,
          backgroundColor: activeTheme.specialKeyBgColor,
          textColor: activeTheme.specialKeyTextColor,
        }
      : {
          ...activeTheme.keyStyle,
          ...(currentKeyOverride || {}),
        };

  const updateTargetKeyStyle = (patch: Partial<KeyVisualStyle>) => {
    if (selectionMode === 'all') {
      mutateLiveTheme((t) => ({
        ...t,
        keyStyle: { ...t.keyStyle, ...patch },
      }));
      return;
    }

    if (selectionMode === 'special') {
      mutateLiveTheme((t) => {
        const nextSpecialBg = patch.backgroundColor ?? t.specialKeyBgColor;
        const nextSpecialText = patch.textColor ?? t.specialKeyTextColor;
        const specialKeys = activeLayout.rows
          .flatMap((r) => r.keys)
          .filter((k) => k.role && k.role !== 'char');
        const nextPerKey = { ...(t.perKeyStyles ?? {}) };
        for (const sk of specialKeys) {
          nextPerKey[sk.id] = { ...(nextPerKey[sk.id] ?? {}), ...patch };
        }
        return {
          ...t,
          specialKeyBgColor: nextSpecialBg,
          specialKeyTextColor: nextSpecialText,
          perKeyStyles: nextPerKey,
        };
      });
      return;
    }

    // Single or Multi individual key selection
    const targets = selectedKeyIds;
    if (targets.length === 0) return;

    mutateLiveTheme((t) => {
      const nextPerKey = { ...(t.perKeyStyles ?? {}) };
      for (const keyId of targets) {
        nextPerKey[keyId] = {
          ...(nextPerKey[keyId] ?? {}),
          ...patch,
        };
      }
      return {
        ...t,
        perKeyStyles: nextPerKey,
      };
    });
  };

  const handleKeyTileClick = (keyId: string) => {
    if (selectionMode === 'all' || selectionMode === 'special') {
      setSelectionMode('single');
      setSelectedKeyIds([keyId]);
      return;
    }
    if (selectionMode === 'single') {
      setSelectedKeyIds([keyId]);
    } else {
      setSelectedKeyIds((prev) =>
        prev.includes(keyId)
          ? prev.length > 1
            ? prev.filter((id) => id !== keyId)
            : prev
          : [...prev, keyId]
      );
    }
  };

  const resetSelectedKeysStyle = () => {
    if (selectionMode === 'all') return;
    mutateLiveTheme((t) => {
      const copy = { ...(t.perKeyStyles ?? {}) };
      for (const id of selectedKeyIds) {
        delete copy[id];
      }
      return { ...t, perKeyStyles: copy };
    });
    flash('Reset selected key(s) to theme default');
  };

  const resetAllPerKeyStyles = () => {
    mutateLiveTheme((t) => ({ ...t, perKeyStyles: {} }));
    flash('Cleared all individual key overrides');
  };

  const handleCopyKeyStyle = () => {
    if (!primaryKeyId) return;
    const styleToCopy: Partial<KeyVisualStyle> = {
      ...(activeTheme.perKeyStyles?.[primaryKeyId] ?? resolvedTargetKeyStyle),
    };
    setCopiedKeyStyle(styleToCopy);
    flash(`Copied style from "${primaryKeyObj?.label ?? 'Key'}"`);
  };

  const handlePasteKeyStyle = () => {
    if (!copiedKeyStyle) return;
    updateTargetKeyStyle(copiedKeyStyle);
    flash('Pasted style to selected key(s)');
  };

  const handleSaveNewSnapshot = () => {
    const cleanName = draftName.trim() || `TalGol Theme ${state.themes.length + 1}`;
    const saved: KeyboardTheme = {
      ...activeTheme,
      id: `theme-custom-${Date.now()}`,
      name: cleanName,
      source: 'custom',
      perKeyStyles: { ...(activeTheme.perKeyStyles ?? {}) },
    };
    onUpdateState((prev) => ({
      ...prev,
      themes: [...prev.themes, saved],
      activeThemeId: saved.id,
    }));
    setSubMenu('custom');
    flash(`Saved custom theme "${cleanName}"`);
  };

  const handleBgMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    const isVideo = file.type.startsWith('video/');
    const isGif = file.type === 'image/gif';
    updateActiveBgConfig({
      type: isVideo ? 'video' : isGif ? 'gif' : 'image',
      mediaUrl: dataUrl,
    });
    e.target.value = '';
  };

  const handleKeyImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    updateTargetKeyStyle({ keyImageUrl: dataUrl });
    flash('Applied image to selected key(s)');
    e.target.value = '';
  };

  const handleKeyFontUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    try {
      const parsed = await parseFontUploadFiles(files);
      if (parsed.length === 0) {
        flash('কোনো বৈধ .ttf, .otf, .woff বা .zip ফন্ট ফাইল পাওয়া যায়নি');
        return;
      }
      const nextFonts = [...(state.customFonts ?? []), ...parsed];
      await registerAndInjectCustomFonts(nextFonts);
      onUpdateState((prev) => ({
        ...prev,
        customFonts: [...(prev.customFonts ?? []), ...parsed],
      }));
      updateTargetKeyStyle({
        customFontId: parsed[0].id,
        customFontName: parsed[0].name,
        fontFamily: parsed[0].family,
      });
      flash(`Imported & applied font "${parsed[0].name}"`);
    } catch {
      flash('ফন্ট ফাইল ইমপোর্ট করা যায়নি');
    } finally {
      e.target.value = '';
    }
  };

  const handleSuggestionMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    const isVideo = file.type.startsWith('video/');
    mutateLiveTheme((t) => ({
      ...t,
      suggestionBar: {
        ...t.suggestionBar,
        mediaType: isVideo ? 'video' : 'gif',
        mediaUrl: dataUrl,
      },
    }));
    e.target.value = '';
  };

  const handleExportTheme = () => {
    const toExport = { ...activeTheme, name: draftName.trim() || activeTheme.name };
    downloadJsonFile(toExport, toExport.name || 'talgol_theme');
    flash(`Exported ${toExport.name}.json`);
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
        themes: [...prev.themes, imported],
        activeThemeId: imported.id,
      }));
      setDraftName(imported.name);
      setSubMenu('custom');
      flash(`Imported theme "${imported.name}"`);
    } catch {
      flash('Could not parse theme file');
    } finally {
      e.target.value = '';
    }
  };

  const targetDescription =
    selectionMode === 'all'
      ? 'All Keys (Theme Default)'
      : selectionMode === 'special'
      ? 'Special / Modifier Keys'
      : selectionMode === 'multi'
      ? `${selectedKeyIds.length} Selected Keys`
      : `Key "${primaryKeyObj?.label || primaryKeyObj?.singlePress || 'Key'}"`;

  const customPerKeyCount = Object.keys(activeTheme.perKeyStyles ?? {}).length;

  return (
    <div className="space-y-6">
      {/* 4 Theme Sub-Menus: Ready, Favorite, Custom, Play Store Packs */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'ready', label: 'Ready Theme' },
                { id: 'favorite', label: 'Favorite Theme' },
                { id: 'custom', label: 'Custom Theme' },
                { id: 'playstore', label: 'Play Store Themes' },
              ] as Array<{ id: ThemeSubMenu; label: string }>
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubMenu(tab.id)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                  subMenu === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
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
              Import JSON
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

        {banner && (
          <div className="text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 rounded-xl px-3.5 py-2 flex items-center gap-2">
            <Check className="w-4 h-4" />
            {banner}
          </div>
        )}

        {/* Play Store External Theme Compatibility Bridge */}
        {subMenu === 'playstore' ? (
          <div className="space-y-4">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                    <Store className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-sm font-bold text-slate-900">
                      Play Store Keyboard Theme Bridge
                    </div>
                    <div className="text-xs text-slate-500">
                      Use installed Play Store keyboard theme apps (.apk, colors.xml, theme JSON, or package ID)
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAutoAdaptPlayStore((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border ${
                    autoAdaptPlayStore
                      ? 'bg-teal-600 text-white border-teal-600'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  Auto-Adapt: {autoAdaptPlayStore ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={playStorePackageInput}
                  onChange={(e) => setPlayStorePackageInput(e.target.value)}
                  placeholder="Enter Play Store theme package ID (e.g. com.emoji.keyboard.theme.neon)"
                  className="flex-1 min-w-[220px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-mono-tabular"
                />
                <button
                  type="button"
                  onClick={handleInstallPlayStoreByPackageId}
                  className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
                >
                  Load Package
                </button>
                <button
                  type="button"
                  onClick={() => playStoreFileRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Import APK / XML / Theme Pack
                </button>
                <input
                  ref={playStoreFileRef}
                  type="file"
                  accept=".apk,.zip,.xml,.json"
                  onChange={handleUploadExternalThemePackage}
                  className="hidden"
                />
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-slate-700 mb-2">
                Detected Play Store Keyboard Theme Packs
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PLAYSTORE_THEME_PACKS.map((pack) => {
                  const isActive = state.activeThemeId === pack.theme.id;
                  return (
                    <div
                      key={pack.packageId}
                      className={`rounded-2xl border p-3.5 flex flex-col justify-between gap-3 ${
                        isActive ? 'border-teal-600 bg-teal-50/40' : 'border-slate-200 bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-slate-900 truncate">
                            {pack.title}
                          </div>
                          <div className="text-[11px] text-slate-500 truncate">{pack.publisher}</div>
                          <div className="text-[10px] text-slate-400 font-mono-tabular mt-0.5 truncate">
                            {pack.packageId}
                          </div>
                        </div>
                        <PackageCheck className="w-4 h-4 text-teal-600 shrink-0" />
                      </div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-500">{pack.compatibleFormat}</span>
                        <button
                          type="button"
                          onClick={() => installAndApplyPlayStorePack(pack)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
                            isActive
                              ? 'bg-teal-600 text-white'
                              : 'bg-slate-900 text-white hover:bg-slate-800'
                          }`}
                        >
                          {isActive ? 'Active' : 'Apply Pack'}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {filteredThemes.length > 0 && (
              <div>
                <div className="text-xs font-bold text-slate-700 mb-2">
                  Active &amp; Imported Play Store Themes
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {filteredThemes.map((theme) => {
                    const isSelected = theme.id === state.activeThemeId;
                    return (
                      <div
                        key={theme.id}
                        onClick={() => applyTheme(theme)}
                        className={`cursor-pointer rounded-2xl border overflow-hidden transition-all ${
                          isSelected ? 'border-teal-600 ring-2 ring-teal-500/20' : 'border-slate-200'
                        }`}
                      >
                        <div className="relative h-20 p-2 flex flex-col justify-end overflow-hidden">
                          <ThemeBackgroundLayer config={theme.defaultBackground} />
                          <div className="relative z-10 flex gap-1">
                            {['অ', 'ক', 'খ'].map((lbl) => (
                              <div
                                key={lbl}
                                className="flex-1 h-6 flex items-center justify-center text-[11px] font-semibold"
                                style={{
                                  backgroundColor: theme.keyStyle.backgroundColor,
                                  color: theme.keyStyle.textColor,
                                  borderRadius: `${Math.min(8, theme.keyStyle.cornerRadius)}px`,
                                }}
                              >
                                {lbl}
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="p-2.5 bg-white flex items-center justify-between text-xs font-bold text-slate-900">
                          <span className="truncate">{theme.name}</span>
                          <span className="text-[11px] font-normal text-teal-700">
                            {isSelected ? 'Active' : 'Use'}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : filteredThemes.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-slate-200 rounded-2xl text-xs text-slate-500">
            {subMenu === 'favorite'
              ? 'No favorite themes yet. Tap the heart icon on any theme to add it here.'
              : 'No custom themes saved yet. Edit any key or background below and click Save As Custom Theme.'}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {filteredThemes.map((theme) => {
              const isSelected = theme.id === state.activeThemeId;
              return (
                <div
                  key={theme.id}
                  onClick={() => applyTheme(theme)}
                  className={`cursor-pointer rounded-2xl border overflow-hidden transition-all ${
                    isSelected ? 'border-teal-600 ring-2 ring-teal-500/20' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="relative h-24 p-2.5 flex flex-col justify-end overflow-hidden">
                    <ThemeBackgroundLayer config={theme.defaultBackground} />
                    <div className="relative z-10 flex gap-1">
                      {['অ', 'ক', 'খ', 'Space'].map((lbl, chipIdx) => {
                        const neonHex = sampleNeonSpectrum((chipIdx + 0.5) / 4);
                        const isSpaceChip = lbl === 'Space';
                        return (
                          <div
                            key={lbl}
                            className="flex-1 h-7 flex items-center justify-center text-[11px] font-semibold"
                            style={
                              theme.themeVariant === 'neon_rgb_edge'
                                ? {
                                    backgroundColor: '#09090D',
                                    color: '#FFFFFF',
                                    borderRadius: `${Math.min(10, theme.keyStyle.cornerRadius)}px`,
                                    border: `1.5px solid ${neonHex}`,
                                    boxShadow: `0 0 6px ${neonHex}66`,
                                  }
                                : {
                                    backgroundColor:
                                      theme.themeVariant === 'capybara_cream' && isSpaceChip
                                        ? '#CE976E'
                                        : theme.keyStyle.backgroundColor,
                                    color:
                                      theme.themeVariant === 'capybara_cream' && isSpaceChip
                                        ? '#FFFFFF'
                                        : theme.keyStyle.textColor,
                                    borderRadius: `${Math.min(10, theme.keyStyle.cornerRadius)}px`,
                                    border: theme.keyStyle.borderWidth
                                      ? `${Math.min(1.5, theme.keyStyle.borderWidth)}px solid ${theme.keyStyle.borderColor || '#8D654A'}`
                                      : undefined,
                                  }
                            }
                          >
                            {theme.themeVariant &&
                            !theme.disableVariantStickers &&
                            isSpaceChip &&
                            [
                              'capybara_cream',
                              'arctic_igloo',
                              'purple_lanterns',
                              'pine_holiday',
                              'strawberry_bear',
                              'tropical_beach',
                              'daisy_meadow',
                              'omnom_frog',
                              'monster_pearl',
                              'lime_citrus',
                              'deep_space',
                              'rose_hearts',
                            ].includes(theme.themeVariant) ? (
                              <SchemeMotifStickerSvg
                                variant={theme.themeVariant}
                                role="space"
                                className="w-8 h-5"
                              />
                            ) : (
                              lbl
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="p-3 bg-white flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-bold text-slate-900 truncate">{theme.name}</div>
                      <div className="text-[11px] text-slate-500">
                        {isSelected ? 'Active' : theme.source}
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFavorite(theme.id);
                        }}
                        className={`p-1.5 rounded-lg ${
                          theme.isFavorite ? 'text-rose-500 bg-rose-50' : 'text-slate-400 hover:text-rose-500'
                        }`}
                        title="Toggle Favorite"
                      >
                        <Heart className={`w-3.5 h-3.5 ${theme.isFavorite ? 'fill-current' : ''}`} />
                      </button>
                      {theme.source === 'custom' && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onUpdateState((prev) => {
                              const remaining = prev.themes.filter((x) => x.id !== theme.id);
                              return {
                                ...prev,
                                themes: remaining,
                                activeThemeId:
                                  prev.activeThemeId === theme.id
                                    ? remaining[0]?.id ?? prev.activeThemeId
                                    : prev.activeThemeId,
                              };
                            });
                          }}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                          title="Delete Custom Theme"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Theme Design Section (Live Auto-Syncing Studio) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-slate-100">
          <div className="flex-1">
            <h2 className="text-base font-bold text-slate-900">
              Theme Design Studio (Live Sync)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Every change updates the active keyboard immediately — customize background per layout and style any key independently
            </p>
            <input
              type="text"
              value={draftName}
              onChange={(e) => {
                const val = e.target.value;
                setDraftName(val);
                if (activeTheme.source === 'custom') {
                  mutateLiveTheme((t) => ({ ...t, name: val }));
                }
              }}
              placeholder="Theme name"
              className="mt-3 w-full max-w-sm rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold"
            />
          </div>
          <button
            type="button"
            onClick={handleSaveNewSnapshot}
            className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Plus className="w-4 h-4" />
            Save As Custom Theme
          </button>
        </div>

        {/* 1. Per-Layout Independent Background */}
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-slate-900">1. Keyboard Background (Per Layout)</h3>
            <select
              value={selectedLayoutKey}
              onChange={(e) => setSelectedLayoutKey(e.target.value)}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold"
            >
              <option value="default">All Layouts (Default)</option>
              {state.layouts.map((lay) => (
                <option key={lay.id} value={lay.id}>
                  Only: {lay.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: 'solid', label: 'Solid Color' },
                { id: 'gradient', label: 'Gradient' },
                { id: 'image', label: 'Image' },
                { id: 'gif', label: 'GIF' },
                { id: 'video', label: 'Video' },
                { id: 'live_wallpaper', label: 'Live Wallpaper' },
                { id: 'animation', label: 'Animation' },
              ] as Array<{ id: BackgroundMediaType; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => updateActiveBgConfig({ type: opt.id })}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  activeBgConfig.type === opt.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <label>
              <span className="text-xs text-slate-600 block mb-1">Base / Solid Color</span>
              <input
                type="color"
                value={toHexForColorInput(activeBgConfig.solidColor, '#0F172A')}
                onChange={(e) => updateActiveBgConfig({ solidColor: e.target.value })}
                className="w-full h-9 rounded-lg border border-slate-200 cursor-pointer"
              />
            </label>
            <label>
              <span className="text-xs text-slate-600 block mb-1">Gradient From</span>
              <input
                type="color"
                value={toHexForColorInput(activeBgConfig.gradientFrom, '#0F172A')}
                onChange={(e) => updateActiveBgConfig({ gradientFrom: e.target.value })}
                className="w-full h-9 rounded-lg border border-slate-200 cursor-pointer"
              />
            </label>
            <label>
              <span className="text-xs text-slate-600 block mb-1">Gradient To</span>
              <input
                type="color"
                value={toHexForColorInput(activeBgConfig.gradientTo, '#1E293B')}
                onChange={(e) => updateActiveBgConfig({ gradientTo: e.target.value })}
                className="w-full h-9 rounded-lg border border-slate-200 cursor-pointer"
              />
            </label>

            <label className="sm:col-span-3">
              <span className="text-xs text-slate-600 block mb-1">Backdrop Pattern Overlay</span>
              <select
                value={activeBgConfig.backdropPattern ?? 'none'}
                onChange={(e) =>
                  updateActiveBgConfig({ backdropPattern: e.target.value as BackdropPatternType })
                }
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
              >
                <option value="none">None (Clean Color / Gradient)</option>
                <option value="snowflakes">Falling Snowflakes</option>
                <option value="polka_pink">Pastel Polka Dots</option>
                <option value="starlight">Twinkle Starlight</option>
                <option value="fireflies">Forest Fireflies</option>
                <option value="lucky_coins">Lucky Gold Coins</option>
                <option value="tropical_beach">Tropical Beach Horizon</option>
                <option value="cyber_grid">Synthwave Neon Grid</option>
                <option value="daisy_meadow">Daisy Flower Garden</option>
                <option value="plaid_red">Buffalo Plaid Flannel</option>
                <option value="omnom_green">Playful Lime Monster</option>
                <option value="scrapbook_pastel">Pastel K-Pop Scrapbook</option>
                <option value="petal_hearts">Rose Petals &amp; Hearts</option>
              </select>
            </label>

            {activeBgConfig.type === 'live_wallpaper' && (
              <label className="sm:col-span-3">
                <span className="text-xs text-slate-600 block mb-1">Live Wallpaper Preset</span>
                <select
                  value={activeBgConfig.livePreset ?? 'aurora_waves'}
                  onChange={(e) =>
                    updateActiveBgConfig({ livePreset: e.target.value as LiveWallpaperPreset })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
                >
                  <option value="aurora_waves">Aurora Waves</option>
                  <option value="floating_bokeh">Floating Bokeh</option>
                  <option value="matrix_rain">Bangla Matrix Rain</option>
                  <option value="starfield">Starfield</option>
                  <option value="ripple_grid">Ripple Dot Grid</option>
                </select>
              </label>
            )}

            {(activeBgConfig.type === 'image' ||
              activeBgConfig.type === 'gif' ||
              activeBgConfig.type === 'video') && (
              <div className="sm:col-span-3 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => bgFileRef.current?.click()}
                  className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
                >
                  Upload {activeBgConfig.type.toUpperCase()} File
                </button>
                <input
                  ref={bgFileRef}
                  type="file"
                  accept={activeBgConfig.type === 'video' ? 'video/*' : 'image/*'}
                  onChange={handleBgMediaUpload}
                  className="hidden"
                />
                <span className="text-xs text-slate-500">
                  {activeBgConfig.mediaUrl ? 'Media loaded' : 'Choose an image, GIF, or MP4/WebM video'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* 1B. Key Shape Gallery, Corner Radius & Popup / Sub-key Shapes + Popup Image */}
        <div className="pt-4 border-t border-slate-100">
          <KeyShapeAndPopupSection
            state={state}
            activeTheme={activeTheme}
            onSelectKeyShape={(shape: KeyShapeType, recommendedRadius: number) =>
              mutateLiveTheme((t) => ({
                ...t,
                keyShape: shape,
                keyStyle: {
                  ...t.keyStyle,
                  cornerRadius: recommendedRadius,
                },
              }))
            }
            onChangeCornerRadius={(radius: number) =>
              mutateLiveTheme((t) => ({
                ...t,
                keyStyle: {
                  ...t.keyStyle,
                  cornerRadius: radius,
                },
              }))
            }
            onUpdateState={onUpdateState}
          />
        </div>

        {/* 2. Interactive Per-Key Independent Styling & Modern Key Design */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                2. Per-Key Color &amp; Design · <span className="text-teal-700">{targetDescription}</span>
              </h3>
              <p className="text-xs text-slate-500">
                Tap any key on the preview board below to color, shape, add image, 3D bevel, custom CSS, or sound to that specific key
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {activeTheme.themeVariant && (
                <button
                  type="button"
                  onClick={() =>
                    mutateLiveTheme((t) => ({
                      ...t,
                      disableVariantStickers: !t.disableVariantStickers,
                    }))
                  }
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 border ${
                    !activeTheme.disableVariantStickers
                      ? 'bg-teal-50 text-teal-800 border-teal-300'
                      : 'bg-slate-100 text-slate-600 border-slate-200'
                  }`}
                  title="Toggle scheme preset mascot stickers & auto borders so manual key colors take over cleanly"
                >
                  Scheme Stickers: {!activeTheme.disableVariantStickers ? 'ON' : 'OFF'}
                </button>
              )}
              {(
                [
                  { id: 'single', label: 'Single Key' },
                  { id: 'multi', label: 'Multi-Select' },
                  { id: 'special', label: 'Special Keys' },
                  { id: 'all', label: 'All Keys' },
                ] as Array<{ id: KeySelectionMode; label: string }>
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectionMode(m.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                    selectionMode === m.id
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Copy / Paste / Reset Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyKeyStyle}
                className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 font-semibold text-slate-700 flex items-center gap-1"
              >
                <ClipboardCopy className="w-3.5 h-3.5" />
                Copy Key Style
              </button>
              {copiedKeyStyle && (
                <button
                  type="button"
                  onClick={handlePasteKeyStyle}
                  className="px-3 py-1.5 rounded-lg bg-teal-50 border border-teal-200 text-teal-800 font-semibold flex items-center gap-1"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  Paste to {selectionMode === 'all' ? 'All Keys' : 'Selected'}
                </button>
              )}
              {(selectionMode === 'single' || selectionMode === 'multi') && currentKeyOverride && (
                <button
                  type="button"
                  onClick={resetSelectedKeysStyle}
                  className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 font-semibold flex items-center gap-1"
                >
                  <RotateCcw className="w-3 h-3" />
                  Reset Key
                </button>
              )}
            </div>
            {customPerKeyCount > 0 && (
              <button
                type="button"
                onClick={resetAllPerKeyStyles}
                className="text-slate-500 hover:text-rose-600 font-medium flex items-center gap-1"
              >
                <Layers className="w-3.5 h-3.5" />
                Clear {customPerKeyCount} Key Overrides
              </button>
            )}
          </div>

          {/* WYSIWYG Interactive Key Picker Grid showing real live per-key colors, gradients, glossy, images & corners */}
          <div className="relative rounded-2xl p-3 space-y-1.5 overflow-hidden border border-slate-200">
            <ThemeBackgroundLayer config={activeBgConfig} />
            <div className="relative z-10 space-y-1.5">
              {activeLayout.rows.map((row, rIdx) => (
                <div key={row.id} className="flex gap-1">
                  {row.keys.map((k, kIdx) => {
                    const isSpecial = k.role && k.role !== 'char';
                    const keyOverride = activeTheme.perKeyStyles?.[k.id];
                    const merged = { ...activeTheme.keyStyle, ...(keyOverride ?? {}) };
                    const isSelected =
                      selectionMode === 'all' ||
                      (selectionMode === 'special' && isSpecial) ||
                      ((selectionMode === 'single' || selectionMode === 'multi') &&
                        selectedKeyIds.includes(k.id));

                    const tileBg =
                      isSpecial && !keyOverride?.backgroundColor
                        ? activeTheme.specialKeyBgColor
                        : merged.backgroundColor;
                    const tileFg =
                      isSpecial && !keyOverride?.textColor
                        ? activeTheme.specialKeyTextColor
                        : merged.textColor;
                    const tileBgImg = merged.keyImageUrl
                      ? merged.glossy
                        ? 'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 52%, rgba(0,0,0,0.1) 100%)'
                        : undefined
                      : merged.useGradient
                      ? `linear-gradient(${merged.gradientAngle ?? 145}deg, ${
                          merged.gradientFrom || tileBg
                        }, ${merged.gradientTo || activeTheme.accentColor})`
                      : merged.glossy
                      ? 'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 52%, rgba(0,0,0,0.1) 100%)'
                      : undefined;
                    const variantTile = getThemeVariantKeyOverride(
                      activeTheme,
                      k,
                      rIdx,
                      kIdx,
                      row.keys.length,
                      Boolean(merged.keyImageUrl),
                      false
                    );
                    const shapePatch = getKeyShapeStylePatch(
                      activeTheme.keyShape,
                      merged,
                      activeTheme.accentColor,
                      k,
                      false
                    );

                    return (
                      <button
                        key={k.id}
                        type="button"
                        onClick={() => handleKeyTileClick(k.id)}
                        style={{
                          flex: `${k.width ?? 1} 1 0%`,
                          backgroundColor: tileBg,
                          color: tileFg,
                          borderRadius: shapePatch.borderRadius,
                          clipPath: shapePatch.clipPath,
                          fontFamily: resolveKeyFontFamily(merged, state.customFonts),
                          fontWeight: merged.fontWeight ?? 600,
                          fontSize: `${Math.max(10, Math.min(18, Math.round((merged.fontSize || 16) * 0.78)))}px`,
                          backgroundImage: tileBgImg,
                          opacity: merged.opacity ?? 1,
                          border: merged.borderWidth
                            ? `${merged.borderWidth}px solid ${merged.borderColor || 'rgba(255,255,255,0.25)'}`
                            : shapePatch.borderOverride,
                          boxShadow: shapePatch.boxShadowExtra,
                          ...parseCustomCss(merged.customCss),
                          ...(variantTile?.stylePatch ?? {}),
                        }}
                        className={`relative h-10 overflow-hidden transition-all truncate px-1 ${
                          isSelected
                            ? 'ring-2 ring-teal-400 ring-offset-1 ring-offset-slate-900 scale-[1.03] z-10'
                            : 'opacity-90 hover:opacity-100'
                        }`}
                      >
                        {merged.keyImageUrl && (
                          <span className="absolute inset-0 rounded-[inherit] overflow-hidden pointer-events-none z-0">
                            <img
                              src={merged.keyImageUrl}
                              alt=""
                              style={getKeyImageObjectStyle(merged.keyImageScale)}
                              className="w-full h-full pointer-events-none select-none"
                            />
                          </span>
                        )}
                        {keyOverride && (
                          <span
                            className="absolute top-0.5 right-0.5 w-1.5 h-1.5 rounded-full bg-amber-400 z-20"
                            title="Customized key"
                          />
                        )}
                        <span className="relative z-10 truncate">{k.label || k.singlePress}</span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Quick Color Swatches + Colors & Hex Inputs */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-semibold text-slate-500 mr-1">
                Quick Key Color:
              </span>
              {QUICK_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() =>
                    updateTargetKeyStyle({
                      backgroundColor: hex,
                      textColor: hex === '#FFFFFF' || hex === '#F1F5F9' ? '#0F172A' : '#FFFFFF',
                    })
                  }
                  style={{ backgroundColor: hex }}
                  className="w-6 h-6 rounded-lg border border-slate-300 hover:scale-110 transition-transform"
                  title={`Apply ${hex}`}
                />
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div>
                <span className="text-xs text-slate-600 block mb-1">Key Background</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={toHexForColorInput(resolvedTargetKeyStyle.backgroundColor, '#1E293B')}
                    onChange={(e) => updateTargetKeyStyle({ backgroundColor: e.target.value })}
                    className="w-10 h-9 rounded-lg border border-slate-200 cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={resolvedTargetKeyStyle.backgroundColor}
                    onChange={(e) => updateTargetKeyStyle({ backgroundColor: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-mono-tabular"
                  />
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-600 block mb-1">Key Text Color</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={toHexForColorInput(resolvedTargetKeyStyle.textColor, '#FFFFFF')}
                    onChange={(e) => updateTargetKeyStyle({ textColor: e.target.value })}
                    className="w-10 h-9 rounded-lg border border-slate-200 cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={resolvedTargetKeyStyle.textColor}
                    onChange={(e) => updateTargetKeyStyle({ textColor: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-mono-tabular"
                  />
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-600 block mb-1">Key Shadow Color</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={toHexForColorInput(resolvedTargetKeyStyle.shadowColor, '#020617')}
                    onChange={(e) => updateTargetKeyStyle({ shadowColor: e.target.value })}
                    className="w-10 h-9 rounded-lg border border-slate-200 cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={resolvedTargetKeyStyle.shadowColor}
                    onChange={(e) => updateTargetKeyStyle({ shadowColor: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-mono-tabular"
                  />
                </div>
              </div>
              <div>
                <span className="text-xs text-slate-600 block mb-1">Text Shadow Color</span>
                <div className="flex items-center gap-1.5">
                  <input
                    type="color"
                    value={toHexForColorInput(resolvedTargetKeyStyle.textShadowColor, '#000000')}
                    onChange={(e) => updateTargetKeyStyle({ textShadowColor: e.target.value })}
                    className="w-10 h-9 rounded-lg border border-slate-200 cursor-pointer shrink-0"
                  />
                  <input
                    type="text"
                    value={resolvedTargetKeyStyle.textShadowColor}
                    onChange={(e) => updateTargetKeyStyle({ textShadowColor: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-mono-tabular"
                  />
                </div>
              </div>

              <label>
                <span className="text-xs text-slate-600 block mb-1">
                  Corner Radius ({resolvedTargetKeyStyle.cornerRadius}px)
                </span>
                <input
                  type="range"
                  min={0}
                  max={24}
                  value={resolvedTargetKeyStyle.cornerRadius}
                  onChange={(e) => updateTargetKeyStyle({ cornerRadius: Number(e.target.value) })}
                  className="w-full accent-teal-600"
                />
              </label>
              <label>
                <span className="text-xs text-slate-600 block mb-1">
                  Font Size ({resolvedTargetKeyStyle.fontSize}px)
                </span>
                <input
                  type="range"
                  min={10}
                  max={32}
                  value={resolvedTargetKeyStyle.fontSize}
                  onChange={(e) => updateTargetKeyStyle({ fontSize: Number(e.target.value) })}
                  className="w-full accent-teal-600"
                />
              </label>
              <label>
                <span className="text-xs text-slate-600 block mb-1">
                  Shadow Radius ({resolvedTargetKeyStyle.shadowRadius}px)
                </span>
                <input
                  type="range"
                  min={0}
                  max={18}
                  value={resolvedTargetKeyStyle.shadowRadius}
                  onChange={(e) => updateTargetKeyStyle({ shadowRadius: Number(e.target.value) })}
                  className="w-full accent-teal-600"
                />
              </label>
              <label>
                <span className="text-xs text-slate-600 block mb-1">
                  Text Shadow Radius ({resolvedTargetKeyStyle.textShadowRadius}px)
                </span>
                <input
                  type="range"
                  min={0}
                  max={12}
                  value={resolvedTargetKeyStyle.textShadowRadius}
                  onChange={(e) => updateTargetKeyStyle({ textShadowRadius: Number(e.target.value) })}
                  className="w-full accent-teal-600"
                />
              </label>
            </div>
          </div>

          {/* Custom Font (.ttf, .otf, .zip), Live Font Size Preview & Font Weight */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-teal-50 text-teal-700 flex items-center justify-center">
                  <Type className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">
                    Key Custom Font, Font Size Live Preview &amp; Font Weight
                  </div>
                  <div className="text-[11px] text-slate-500">
                    .ttf, .otf বা .zip ফন্ট ফাইল যোগ করুন ও ফন্ট সাইজ ও পুরুত্ব লাইভ দেখুন
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => keyFontFileRef.current?.click()}
                className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5 shrink-0"
              >
                <Upload className="w-3.5 h-3.5" />
                Upload Font (.ttf / .otf / .zip)
              </button>
              <input
                ref={keyFontFileRef}
                type="file"
                accept=".ttf,.otf,.woff,.woff2,.zip"
                multiple
                onChange={handleKeyFontUpload}
                className="hidden"
              />
            </div>

            {/* Live Typography Preview Card */}
            <div className="relative rounded-xl overflow-hidden border border-slate-200 p-3 flex flex-col gap-2">
              <ThemeBackgroundLayer config={activeBgConfig} />
              <div className="relative z-10 flex items-center justify-between text-[11px] text-white/90 font-medium drop-shadow">
                <span>Live Key Typography Preview</span>
                <span className="font-mono-tabular">
                  {resolvedTargetKeyStyle.fontSize}px · Weight {resolvedTargetKeyStyle.fontWeight ?? 500}
                </span>
              </div>
              <div className="relative z-10 flex items-center justify-center gap-2 py-1">
                {['অ', 'ক', 'A', 'a', 'Space'].map((sample) => (
                  <div
                    key={sample}
                    className={`flex items-center justify-center px-3 transition-all ${
                      sample === 'Space' ? 'min-w-[84px]' : 'min-w-[44px]'
                    }`}
                    style={{
                      height: '46px',
                      backgroundColor: resolvedTargetKeyStyle.backgroundColor,
                      color: resolvedTargetKeyStyle.textColor,
                      borderRadius: `${resolvedTargetKeyStyle.cornerRadius}px`,
                      fontFamily: resolveKeyFontFamily(resolvedTargetKeyStyle, state.customFonts),
                      fontSize: `${resolvedTargetKeyStyle.fontSize}px`,
                      fontWeight: resolvedTargetKeyStyle.fontWeight ?? 500,
                      border: resolvedTargetKeyStyle.borderWidth
                        ? `${resolvedTargetKeyStyle.borderWidth}px solid ${
                            resolvedTargetKeyStyle.borderColor || 'rgba(255,255,255,0.22)'
                          }`
                        : undefined,
                      boxShadow: `0 2px ${resolvedTargetKeyStyle.shadowRadius}px ${resolvedTargetKeyStyle.shadowColor}`,
                      textShadow:
                        resolvedTargetKeyStyle.textShadowRadius > 0
                          ? `0 1px ${resolvedTargetKeyStyle.textShadowRadius}px ${resolvedTargetKeyStyle.textShadowColor}`
                          : undefined,
                    }}
                  >
                    {sample}
                  </div>
                ))}
              </div>
            </div>

            {/* Font Selector + Size Slider + Font Weight Slider */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
              <label>
                <span className="text-[11px] text-slate-600 block mb-1">Select Key Font</span>
                <select
                  value={
                    resolvedTargetKeyStyle.customFontId
                      ? `custom:${resolvedTargetKeyStyle.customFontId}`
                      : resolvedTargetKeyStyle.fontFamily ?? ''
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val.startsWith('custom:')) {
                      const fontId = val.slice('custom:'.length);
                      const asset = (state.customFonts ?? []).find((f) => f.id === fontId);
                      if (asset) {
                        updateTargetKeyStyle({
                          customFontId: asset.id,
                          customFontName: asset.name,
                          fontFamily: asset.family,
                        });
                      }
                    } else {
                      updateTargetKeyStyle({
                        customFontId: undefined,
                        customFontName: undefined,
                        fontFamily: val,
                      });
                    }
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-800"
                >
                  {BUILT_IN_KEY_FONT_OPTIONS.map((opt) => (
                    <option key={opt.label} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                  {(state.customFonts ?? []).map((cf) => (
                    <option key={cf.id} value={`custom:${cf.id}`}>
                      Custom: {cf.name} (.{cf.format})
                    </option>
                  ))}
                </select>
              </label>

              <label>
                <span className="text-[11px] text-slate-600 block mb-1">
                  Live Font Size ({resolvedTargetKeyStyle.fontSize}px)
                </span>
                <input
                  type="range"
                  min={10}
                  max={32}
                  value={resolvedTargetKeyStyle.fontSize}
                  onChange={(e) => updateTargetKeyStyle({ fontSize: Number(e.target.value) })}
                  className="w-full accent-teal-600"
                />
              </label>

              <label>
                <span className="text-[11px] text-slate-600 block mb-1">
                  Font Weight ({resolvedTargetKeyStyle.fontWeight ?? 500})
                </span>
                <input
                  type="range"
                  min={100}
                  max={900}
                  step={100}
                  value={resolvedTargetKeyStyle.fontWeight ?? 500}
                  onChange={(e) => updateTargetKeyStyle({ fontWeight: Number(e.target.value) })}
                  className="w-full accent-teal-600"
                />
              </label>
            </div>

            {(state.customFonts ?? []).length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(state.customFonts ?? []).map((cf) => {
                  const isActiveFont = resolvedTargetKeyStyle.customFontId === cf.id;
                  return (
                    <div
                      key={cf.id}
                      className={`inline-flex items-center gap-1.5 pl-2.5 pr-1 py-1 rounded-lg border text-[11px] ${
                        isActiveFont
                          ? 'bg-teal-50 border-teal-500 text-teal-800 font-semibold'
                          : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          updateTargetKeyStyle({
                            customFontId: cf.id,
                            customFontName: cf.name,
                            fontFamily: cf.family,
                          })
                        }
                        className="truncate max-w-[140px]"
                      >
                        {cf.name} (.{cf.format})
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteFontDataFromIdb(cf.id);
                          onUpdateState((prev) => ({
                            ...prev,
                            customFonts: (prev.customFonts ?? []).filter((x) => x.id !== cf.id),
                          }));
                          if (isActiveFont) {
                            updateTargetKeyStyle({
                              customFontId: undefined,
                              customFontName: undefined,
                              fontFamily: '',
                            });
                          }
                        }}
                        className="p-0.5 text-slate-400 hover:text-rose-600"
                        title="Delete custom font"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Per-Key Height, Width, Vertical/Ventricle Gap, Horizontal Gap */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 border border-slate-200 rounded-xl p-3.5">
            <label>
              <span className="text-xs text-slate-600 block mb-1">Key Height (px)</span>
              <input
                type="number"
                min={26}
                max={110}
                placeholder="Auto"
                value={resolvedTargetKeyStyle.heightOverride ?? ''}
                onChange={(e) =>
                  updateTargetKeyStyle({
                    heightOverride: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono-tabular"
              />
            </label>
            <label>
              <span className="text-xs text-slate-600 block mb-1">Key Width (px)</span>
              <input
                type="number"
                min={20}
                max={260}
                placeholder="Auto"
                value={resolvedTargetKeyStyle.widthOverride ?? ''}
                onChange={(e) =>
                  updateTargetKeyStyle({
                    widthOverride: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono-tabular"
              />
            </label>
            <label>
              <span className="text-xs text-slate-600 block mb-1">Vertical / Ventricle Gap (px)</span>
              <input
                type="number"
                min={0}
                max={24}
                placeholder="Auto"
                value={resolvedTargetKeyStyle.verticalGapOverride ?? ''}
                onChange={(e) =>
                  updateTargetKeyStyle({
                    verticalGapOverride: e.target.value !== '' ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono-tabular"
              />
            </label>
            <label>
              <span className="text-xs text-slate-600 block mb-1">Horizontal Gap (px)</span>
              <input
                type="number"
                min={0}
                max={24}
                placeholder="Auto"
                value={resolvedTargetKeyStyle.horizontalGapOverride ?? ''}
                onChange={(e) =>
                  updateTargetKeyStyle({
                    horizontalGapOverride: e.target.value !== '' ? Number(e.target.value) : undefined,
                  })
                }
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-mono-tabular"
              />
            </label>
          </div>

          {/* Modern Key Design: Gradient, Glassmorphism, 3D Keycap Lip, Opacity, Font Weight */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-slate-800">
                Modern Key Design (Gradient, Glass Blur, 3D Bevel, Opacity, Typography)
              </span>
              <button
                type="button"
                onClick={() =>
                  updateTargetKeyStyle({ useGradient: !resolvedTargetKeyStyle.useGradient })
                }
                className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                  resolvedTargetKeyStyle.useGradient
                    ? 'bg-teal-600 text-white'
                    : 'bg-white border border-slate-200 text-slate-600'
                }`}
              >
                Key Gradient: {resolvedTargetKeyStyle.useGradient ? 'ON' : 'OFF'}
              </button>
            </div>

            {resolvedTargetKeyStyle.useGradient && (
              <div className="grid grid-cols-3 gap-2.5">
                <label>
                  <span className="text-[11px] text-slate-600 block mb-1">Gradient Start</span>
                  <input
                    type="color"
                    value={toHexForColorInput(resolvedTargetKeyStyle.gradientFrom, '#0F766E')}
                    onChange={(e) => updateTargetKeyStyle({ gradientFrom: e.target.value })}
                    className="w-full h-8 rounded-lg border border-slate-200 cursor-pointer"
                  />
                </label>
                <label>
                  <span className="text-[11px] text-slate-600 block mb-1">Gradient End</span>
                  <input
                    type="color"
                    value={toHexForColorInput(resolvedTargetKeyStyle.gradientTo, '#1E293B')}
                    onChange={(e) => updateTargetKeyStyle({ gradientTo: e.target.value })}
                    className="w-full h-8 rounded-lg border border-slate-200 cursor-pointer"
                  />
                </label>
                <label>
                  <span className="text-[11px] text-slate-600 block mb-1">
                    Angle ({resolvedTargetKeyStyle.gradientAngle ?? 145}°)
                  </span>
                  <input
                    type="range"
                    min={0}
                    max={360}
                    value={resolvedTargetKeyStyle.gradientAngle ?? 145}
                    onChange={(e) => updateTargetKeyStyle({ gradientAngle: Number(e.target.value) })}
                    className="w-full accent-teal-600 mt-1"
                  />
                </label>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <label>
                <span className="text-[11px] text-slate-600 block mb-1">
                  Glass Blur ({resolvedTargetKeyStyle.backdropBlurPx ?? 0}px)
                </span>
                <input
                  type="range"
                  min={0}
                  max={18}
                  value={resolvedTargetKeyStyle.backdropBlurPx ?? 0}
                  onChange={(e) => updateTargetKeyStyle({ backdropBlurPx: Number(e.target.value) })}
                  className="w-full accent-teal-600"
                />
              </label>
              <label>
                <span className="text-[11px] text-slate-600 block mb-1">
                  3D Keycap Depth ({resolvedTargetKeyStyle.keyDepth3dPx ?? 0}px)
                </span>
                <input
                  type="range"
                  min={0}
                  max={10}
                  value={resolvedTargetKeyStyle.keyDepth3dPx ?? 0}
                  onChange={(e) => updateTargetKeyStyle({ keyDepth3dPx: Number(e.target.value) })}
                  className="w-full accent-teal-600"
                />
              </label>
              <label>
                <span className="text-[11px] text-slate-600 block mb-1">
                  Key Opacity ({Math.round((resolvedTargetKeyStyle.opacity ?? 1) * 100)}%)
                </span>
                <input
                  type="range"
                  min={0.15}
                  max={1}
                  step={0.05}
                  value={resolvedTargetKeyStyle.opacity ?? 1}
                  onChange={(e) => updateTargetKeyStyle({ opacity: Number(e.target.value) })}
                  className="w-full accent-teal-600"
                />
              </label>
              <label>
                <span className="text-[11px] text-slate-600 block mb-1">3D Lip / Border Color</span>
                <input
                  type="color"
                  value={toHexForColorInput(resolvedTargetKeyStyle.borderColor, '#334155')}
                  onChange={(e) =>
                    updateTargetKeyStyle({
                      borderColor: e.target.value,
                      keyDepthColor: e.target.value,
                    })
                  }
                  className="w-full h-8 rounded-lg border border-slate-200 cursor-pointer"
                />
              </label>
              <label>
                <span className="text-[11px] text-slate-600 block mb-1">
                  Border Width ({resolvedTargetKeyStyle.borderWidth ?? 0}px)
                </span>
                <input
                  type="range"
                  min={0}
                  max={4}
                  value={resolvedTargetKeyStyle.borderWidth ?? 0}
                  onChange={(e) => updateTargetKeyStyle({ borderWidth: Number(e.target.value) })}
                  className="w-full accent-teal-600"
                />
              </label>
              <label>
                <span className="text-[11px] text-slate-600 block mb-1">
                  Font Weight ({resolvedTargetKeyStyle.fontWeight ?? 500})
                </span>
                <input
                  type="range"
                  min={100}
                  max={900}
                  step={100}
                  value={resolvedTargetKeyStyle.fontWeight ?? 500}
                  onChange={(e) => updateTargetKeyStyle({ fontWeight: Number(e.target.value) })}
                  className="w-full accent-teal-600"
                />
              </label>
            </div>
          </div>

          {/* Glossy, Key Image, Custom Tap Sound, Custom CSS */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
            <button
              type="button"
              onClick={() => updateTargetKeyStyle({ glossy: !resolvedTargetKeyStyle.glossy })}
              className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
                resolvedTargetKeyStyle.glossy
                  ? 'border-teal-600 bg-teal-50 text-teal-800'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <span>Glossy Button Look</span>
              <span>{resolvedTargetKeyStyle.glossy ? 'ON' : 'OFF'}</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => keyImgRef.current?.click()}
                className="px-3.5 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold flex-1"
              >
                {resolvedTargetKeyStyle.keyImageUrl ? 'Change Key Image' : 'Set Key Image'}
              </button>
              {resolvedTargetKeyStyle.keyImageUrl && (
                <button
                  type="button"
                  onClick={() =>
                    updateTargetKeyStyle({ keyImageUrl: undefined, keyImageScale: undefined })
                  }
                  className="text-xs text-rose-600 font-semibold px-2"
                >
                  Clear
                </button>
              )}
              <input
                ref={keyImgRef}
                type="file"
                accept="image/*"
                onChange={handleKeyImageUpload}
                className="hidden"
              />
            </div>

            <label>
              <span className="text-[11px] text-slate-500 block">Tap Custom Sound</span>
              <select
                value={resolvedTargetKeyStyle.tapSoundId ?? ''}
                onChange={(e) =>
                  updateTargetKeyStyle({ tapSoundId: e.target.value || undefined })
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs"
              >
                <option value="">Use Global Sound</option>
                <option value="mechanical">Mechanical</option>
                <option value="membrane">Membrane</option>
                <option value="typewriter">Typewriter</option>
                <option value="water">Water Drop</option>
                <option value="pop">Soft Pop</option>
                {state.customSounds.map((cs) => (
                  <option key={cs.id} value={cs.id}>
                    Custom: {cs.name}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {resolvedTargetKeyStyle.keyImageUrl && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-slate-800">
                  Key Image Scale Type (ছবির স্কেলিং ধরন)
                </span>
                <span className="text-[11px] font-mono-tabular text-teal-700 font-semibold">
                  {resolvedTargetKeyStyle.keyImageScale ?? 'center_crop'}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {KEY_IMAGE_SCALE_OPTIONS.map((opt) => {
                  const active =
                    (resolvedTargetKeyStyle.keyImageScale ?? 'center_crop') === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateTargetKeyStyle({ keyImageScale: opt.id })}
                      className={`p-2 rounded-xl border text-left transition-all ${
                        active
                          ? 'border-teal-600 bg-teal-50/80 ring-1 ring-teal-500'
                          : 'border-slate-200 bg-white hover:bg-slate-100'
                      }`}
                    >
                      <div className="text-xs font-bold text-slate-900">{opt.label}</div>
                      <div className="text-[10px] text-slate-500 mt-0.5 leading-snug">
                        {opt.desc}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <label className="block">
            <span className="text-xs font-medium text-slate-700 block mb-1">
              Custom CSS Style ({targetDescription})
            </span>
            <textarea
              rows={2}
              value={resolvedTargetKeyStyle.customCss}
              onChange={(e) => updateTargetKeyStyle({ customCss: e.target.value })}
              placeholder="border: 1px solid rgba(255,255,255,0.25); letter-spacing: 0.04em;"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-mono-tabular"
            />
          </label>
        </div>

        {/* 3. Suggestion Bar Design */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <h3 className="text-sm font-bold text-slate-900">3. Suggestion Bar Design</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <label>
              <span className="text-xs text-slate-600 block mb-1">Bar Background</span>
              <input
                type="color"
                value={toHexForColorInput(activeTheme.suggestionBar.backgroundColor, '#0F172A')}
                onChange={(e) =>
                  mutateLiveTheme((t) => ({
                    ...t,
                    suggestionBar: { ...t.suggestionBar, backgroundColor: e.target.value },
                  }))
                }
                className="w-full h-9 rounded-lg border border-slate-200 cursor-pointer"
              />
            </label>
            <label>
              <span className="text-xs text-slate-600 block mb-1">Text Color</span>
              <input
                type="color"
                value={toHexForColorInput(activeTheme.suggestionBar.textColor, '#E2E8F0')}
                onChange={(e) =>
                  mutateLiveTheme((t) => ({
                    ...t,
                    suggestionBar: { ...t.suggestionBar, textColor: e.target.value },
                  }))
                }
                className="w-full h-9 rounded-lg border border-slate-200 cursor-pointer"
              />
            </label>
            <label>
              <span className="text-xs text-slate-600 block mb-1">Bar Animation</span>
              <select
                value={activeTheme.suggestionBar.animation}
                onChange={(e) =>
                  mutateLiveTheme((t) => ({
                    ...t,
                    suggestionBar: {
                      ...t.suggestionBar,
                      animation: e.target.value as SuggestionAnimationType,
                    },
                  }))
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs"
              >
                <option value="none">None</option>
                <option value="shimmer">Shimmer</option>
                <option value="slide">Slide</option>
                <option value="pulse_glow">Pulse Glow</option>
                <option value="wave">Wave</option>
              </select>
            </label>
            <label>
              <span className="text-xs text-slate-600 block mb-1">Stylish Icon Design</span>
              <select
                value={activeTheme.suggestionBar.iconStyle}
                onChange={(e) =>
                  mutateLiveTheme((t) => ({
                    ...t,
                    suggestionBar: {
                      ...t.suggestionBar,
                      iconStyle: e.target.value as SuggestionIconStyle,
                    },
                  }))
                }
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs"
              >
                <option value="minimal">Minimal Line</option>
                <option value="duotone">Duotone</option>
                <option value="outline">Bold Outline</option>
                <option value="classic">Classic</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => sugMediaRef.current?.click()}
              className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold"
            >
              Upload Suggestion Bar GIF / Video
            </button>
            {activeTheme.suggestionBar.mediaUrl && (
              <button
                type="button"
                onClick={() =>
                  mutateLiveTheme((t) => ({
                    ...t,
                    suggestionBar: { ...t.suggestionBar, mediaType: 'none', mediaUrl: undefined },
                  }))
                }
                className="text-xs text-rose-600 font-semibold"
              >
                Remove Media
              </button>
            )}
            <input
              ref={sugMediaRef}
              type="file"
              accept="image/gif,video/*"
              onChange={handleSuggestionMediaUpload}
              className="hidden"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
