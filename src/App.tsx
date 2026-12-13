import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  HardDrive,
  Home,
  Keyboard,
  LayoutGrid,
  Maximize2,
  Paintbrush,
  Palette,
  Settings,
  Smile,
  Sparkles,
} from 'lucide-react';
import { HomeCardGrid } from './components/HomeCardGrid';
import { IntroSetupView } from './components/IntroSetupView';
import { LiveKeyboardEmulator } from './components/LiveKeyboardEmulator';
import { BackupTab } from './components/tabs/BackupTab';
import { DeskBuddyTab } from './components/tabs/DeskBuddyTab';
import { EffectTab } from './components/tabs/EffectTab';
import { LayoutEditorStudioTab } from './components/tabs/LayoutEditorStudioTab';
import { SettingsTab } from './components/tabs/SettingsTab';
import { SizeTab } from './components/tabs/SizeTab';
import { TalGolThemesTab } from './components/tabs/TalGolThemesTab';
import { ThemeEditorStudioTab } from './components/tabs/ThemeEditorStudioTab';
import { INITIAL_TALGOL_STATE } from './data/defaultData';
import { HomeTab, TalGolState } from './types/keyboard';
import { getNativeImeConnection, syncConfigToNativeAndroid } from './utils/androidBridge';
import {
  ensurePresetEmojiFontStylesheet,
  registerAndInjectCustomFonts,
} from './utils/fontManager';
import {
  loadTalGolState,
  mergeWithDefaults,
  resetTalGolState,
  saveTalGolState,
} from './utils/storage';

const VALID_TABS: HomeTab[] = [
  'home',
  'settings',
  'layout_studio',
  'talgol_themes',
  'theme_studio',
  'size',
  'effect',
  'backup',
  'desk_buddy',
];

function normalizeIncomingTab(rawTab: string | null | undefined): HomeTab | null {
  if (!rawTab) return null;
  if (rawTab === 'theme' || rawTab === 'pandora' || rawTab === 'pandora_animated' || rawTab === 'theme_store') {
    return 'talgol_themes';
  }
  if (rawTab === 'sound') return 'size';
  if (rawTab === 'keyrules') return 'settings';
  return VALID_TABS.includes(rawTab as HomeTab) ? (rawTab as HomeTab) : null;
}

