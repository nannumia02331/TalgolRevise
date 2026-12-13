import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Check,
  Download,
  Folder,
  FolderOpen,
  HardDrive,
  Layers,
  RefreshCw,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  KeyboardLayout,
  KeyboardTheme,
  TalGolState,
} from '../../types/keyboard';
import {
  ensureNativeTalGolFolders,
  hasNativeMainStoragePermission,
  isRunningInsideAndroidApk,
  listNativeBackupFiles,
  NativeBackupFileEntry,
  readNativeBackupFile,
  requestNativeMainStoragePermission,
  saveNativeBackupFile,
} from '../../utils/androidBridge';
import { downloadJsonFile, mergeWithDefaults } from '../../utils/storage';

interface BackupTabProps {
  state: TalGolState;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

type BackupFolder =
  | 'backup/theme'
  | 'backup/layout'
  | 'backup/settings'
  | 'backup/full';

export const BackupTab: React.FC<BackupTabProps> = ({ state, onUpdateState }) => {
  const [selectedThemeId, setSelectedThemeId] = useState<string>(
    state.activeThemeId || state.themes[0]?.id || ''
  );
  const [selectedLayoutId, setSelectedLayoutId] = useState<string>(
    state.settings.defaultLayouts.main || state.layouts[0]?.id || ''
  );
  const [statusMessage, setStatusMessage] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const [inApk] = useState<boolean>(() => isRunningInsideAndroidApk());
  const [hasStoragePerm, setHasStoragePerm] = useState<boolean>(() =>
    hasNativeMainStoragePermission()
  );
  const [nativeFiles, setNativeFiles] = useState<Record<BackupFolder, NativeBackupFileEntry[]>>({
    'backup/theme': [],
    'backup/layout': [],
    'backup/settings': [],
    'backup/full': [],
  });
  const [pickerFolder, setPickerFolder] = useState<BackupFolder | null>(null);

  const themeFileInputRef = useRef<HTMLInputElement | null>(null);
  const layoutFileInputRef = useRef<HTMLInputElement | null>(null);
  const settingsFileInputRef = useRef<HTMLInputElement | null>(null);
  const fullFileInputRef = useRef<HTMLInputElement | null>(null);
  const pendingBackupRef = useRef<{
    folder: BackupFolder;
    fileName: string;
    payload: unknown;
  } | null>(null);

  const showStatus = useCallback((type: 'success' | 'error', text: string) => {
    setStatusMessage({ type, text });
  }, []);

  const refreshNativeStatus = useCallback(() => {
    if (!isRunningInsideAndroidApk()) return;
    const permGranted = hasNativeMainStoragePermission();
    setHasStoragePerm(permGranted);
    if (permGranted) {
      ensureNativeTalGolFolders();
      if (pendingBackupRef.current) {
        const pending = pendingBackupRef.current;
        pendingBackupRef.current = null;
        const retryRes = saveNativeBackupFile(pending.folder, pending.fileName, pending.payload);
        if (retryRes?.ok) {
          showStatus(
            'success',
            `সংরক্ষিত হয়েছে: ${retryRes.path || `TalGol/${pending.folder}/${pending.fileName}`}`
          );
        } else if (retryRes && !retryRes.ok) {
          showStatus('error', retryRes.error || 'ফাইল সেভ করা যায়নি');
        }
      }
    }
    setNativeFiles({
      'backup/theme': listNativeBackupFiles('backup/theme'),
      'backup/layout': listNativeBackupFiles('backup/layout'),
      'backup/settings': listNativeBackupFiles('backup/settings'),
      'backup/full': listNativeBackupFiles('backup/full'),
    });
  }, [showStatus]);

  useEffect(() => {
    refreshNativeStatus();
    const onFocus = () => refreshNativeStatus();
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [refreshNativeStatus]);

  const sanitizeFileBase = (name: string, fallback: string) => {
    const clean = name.trim().replace(/[\\/:*?"<>|\s]+/g, '_').replace(/^_+|_+$/g, '');
    return clean || fallback;
  };

  const performSave = (
    folder: BackupFolder,
    baseName: string,
    payload: unknown
  ) => {
    const fileName = `${sanitizeFileBase(baseName, 'talgol_backup')}.json`;
    const nativeResult = saveNativeBackupFile(folder, fileName, payload);
    if (nativeResult) {
      if (nativeResult.ok) {
        refreshNativeStatus();
        showStatus(
          'success',
          `সংরক্ষিত হয়েছে: ${nativeResult.path || `TalGol/${folder}/${fileName}`}`
        );
      } else if (nativeResult.needsPermission) {
        pendingBackupRef.current = { folder, fileName, payload };
        showStatus(
          'error',
          `ফোনের TalGol/${folder}/ ফোল্ডারে সেভ করতে 'All files access' অনুমতি চালু করুন — অনুমতি দিলেই ফাইলটি স্বয়ংক্রিয়ভাবে সেভ হবে`
        );
        requestNativeMainStoragePermission();
      } else {
        showStatus('error', nativeResult.error || 'ফাইল সেভ করা যায়নি');
      }
      return;
    }

    downloadJsonFile(payload, fileName);
    showStatus(
      'success',
      `ডাউনলোড হয়েছে (${fileName}) — ফোনে TalGol/${folder}/ ফোল্ডারে সংরক্ষিত হবে`
    );
  };

  const handleBackupTheme = () => {
    if (selectedThemeId === '__all__') {
      performSave('backup/theme', 'talgol_all_themes', {
        type: 'talgol-themes-bundle',
        themes: state.themes,
        activeThemeId: state.activeThemeId,
      });
      return;
    }
    const theme = state.themes.find((t) => t.id === selectedThemeId) || state.themes[0];
    if (!theme) {
      showStatus('error', 'ব্যাকআপ করার জন্য কোনো থিম পাওয়া যায়নি');
      return;
    }
    performSave('backup/theme', `theme_${theme.name}`, theme);
  };

  const handleBackupLayout = () => {
    if (selectedLayoutId === '__all__') {
      performSave('backup/layout', 'talgol_all_layouts', {
        type: 'talgol-layouts-bundle',
        layouts: state.layouts,
      });
      return;
    }
    const layout = state.layouts.find((l) => l.id === selectedLayoutId) || state.layouts[0];
    if (!layout) {
      showStatus('error', 'ব্যাকআপ করার জন্য কোনো লেআউট পাওয়া যায়নি');
      return;
    }
    performSave('backup/layout', `layout_${layout.name}`, layout);
  };

  const handleBackupSettings = () => {
    const settingsBundle = {
      type: 'talgol-settings-backup',
      exportedAt: new Date().toISOString(),
      settings: state.settings,
      ruleSettings: state.ruleSettings,
      rules: state.rules,
      changeToRules: state.changeToRules ?? [],
      size: state.size,
      effect: state.effect,
      sound: state.sound,
      textShortcuts: state.textShortcuts,
    };
    performSave('backup/settings', 'talgol_settings_backup', settingsBundle);
  };

  const handleBackupFull = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    const fullBundle = {
      type: 'talgol-full-backup',
      exportedAt: new Date().toISOString(),
      state,
    };
    performSave('backup/full', `TalGol_Full_Backup_${dateStamp}`, fullBundle);
  };

  const applyImportedJson = (folder: BackupFolder, rawText: string, fileLabel: string) => {
    try {
      const parsed = JSON.parse(rawText) as Record<string, unknown>;

      if (folder === 'backup/full') {
        const candidate = (parsed.state && typeof parsed.state === 'object'
          ? parsed.state
          : parsed) as Partial<TalGolState>;
        if (!candidate || (!candidate.layouts && !candidate.themes && !candidate.settings)) {
          throw new Error('Invalid full backup JSON');
        }
        const restored = mergeWithDefaults(candidate);
        onUpdateState(() => restored);
        showStatus(
          'success',
          `সম্পূর্ণ ব্যাকআপ (Theme, Layout, Settings, Sound ও Rules) রিস্টোর হয়েছে (${fileLabel})`
        );
        return;
      }

      if (folder === 'backup/theme') {
        if (Array.isArray(parsed.themes)) {
          const incoming = parsed.themes as KeyboardTheme[];
          if (incoming.length === 0) throw new Error('Empty theme list');
          onUpdateState((prev) => {
            const existingIds = new Set(prev.themes.map((t) => t.id));
            const merged = [...prev.themes];
            for (const item of incoming) {
              if (!item || !item.keyStyle) continue;
              if (existingIds.has(item.id)) {
                const idx = merged.findIndex((x) => x.id === item.id);
                merged[idx] = item;
              } else {
                merged.push(item);
              }
            }
            return {
              ...prev,
              themes: merged,
              activeThemeId:
                typeof parsed.activeThemeId === 'string'
                  ? parsed.activeThemeId
                  : incoming[0].id,
            };
          });
          showStatus('success', `${incoming.length}টি থিম ইম্পোর্ট হয়েছে (${fileLabel})`);
          return;
        }

        const single = parsed as unknown as KeyboardTheme;
        if (!single.keyStyle || !single.defaultBackground) {
          throw new Error('Invalid theme JSON');
        }
        const importedTheme: KeyboardTheme = {
          ...single,
          id: single.id || `theme-import-${Date.now()}`,
          name: single.name || fileLabel.replace(/\.json$/i, ''),
          source: 'custom',
        };
        onUpdateState((prev) => {
          const exists = prev.themes.some((t) => t.id === importedTheme.id);
          return {
            ...prev,
            themes: exists
              ? prev.themes.map((t) => (t.id === importedTheme.id ? importedTheme : t))
              : [...prev.themes, importedTheme],
            activeThemeId: importedTheme.id,
          };
        });
        setSelectedThemeId(importedTheme.id);
        showStatus('success', `থিম "${importedTheme.name}" ইম্পোর্ট ও সক্রিয় হয়েছে`);
        return;
      }

      if (folder === 'backup/layout') {
        if (Array.isArray(parsed.layouts)) {
          const incoming = parsed.layouts as KeyboardLayout[];
          if (incoming.length === 0) throw new Error('Empty layout list');
          onUpdateState((prev) => {
            const existingIds = new Set(prev.layouts.map((l) => l.id));
            const merged = [...prev.layouts];
            for (const lay of incoming) {
              if (!lay || !Array.isArray(lay.rows)) continue;
              if (existingIds.has(lay.id)) {
                const idx = merged.findIndex((x) => x.id === lay.id);
                merged[idx] = lay;
              } else {
                merged.push(lay);
              }
            }
            return { ...prev, layouts: merged };
          });
          showStatus('success', `${incoming.length}টি লেআউট ইম্পোর্ট হয়েছে (${fileLabel})`);
          return;
        }

        const single = parsed as unknown as KeyboardLayout;
        if (!Array.isArray(single.rows)) {
          throw new Error('Invalid layout JSON');
        }
        const importedLayout: KeyboardLayout = {
          ...single,
          id: `layout-import-${Date.now()}`,
          name: single.name || fileLabel.replace(/\.json$/i, ''),
          category: single.category || 'custom',
          languageTag: single.languageTag || 'bn',
          isBuiltIn: false,
        };
        onUpdateState((prev) => ({
          ...prev,
          layouts: [...prev.layouts, importedLayout],
        }));
        setSelectedLayoutId(importedLayout.id);
        showStatus('success', `লেআউট "${importedLayout.name}" ইম্পোর্ট হয়েছে`);
        return;
      }

      // Settings restore
      const hasSettings =
        parsed.settings || parsed.ruleSettings || parsed.size || parsed.effect || parsed.sound;
      if (!hasSettings) {
        throw new Error('Invalid settings JSON');
      }
      onUpdateState((prev) => ({
        ...prev,
        settings: parsed.settings
          ? {
              ...prev.settings,
              ...(parsed.settings as TalGolState['settings']),
              defaultLayouts: {
                ...prev.settings.defaultLayouts,
                ...((parsed.settings as TalGolState['settings']).defaultLayouts ?? {}),
              },
            }
          : prev.settings,
        ruleSettings: parsed.ruleSettings
          ? { ...prev.ruleSettings, ...(parsed.ruleSettings as TalGolState['ruleSettings']) }
          : prev.ruleSettings,
        rules: Array.isArray(parsed.rules)
          ? (parsed.rules as TalGolState['rules'])
          : prev.rules,
        changeToRules: Array.isArray(parsed.changeToRules)
          ? (parsed.changeToRules as TalGolState['changeToRules'])
          : prev.changeToRules,
        size: parsed.size
          ? { ...prev.size, ...(parsed.size as TalGolState['size']) }
          : prev.size,
        effect: parsed.effect
          ? { ...prev.effect, ...(parsed.effect as TalGolState['effect']) }
          : prev.effect,
        sound: parsed.sound
          ? { ...prev.sound, ...(parsed.sound as TalGolState['sound']) }
          : prev.sound,
        textShortcuts: Array.isArray(parsed.textShortcuts)
          ? (parsed.textShortcuts as TalGolState['textShortcuts'])
          : prev.textShortcuts,
      }));
      showStatus('success', `সেটিংস রিস্টোর সম্পন্ন হয়েছে (${fileLabel})`);
    } catch {
      showStatus('error', `ফাইলটি সঠিক ${folder} ব্যাকআপ JSON নয় (${fileLabel})`);
    }
  };

  const handleFileInput = async (
    folder: BackupFolder,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      applyImportedJson(folder, content, file.name);
    } finally {
      e.target.value = '';
      setPickerFolder(null);
    }
  };

  const triggerImport = (folder: BackupFolder) => {
    const available = nativeFiles[folder] || [];
    if (inApk && available.length > 0) {
      setPickerFolder((prev) => (prev === folder ? null : folder));
      return;
    }
    if (folder === 'backup/theme') themeFileInputRef.current?.click();
    else if (folder === 'backup/layout') layoutFileInputRef.current?.click();
    else if (folder === 'backup/settings') settingsFileInputRef.current?.click();
    else fullFileInputRef.current?.click();
  };

  const handleImportFromNativeFolder = (folder: BackupFolder, fileName: string) => {
    const content = readNativeBackupFile(folder, fileName);
    if (!content) {
      showStatus('error', `TalGol/${folder}/${fileName} পড়া যায়নি`);
      return;
    }
    applyImportedJson(folder, content, fileName);
    setPickerFolder(null);
  };

  return (
    <div className="space-y-6">
      {/* Header & Storage Path Overview */}
      <div className="bg-gradient-to-r from-slate-50 via-sky-50/30 to-white border border-slate-200/70 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-sky-50 text-sky-700 flex items-center justify-center shrink-0 border border-sky-100">
              <HardDrive className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Backup &amp; Import</h2>
            </div>
          </div>

          {inApk && (
            <div className="flex items-center gap-2 shrink-0">
              {!hasStoragePerm ? (
                <button
                  type="button"
                  onClick={() => requestNativeMainStoragePermission()}
                  className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold flex items-center gap-1.5 min-h-[40px] whitespace-nowrap shadow-xs"
                >
                  <ShieldCheck className="w-4 h-4" />
                  Allow TalGol/ Folder
                </button>
              ) : (
                <button
                  type="button"
                  onClick={refreshNativeStatus}
                  className="px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 flex items-center gap-1.5 min-h-[40px]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Refresh Folders
                </button>
              )}
            </div>
          )}
        </div>

        {statusMessage && (
          <div
            className={`rounded-xl px-4 py-2.5 text-xs font-medium flex items-center gap-2 border ${
              statusMessage.type === 'success'
                ? 'bg-emerald-50/80 text-emerald-900 border-emerald-200'
                : 'bg-rose-50/80 text-rose-900 border-rose-200'
            }`}
          >
            {statusMessage.type === 'success' ? (
              <Check className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}
      </div>

      {/* Hidden Native File Inputs */}
      <input
        ref={themeFileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={(e) => handleFileInput('backup/theme', e)}
        className="hidden"
      />
      <input
        ref={layoutFileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={(e) => handleFileInput('backup/layout', e)}
        className="hidden"
      />
      <input
        ref={settingsFileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={(e) => handleFileInput('backup/settings', e)}
        className="hidden"
      />
      <input
        ref={fullFileInputRef}
        type="file"
        accept=".json,application/json"
        onChange={(e) => handleFileInput('backup/full', e)}
        className="hidden"
      />

      {/* 4-Row Light Colored Backup & Import Matrix (Full -> Settings -> Layout -> Theme) */}
      <div className="space-y-3.5">
        {/* Row 1: Full Backup & Import (Soft Light Emerald) */}
        <div className="bg-emerald-50/35 border border-emerald-200/60 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-6 flex items-center gap-3">
              <span className="w-6 h-6 rounded-lg bg-emerald-600 text-white text-xs font-bold font-mono-tabular flex items-center justify-center shrink-0">
                1
              </span>
              <div className="flex-1 min-w-0">
                <div className="rounded-xl border border-emerald-200/70 bg-white/95 px-3 py-2 text-sm font-bold text-emerald-950 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Full Backup (সব একসাথে)</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5">
                  <Folder className="w-3 h-3 text-emerald-500" />
                  <span>TalGol/backup/full/</span>
                  <span>·</span>
                  <span>Themes + Layouts + Settings + Sounds</span>
                  {inApk && (
                    <>
                      <span>·</span>
                      <span className="font-mono-tabular">{nativeFiles['backup/full'].length} files</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="sm:col-span-3">
              <button
                type="button"
                onClick={handleBackupFull}
                className="w-full px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 min-h-[42px] transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                Full Backup
              </button>
            </div>

            <div className="sm:col-span-3">
              <button
                type="button"
                onClick={() => triggerImport('backup/full')}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 min-h-[42px] transition-colors shadow-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                Import Full
              </button>
            </div>
          </div>

          {pickerFolder === 'backup/full' && (
            <div className="rounded-xl bg-white/95 border border-emerald-200/70 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">TalGol/backup/full/ ফোল্ডারের ফাইল</span>
                <button
                  type="button"
                  onClick={() => fullFileInputRef.current?.click()}
                  className="text-emerald-700 hover:underline font-semibold flex items-center gap-1"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Browse Other File
                </button>
              </div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {nativeFiles['backup/full'].map((f) => (
                  <button
                    key={f.name}
                    type="button"
                    onClick={() => handleImportFromNativeFolder('backup/full', f.name)}
                    className="w-full text-left px-3 py-2 rounded-lg bg-emerald-50/30 border border-emerald-100 hover:border-emerald-400 text-xs flex items-center justify-between"
                  >
                    <span className="font-medium text-slate-900 truncate">{f.name}</span>
                    <span className="text-[11px] text-emerald-700 font-semibold shrink-0 ml-2">Restore</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Row 2: Settings Backup & Import (Soft Light Amber) */}
        <div className="bg-amber-50/35 border border-amber-200/60 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-6 flex items-center gap-3">
              <span className="w-6 h-6 rounded-lg bg-amber-500 text-white text-xs font-bold font-mono-tabular flex items-center justify-center shrink-0">
                2
              </span>
              <div className="flex-1 min-w-0">
                <div className="rounded-xl border border-amber-200/70 bg-white/95 px-3 py-2 text-sm font-semibold text-amber-950">
                  Settings Backup
                </div>
                <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5">
                  <Folder className="w-3 h-3 text-amber-500" />
                  <span>TalGol/backup/settings/</span>
                  <span>·</span>
                  <span>Rules, Size, Effect &amp; Sound</span>
                  {inApk && (
                    <>
                      <span>·</span>
                      <span className="font-mono-tabular">{nativeFiles['backup/settings'].length} files</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="sm:col-span-3">
              <button
                type="button"
                onClick={handleBackupSettings}
                className="w-full px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold flex items-center justify-center gap-1.5 min-h-[42px] transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                Backup
              </button>
            </div>

            <div className="sm:col-span-3">
              <button
                type="button"
                onClick={() => triggerImport('backup/settings')}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 min-h-[42px] transition-colors shadow-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                Import
              </button>
            </div>
          </div>

          {pickerFolder === 'backup/settings' && (
            <div className="rounded-xl bg-white/95 border border-amber-200/70 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">TalGol/backup/settings/ ফোল্ডারের ফাইল</span>
                <button
                  type="button"
                  onClick={() => settingsFileInputRef.current?.click()}
                  className="text-amber-700 hover:underline font-semibold flex items-center gap-1"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Browse Other File
                </button>
              </div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {nativeFiles['backup/settings'].map((f) => (
                  <button
                    key={f.name}
                    type="button"
                    onClick={() => handleImportFromNativeFolder('backup/settings', f.name)}
                    className="w-full text-left px-3 py-2 rounded-lg bg-amber-50/30 border border-amber-100 hover:border-amber-400 text-xs flex items-center justify-between"
                  >
                    <span className="font-medium text-slate-900 truncate">{f.name}</span>
                    <span className="text-[11px] text-amber-700 font-semibold shrink-0 ml-2">Restore</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Row 3: Layout Backup & Import (Soft Light Sky Blue) */}
        <div className="bg-sky-50/35 border border-sky-200/60 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-6 flex items-center gap-3">
              <span className="w-6 h-6 rounded-lg bg-sky-600 text-white text-xs font-bold font-mono-tabular flex items-center justify-center shrink-0">
                3
              </span>
              <div className="flex-1 min-w-0">
                <select
                  value={selectedLayoutId}
                  onChange={(e) => setSelectedLayoutId(e.target.value)}
                  aria-label="Select Layout"
                  className="w-full rounded-xl border border-sky-200/70 bg-white/95 px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-sky-500"
                >
                  {state.layouts.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name} ({l.category} · {l.languageTag === 'bn' ? 'বাংলা' : l.languageTag === 'en' ? 'English' : 'Universal'})
                    </option>
                  ))}
                  <option value="__all__">All Layouts ({state.layouts.length})</option>
                </select>
                <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5">
                  <Folder className="w-3 h-3 text-sky-500" />
                  <span>TalGol/backup/layout/</span>
                  {inApk && (
                    <>
                      <span>·</span>
                      <span className="font-mono-tabular">{nativeFiles['backup/layout'].length} files</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="sm:col-span-3">
              <button
                type="button"
                onClick={handleBackupLayout}
                className="w-full px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 min-h-[42px] transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                Backup
              </button>
            </div>

            <div className="sm:col-span-3">
              <button
                type="button"
                onClick={() => triggerImport('backup/layout')}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 min-h-[42px] transition-colors shadow-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                Import
              </button>
            </div>
          </div>

          {pickerFolder === 'backup/layout' && (
            <div className="rounded-xl bg-white/95 border border-sky-200/70 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">TalGol/backup/layout/ ফোল্ডারের ফাইল</span>
                <button
                  type="button"
                  onClick={() => layoutFileInputRef.current?.click()}
                  className="text-sky-700 hover:underline font-semibold flex items-center gap-1"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Browse Other File
                </button>
              </div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {nativeFiles['backup/layout'].map((f) => (
                  <button
                    key={f.name}
                    type="button"
                    onClick={() => handleImportFromNativeFolder('backup/layout', f.name)}
                    className="w-full text-left px-3 py-2 rounded-lg bg-sky-50/30 border border-sky-100 hover:border-sky-400 text-xs flex items-center justify-between"
                  >
                    <span className="font-medium text-slate-900 truncate">{f.name}</span>
                    <span className="text-[11px] text-sky-700 font-semibold shrink-0 ml-2">Restore</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Row 4: Theme Backup & Import (Soft Light Violet) */}
        <div className="bg-purple-50/35 border border-purple-200/60 rounded-2xl p-4 sm:p-5 space-y-3 shadow-xs">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
            <div className="sm:col-span-6 flex items-center gap-3">
              <span className="w-6 h-6 rounded-lg bg-purple-600 text-white text-xs font-bold font-mono-tabular flex items-center justify-center shrink-0">
                4
              </span>
              <div className="flex-1 min-w-0">
                <select
                  value={selectedThemeId}
                  onChange={(e) => setSelectedThemeId(e.target.value)}
                  aria-label="Select Theme"
                  className="w-full rounded-xl border border-purple-200/70 bg-white/95 px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-purple-500"
                >
                  {state.themes.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.name}
                    </option>
                  ))}
                  <option value="__all__">All Themes ({state.themes.length})</option>
                </select>
                <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1.5">
                  <Folder className="w-3 h-3 text-purple-500" />
                  <span>TalGol/backup/theme/</span>
                  {inApk && (
                    <>
                      <span>·</span>
                      <span className="font-mono-tabular">{nativeFiles['backup/theme'].length} files</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="sm:col-span-3">
              <button
                type="button"
                onClick={handleBackupTheme}
                className="w-full px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 min-h-[42px] transition-colors shadow-xs"
              >
                <Download className="w-3.5 h-3.5" />
                Backup
              </button>
            </div>

            <div className="sm:col-span-3">
              <button
                type="button"
                onClick={() => triggerImport('backup/theme')}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 min-h-[42px] transition-colors shadow-xs"
              >
                <Upload className="w-3.5 h-3.5" />
                Import
              </button>
            </div>
          </div>

          {pickerFolder === 'backup/theme' && (
            <div className="rounded-xl bg-white/95 border border-purple-200/70 p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">TalGol/backup/theme/ ফোল্ডারের ফাইল</span>
                <button
                  type="button"
                  onClick={() => themeFileInputRef.current?.click()}
                  className="text-purple-700 hover:underline font-semibold flex items-center gap-1"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Browse Other File
                </button>
              </div>
              <div className="space-y-1 max-h-40 overflow-y-auto">
                {nativeFiles['backup/theme'].map((f) => (
                  <button
                    key={f.name}
                    type="button"
                    onClick={() => handleImportFromNativeFolder('backup/theme', f.name)}
                    className="w-full text-left px-3 py-2 rounded-lg bg-purple-50/30 border border-purple-100 hover:border-purple-400 text-xs flex items-center justify-between"
                  >
                    <span className="font-medium text-slate-900 truncate">{f.name}</span>
                    <span className="text-[11px] text-purple-700 font-semibold shrink-0 ml-2">Restore</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
