import React, { useRef, useState } from 'react';
import {
  Check,
  Download,
  Heart,
  Paintbrush,
  Trash2,
  Upload,
} from 'lucide-react';
import { HomeTab, KeyboardTheme, TalGolState } from '../../types/keyboard';
import { parseExternalPlayStoreTheme } from '../../utils/playStoreThemeBridge';
import { downloadJsonFile } from '../../utils/storage';
import { ThemeBackgroundLayer } from '../ThemeBackgroundLayer';
import { sampleNeonSpectrum, SchemeMotifStickerSvg } from '../ThemeVariantRenderers';

interface ThemeTabProps {
  state: TalGolState;
  activePreviewLayoutId?: string;
  onNavigateTab?: (tab: HomeTab) => void;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

type ThemeSubMenu = 'ready' | 'favorite' | 'custom';

export const ThemeTab: React.FC<ThemeTabProps> = ({
  state,
  onNavigateTab,
  onUpdateState,
}) => {
  const [subMenu, setSubMenu] = useState<ThemeSubMenu>('ready');
  const [banner, setBanner] = useState<string | null>(null);
  const importThemeRef = useRef<HTMLInputElement | null>(null);

  const activeTheme = state.themes.find((t) => t.id === state.activeThemeId) || state.themes[0];

  const flash = (msg: string) => {
    setBanner(msg);
    window.setTimeout(() => setBanner((c) => (c === msg ? null : c)), 2500);
  };

  const filteredThemes = state.themes.filter((t) => {
    if (subMenu === 'ready') return t.source === 'ready';
    if (subMenu === 'favorite') return t.isFavorite;
    return t.source === 'custom' || t.source === 'playstore';
  });

  const applyTheme = (theme: KeyboardTheme) => {
    onUpdateState((prev) => ({
      ...prev,
      activeThemeId: theme.id,
    }));
    flash(`Applied theme "${theme.name}"`);
  };

  const toggleFavorite = (themeId: string) => {
    onUpdateState((prev) => ({
      ...prev,
      themes: prev.themes.map((t) => (t.id === themeId ? { ...t, isFavorite: !t.isFavorite } : t)),
    }));
  };

  const handleExportTheme = () => {
    downloadJsonFile(activeTheme, activeTheme.name || 'talgol_theme');
    flash(`Exported ${activeTheme.name}.json`);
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
      setSubMenu('custom');
      flash(`Imported theme "${imported.name}"`);
    } catch {
      flash('Could not parse theme file');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-4">
      {/* Ready, Favorite & Custom Theme Gallery */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'ready', label: 'Ready Theme' },
                { id: 'favorite', label: 'Favorite Theme' },
                { id: 'custom', label: 'Custom Theme' },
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

          <div className="flex flex-wrap items-center gap-2">
            {onNavigateTab && (
              <button
                type="button"
                onClick={() => onNavigateTab('theme_studio')}
                className="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Paintbrush className="w-3.5 h-3.5" />
                Theme Editor Studio
              </button>
            )}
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

        {filteredThemes.length === 0 ? (
          <div className="py-8 text-center border border-dashed border-slate-200 rounded-2xl text-xs text-slate-500">
            {subMenu === 'favorite'
              ? 'No favorite themes yet. Tap the heart icon on any theme to add it here.'
              : 'No custom themes saved yet. Open Theme Editor Studio to design or import a custom theme.'}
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
                      {(theme.source === 'custom' || theme.source === 'playstore') && (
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
    </div>
  );
};