export default function App() {
  const isImeMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('mode') === 'ime';

  const [state, setState] = useState<TalGolState>(INITIAL_TALGOL_STATE);
  const [hydrated, setHydrated] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [activeTab, setActiveTab] = useState<HomeTab>('home');
  const [activePreviewLayoutId, setActivePreviewLayoutId] = useState<string>(
    INITIAL_TALGOL_STATE.settings.defaultLayouts.main
  );
  const [selectedKeyForSizing, setSelectedKeyForSizing] = useState<string | null>(null);
  const [mobileShowPreview, setMobileShowPreview] = useState(false);
  const savedScrollYRef = useRef(0);
  const savedScrollTabRef = useRef<HomeTab>('home');
  const prevMobileShowPreviewRef = useRef(false);

  useLayoutEffect(() => {
    const wasPreview = prevMobileShowPreviewRef.current;
    prevMobileShowPreviewRef.current = mobileShowPreview;
    if (wasPreview && !mobileShowPreview && savedScrollTabRef.current === activeTab) {
      const targetY = savedScrollYRef.current;
      window.scrollTo(0, targetY);
      requestAnimationFrame(() => {
        window.scrollTo(0, targetY);
        requestAnimationFrame(() => {
          window.scrollTo(0, targetY);
        });
      });
    }
  }, [mobileShowPreview, activeTab]);

  useEffect(() => {
    const hydrateState = async () => {
      let loaded = await loadTalGolState();
      if (isImeMode) {
        const rawNative = getNativeImeConnection()?.getSavedConfig?.();
        if (rawNative) {
          try {
            const parsed = JSON.parse(rawNative) as Partial<TalGolState>;
            if (parsed.layouts && parsed.themes && parsed.settings) {
              loaded = mergeWithDefaults({ ...loaded, ...parsed });
            }
          } catch {
            // fallback to loaded state
          }
        }
      }
      setState(loaded);
      setActivePreviewLayoutId(loaded.settings.defaultLayouts.main);

      const urlTab =
        typeof window !== 'undefined'
          ? new URLSearchParams(window.location.search).get('tab')
          : null;
      const nativeTab = !isImeMode ? window.TalGolNativeIME?.consumePendingOpenTab?.() : '';
      const resolvedTab = normalizeIncomingTab(nativeTab || urlTab);

      if (resolvedTab) {
        setActiveTab(resolvedTab);
        setShowIntro(false);
        setMobileShowPreview(false);
      } else {
        const alreadyDone =
          loaded.settings.skipIntro ||
          (loaded.settings.imeEnabledInAndroid && loaded.settings.imeSelectedAsActive);
        setShowIntro(!alreadyDone);
      }
      setHydrated(true);
    };

    hydrateState();

    if (!isImeMode) {
      window.__talgolOpenTab = (tab: string) => {
        const resolved = normalizeIncomingTab(tab);
        if (resolved) {
          setShowIntro(false);
          setActiveTab(resolved);
          setMobileShowPreview(false);
        }
      };
      const onHostResume = () => {
        const nativeTab = window.TalGolNativeIME?.consumePendingOpenTab?.();
        const resolved = normalizeIncomingTab(nativeTab);
        if (resolved) {
          setShowIntro(false);
          setActiveTab(resolved);
          setMobileShowPreview(false);
        }
      };
      window.addEventListener('focus', onHostResume);
      return () => {
        delete window.__talgolOpenTab;
        window.removeEventListener('focus', onHostResume);
      };
    }

    const onRefresh = () => {
      hydrateState();
    };
    window.addEventListener('focus', onRefresh);
    document.addEventListener('visibilitychange', onRefresh);
    return () => {
      window.removeEventListener('focus', onRefresh);
      document.removeEventListener('visibilitychange', onRefresh);
    };
  }, [isImeMode]);

  useEffect(() => {
    if (!hydrated) return;
    saveTalGolState(state);
    syncConfigToNativeAndroid(state);
  }, [state, hydrated]);

  useEffect(() => {
    registerAndInjectCustomFonts(state.customFonts ?? []);
  }, [state.customFonts]);

  useEffect(() => {
    ensurePresetEmojiFontStylesheet(state.settings.emojiFontPreset);
  }, [state.settings.emojiFontPreset]);

  const handleResetAll = async () => {
    const fresh = await resetTalGolState();
    setState(fresh);
    setActivePreviewLayoutId(fresh.settings.defaultLayouts.main);
    setShowIntro(true);
    setActiveTab('home');
  };

  if (isImeMode) {
    return (
      <div className="min-h-screen bg-transparent flex flex-col justify-end">
        <LiveKeyboardEmulator
          state={state}
          activePreviewLayoutId={activePreviewLayoutId}
          onChangeActivePreviewLayout={setActivePreviewLayoutId}
          onNavigateTab={(tab) => {
            const conn = getNativeImeConnection();
            if (conn?.openAppHome) {
              conn.openAppHome();
            } else if (typeof window !== 'undefined') {
              window.location.href = `${window.location.pathname}?tab=${tab}`;
            }
          }}
          onUpdateState={setState}
          imeOnlyMode
        />
      </div>
    );
  }

  if (showIntro) {
    return (
      <IntroSetupView
        imeEnabled={state.settings.imeEnabledInAndroid}
        imeSelected={state.settings.imeSelectedAsActive}
        onEnableIme={() =>
          setState((prev) => ({
            ...prev,
            settings: { ...prev.settings, imeEnabledInAndroid: true },
          }))
        }
        onSelectIme={() =>
          setState((prev) => ({
            ...prev,
            settings: { ...prev.settings, imeSelectedAsActive: true },
          }))
        }
        onSyncNativeStatus={(enabled, selected) =>
          setState((prev) => ({
            ...prev,
            settings: {
              ...prev.settings,
              imeEnabledInAndroid: enabled,
              imeSelectedAsActive: selected,
            },
          }))
        }
        onContinue={() => {
          setState((prev) => ({
            ...prev,
            settings: { ...prev.settings, skipIntro: true },
          }));
          setShowIntro(false);
        }}
      />
    );
  }

  const navItems: Array<{
    id: HomeTab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'settings', label: 'Settings', icon: Settings },
    { id: 'layout_studio', label: 'Layout Editor Studio', icon: LayoutGrid },
    { id: 'talgol_themes', label: 'TalGol Themes', icon: Palette },
    { id: 'theme_studio', label: 'Theme Editor Studio', icon: Paintbrush },
    { id: 'size', label: 'Size & Sound', icon: Maximize2 },
    { id: 'effect', label: 'Effect', icon: Sparkles },
    { id: 'backup', label: 'Backup', icon: HardDrive },
    { id: 'desk_buddy', label: 'Desk Buddy', icon: Smile },
  ];

  const isEdgeToEdgeStudio = activeTab === 'layout_studio' || activeTab === 'theme_studio';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 h-14 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => setActiveTab('home')}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          TalGol Keyboard
        </button>

        <nav className="hidden lg:flex items-center gap-5 text-sm font-medium text-slate-600 overflow-x-auto no-scrollbar">
          {navItems.slice(0, 5).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors ${
                activeTab === item.id
                  ? 'text-teal-700 font-semibold border-b-2 border-teal-600'
                  : 'hover:text-slate-900'
              }`}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              const currentY =
                window.scrollY ||
                document.documentElement.scrollTop ||
                document.body.scrollTop ||
                0;
              if (!mobileShowPreview) {
                savedScrollYRef.current = currentY;
                savedScrollTabRef.current = activeTab;
                window.setTimeout(() => {
                  window.dispatchEvent(new CustomEvent('talgol:preview-show-transition'));
                }, 16);
              }
              setMobileShowPreview((p) => !p);
            }}
            className="lg:hidden px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0"
          >
            <Keyboard className="w-3.5 h-3.5" />
            {mobileShowPreview ? 'Hide Keyboard' : 'Test Keyboard'}
          </button>
          <button
            type="button"
            onClick={() => setShowIntro(true)}
            className="hidden lg:inline-flex px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
          >
            IME Setup
          </button>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main
        className={
          isEdgeToEdgeStudio
            ? 'flex-1 w-full m-0 p-0 pb-20 lg:pb-0'
            : 'flex-1 max-w-7xl w-full mx-auto px-2.5 sm:px-6 py-5 sm:py-6 pb-24 lg:pb-10'
        }
      >
        {/* Sub-Navigation Pills Row on Studio Workspace */}
        <div
          className={`flex items-center justify-between gap-3 ${
            isEdgeToEdgeStudio ? 'mb-1.5 px-1.5 pt-1' : 'mb-6'
          }`}
        >
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
            {activeTab !== 'home' && (
              <button
                type="button"
                onClick={() => setActiveTab('home')}
                className="px-3 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-700 flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Home
              </button>
            )}
            <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-xl">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActiveTab(item.id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div
          className={`grid grid-cols-1 lg:grid-cols-12 items-start ${
            isEdgeToEdgeStudio ? 'gap-2 lg:gap-4' : 'gap-6'
          }`}
        >
          {/* Configuration / Home Column */}
          <div className={`lg:col-span-7 ${mobileShowPreview ? 'hidden lg:block' : 'block'}`}>
            {activeTab === 'home' && (
              <HomeCardGrid state={state} onSelectTab={(tab) => setActiveTab(tab)} />
            )}
            {activeTab === 'settings' && (
              <SettingsTab
                state={state}
                activePreviewLayoutId={activePreviewLayoutId}
                onUpdateState={setState}
                onOpenIntroWizard={() => setShowIntro(true)}
                onResetAll={handleResetAll}
              />
            )}
            {activeTab === 'layout_studio' && (
              <LayoutEditorStudioTab
                state={state}
                activePreviewLayoutId={activePreviewLayoutId}
                onSelectPreviewLayout={setActivePreviewLayoutId}
                onSelectKeyForSizing={setSelectedKeyForSizing}
                onUpdateState={setState}
              />
            )}
            {activeTab === 'talgol_themes' && (
              <TalGolThemesTab
                state={state}
                activePreviewLayoutId={activePreviewLayoutId}
                onUpdateState={setState}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}
            {activeTab === 'theme_studio' && (
              <ThemeEditorStudioTab
                state={state}
                activePreviewLayoutId={activePreviewLayoutId}
                onSelectPreviewLayout={setActivePreviewLayoutId}
                onUpdateState={setState}
              />
            )}
            {activeTab === 'size' && (
              <SizeTab
                state={state}
                activePreviewLayoutId={activePreviewLayoutId}
                selectedKeyId={selectedKeyForSizing}
                onSelectKeyId={setSelectedKeyForSizing}
                onUpdateState={setState}
              />
            )}
            {activeTab === 'effect' && (
              <EffectTab state={state} onUpdateState={setState} />
            )}
            {activeTab === 'backup' && (
              <BackupTab state={state} onUpdateState={setState} />
            )}
            {activeTab === 'desk_buddy' && (
              <DeskBuddyTab state={state} onUpdateState={setState} />
            )}
          </div>

          {/* Live Keyboard & Suggestion Bar Column */}
          <div className={`lg:col-span-5 ${mobileShowPreview ? 'block' : 'hidden lg:block'}`}>
            <LiveKeyboardEmulator
              state={state}
              activePreviewLayoutId={activePreviewLayoutId}
              onChangeActivePreviewLayout={setActivePreviewLayoutId}
              onNavigateTab={(tab) => {
                setActiveTab(tab);
                setMobileShowPreview(false);
              }}
              onUpdateState={setState}
              selectedKeyForSizing={
                activeTab === 'size' || activeTab === 'layout_studio' ? selectedKeyForSizing : null
              }
              onSelectKeyForSizing={(id) => setSelectedKeyForSizing(id)}
            />
          </div>
        </div>
      </main>

      {/* Mobile Bottom Thumb Navigation Bar (All Top Nav Items, Horizontally Scrollable) */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-slate-200 flex items-center overflow-x-auto no-scrollbar gap-1 px-2 h-16">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id && !mobileShowPreview;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setActiveTab(item.id);
                setMobileShowPreview(false);
              }}
              className={`shrink-0 min-w-[78px] px-2 flex flex-col items-center justify-center min-h-[44px] rounded-xl transition-colors ${
                active ? 'text-teal-700 bg-teal-50/80' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span className="text-[10px] font-medium mt-1 whitespace-nowrap">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
