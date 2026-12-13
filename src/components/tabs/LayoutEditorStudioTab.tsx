import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  CopyPlus,
  Download,
  FileUp,
  FolderOpen,
  GripHorizontal,
  Image as ImageIcon,
  Layers,
  Palette,
  Plus,
  RotateCcw,
  Save,
  Settings2,
  Sliders,
  Sparkles,
  Star,
  Trash2,
  Type,
  Upload,
  X,
} from 'lucide-react';
import {
  inferFunctionKeyPresetId,
  resolveStudioCategoryId,
  STUDIO_FUNCTION_KEYS,
  STUDIO_LAYOUT_CATEGORIES,
  StudioCategoryDef,
  StudioFunctionKeyPreset,
} from '../../data/functionKeyCatalog';
import {
  ContextualConditionOutput,
  ContextualTapTripletCond,
  KeyAfterCharRule,
  KeyBeforeNextCharRule,
  KeyBehaviorConfig,
  KeyboardKey,
  KeyboardLayout,
  KeyboardRow,
  KeyDesignMode,
  KeyIconFormat,
  KeyImageScaleType,
  LONG_PRESS_ACTIONS,
  LongPressAction,
  TalGolState,
} from '../../types/keyboard';
import {
  requestNativeSafExport,
  requestNativeSafImport,
  saveNativeBackupFile,
} from '../../utils/androidBridge';
import {
  BUILT_IN_KEY_FONT_OPTIONS,
  parseFontUploadFiles,
  resolveKeyFontFamily,
} from '../../utils/fontManager';
import { getKeyImageObjectStyle } from '../../utils/keyImageScale';
import { getKeyShapeStylePatch } from '../../utils/keyShapes';
import {
  DEFAULT_KEY_CSS_TEMPLATE,
  DEFAULT_KEY_XML_TEMPLATE,
  KEY_DESIGN_PRESETS,
  resolveKeyCustomDesignStyle,
} from '../../utils/keyXmlParser';
import { downloadJsonFile, fileToDataUrl } from '../../utils/storage';
import {
  ANIMATED_SVG_STYLE_PRESETS,
  BUILTIN_LOTTIE_ICON_PRESETS,
  generateStylizedPngOrWebpDataUrl,
  KeyIconRenderer,
  PNG_ICON_STYLE_PRESETS,
  SVG_ICON_STYLE_PRESETS,
  WEBP_ICON_STYLE_PRESETS,
} from '../KeyIconRenderer';
import { ThemeBackgroundLayer } from '../ThemeBackgroundLayer';

interface LayoutEditorStudioTabProps {
  state: TalGolState;
  activePreviewLayoutId: string;
  onSelectPreviewLayout: (layoutId: string) => void;
  onSelectKeyForSizing?: (keyId: string | null) => void;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

const DEFAULT_BN_CONSONANTS = 'কখগঘঙচছজঝঞটঠডঢণতথদধনপফবভমযরলশষসহড়ঢ়য়ৎংঃঁ';
const DEFAULT_BN_VOWELS = 'অআইঈউঊঋএঐওঔ';
const DEFAULT_BN_KARCINHO = 'ািীুূৃেৈোৌ';

const SCALE_OPTIONS: Array<{ id: KeyImageScaleType; label: string }> = [
  { id: 'full_cover', label: 'Full Cover (পুরো কী জুড়ে)' },
  { id: 'center_crop', label: 'Center Crop' },
  { id: 'fit_center', label: 'Fit Center' },
  { id: 'fit_xy', label: 'Stretch (Fit XY)' },
  { id: 'center_inside', label: 'Center Inside' },
  { id: 'center', label: 'Center' },
  { id: 'fit_start', label: 'Fit Start' },
  { id: 'fit_end', label: 'Fit End' },
];

const GLASS_CARD =
  'rounded-2xl bg-white/78 backdrop-blur-xl border border-white/95 shadow-[0_6px_22px_rgba(30,41,59,0.08),inset_0_1px_1px_rgba(255,255,255,0.98)]';

const GLASS_SUBCARD =
  'rounded-xl bg-white/65 backdrop-blur-md border border-sky-200/75 shadow-[0_3px_12px_rgba(15,23,42,0.04),inset_0_1px_1px_rgba(255,255,255,0.9)]';

const STUDIO_INPUT_BASE =
  'w-full min-h-[40px] rounded-2xl border-2 bg-white/95 px-3 py-1.5 text-xs sm:text-sm font-medium text-slate-900 shadow-sm focus:outline-none focus:ring-2 transition-colors';

const STUDIO_COMPACT_BASE =
  'w-full min-h-[36px] rounded-xl border-2 bg-white/95 px-2.5 py-1 text-xs font-medium text-slate-900 shadow-sm focus:outline-none focus:ring-2 transition-colors';

const INPUT_BORDER_THEMES = {
  sky: 'border-sky-400/85 focus:border-sky-600 focus:ring-sky-400/25',
  emerald: 'border-emerald-400/85 focus:border-emerald-600 focus:ring-emerald-400/25',
  violet: 'border-violet-400/85 focus:border-violet-600 focus:ring-violet-400/25',
  amber: 'border-amber-400/85 focus:border-amber-600 focus:ring-amber-400/25',
  rose: 'border-rose-400/85 focus:border-rose-600 focus:ring-rose-400/25',
  indigo: 'border-indigo-400/85 focus:border-indigo-600 focus:ring-indigo-400/25',
  cyan: 'border-cyan-400/85 focus:border-cyan-600 focus:ring-cyan-400/25',
  fuchsia: 'border-fuchsia-400/85 focus:border-fuchsia-600 focus:ring-fuchsia-400/25',
  teal: 'border-teal-400/85 focus:border-teal-600 focus:ring-teal-400/25',
  orange: 'border-orange-400/85 focus:border-orange-600 focus:ring-orange-400/25',
} as const;

type InputBorderTone = keyof typeof INPUT_BORDER_THEMES;
const studioInput = (tone: InputBorderTone = 'sky') =>
  `${STUDIO_INPUT_BASE} ${INPUT_BORDER_THEMES[tone]}`;
const studioCompact = (tone: InputBorderTone = 'sky') =>
  `${STUDIO_COMPACT_BASE} ${INPUT_BORDER_THEMES[tone]}`;

const STUDIO_INPUT_CLS = studioInput('sky');
const STUDIO_COMPACT_INPUT_CLS = studioCompact('teal');

const GLOSS_BTN_BLUE =
  'min-h-[40px] px-3.5 py-1.5 rounded-2xl text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-[0_5px_14px_rgba(37,99,235,0.3),inset_0_1.5px_2px_rgba(255,255,255,0.65)] border border-blue-300/70 bg-gradient-to-b from-blue-400 via-blue-500 to-blue-700 hover:brightness-105 active:scale-[0.98] transition-all';

const GLOSS_BTN_EMERALD =
  'min-h-[40px] px-3.5 py-1.5 rounded-2xl text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-[0_5px_14px_rgba(5,150,105,0.28),inset_0_1.5px_2px_rgba(255,255,255,0.65)] border border-emerald-300/70 bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-700 hover:brightness-105 active:scale-[0.98] transition-all';

const GLOSS_BTN_AMBER =
  'min-h-[40px] px-3.5 py-1.5 rounded-2xl text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-[0_5px_14px_rgba(217,119,6,0.26),inset_0_1.5px_2px_rgba(255,255,255,0.75)] border border-amber-200/80 bg-gradient-to-b from-amber-300 via-amber-400 to-amber-500 hover:brightness-105 active:scale-[0.98] transition-all';

const GLOSS_BTN_ROSE =
  'min-h-[40px] px-3 py-1.5 rounded-2xl text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-[0_5px_14px_rgba(225,29,72,0.26),inset_0_1.5px_2px_rgba(255,255,255,0.6)] border border-rose-300/70 bg-gradient-to-b from-rose-400 via-rose-500 to-rose-700 hover:brightness-105 active:scale-[0.98] transition-all';

const GLOSS_BTN_GLASS =
  'min-h-[40px] px-3 py-1.5 rounded-2xl text-slate-800 font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-[0_3px_10px_rgba(15,23,42,0.07),inset_0_1.5px_2px_rgba(255,255,255,0.95)] border border-sky-200/80 bg-gradient-to-b from-white/95 to-sky-50/75 hover:bg-white active:scale-[0.98] transition-all';

function sanitizeSlug(raw: string, fallback: string): string {
  const cleaned = raw
    .trim()
    .replace(/[\\/:*?"<>|\s]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return cleaned || fallback;
}

export const LayoutEditorStudioTab: React.FC<LayoutEditorStudioTabProps> = ({
  state,
  activePreviewLayoutId,
  onSelectPreviewLayout,
  onSelectKeyForSizing,
  onUpdateState,
}) => {
  const [editingLayoutId, setEditingLayoutId] = useState<string>(
    activePreviewLayoutId || state.layouts[0]?.id
  );
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [selectedKeyId, setSelectedKeyId] = useState<string | null>(null);

  // Top & Bottom SAF Backup/Import settings
  const [backupFolder, setBackupFolder] = useState<string>('layout/main');
  const [customFolderName, setCustomFolderName] = useState<string>('');
  const [backupFileName, setBackupFileName] = useState<string>('talgol_layout_backup');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Create New Layout panel
  const [showCreatePanel, setShowCreatePanel] = useState(false);
  const [newName, setNewName] = useState('');
  const [newLang, setNewLang] = useState<'bn' | 'en'>('bn');
  const [newCategoryId, setNewCategoryId] = useState<StudioCategoryDef['id']>('custom');

  // Add Key Modal (Character Key vs Function Key)
  const [showAddKeyModal, setShowAddKeyModal] = useState(false);

  // Selected Key Switch: 'view' (Label & Action) vs 'property' (Sliders)
  const [keyEditorMode, setKeyEditorMode] = useState<'view' | 'property'>('view');
  const [labelActionExpanded, setLabelActionExpanded] = useState(true);
  const [charBehaviorMode, setCharBehaviorMode] = useState<'normal' | 'shift'>('normal');

  // Drag-and-drop state inside preview
  const [dragState, setDragState] = useState<{
    key: KeyboardKey;
    sourceRowId: string;
    sourceIndex: number;
    x: number;
    y: number;
    width: number;
  } | null>(null);
  const [dropTarget, setDropTarget] = useState<{ rowId: string; index: number } | null>(null);
  const matrixRef = useRef<HTMLDivElement | null>(null);
  const suppressNextClickRef = useRef(false);

  const importFileRef = useRef<HTMLInputElement | null>(null);
  const fontFileRef = useRef<HTMLInputElement | null>(null);
  const iconFileRef = useRef<HTMLInputElement | null>(null);
  const keyImageFileRef = useRef<HTMLInputElement | null>(null);

  const editingLayout =
    state.layouts.find((l) => l.id === editingLayoutId) || state.layouts[0];

  const activeTheme =
    state.themes.find((t) => t.id === state.activeThemeId) || state.themes[0];

  const activeCategoryDef = useMemo(() => {
    const cid = resolveStudioCategoryId(editingLayout.category, editingLayout.subCategory);
    return STUDIO_LAYOUT_CATEGORIES.find((c) => c.id === cid) || STUDIO_LAYOUT_CATEGORIES[0];
  }, [editingLayout.category, editingLayout.subCategory]);

  const selectedRow: KeyboardRow | undefined =
    editingLayout.rows.find((r) => r.id === selectedRowId) || editingLayout.rows[0];

  const selectedKey: KeyboardKey | undefined = (() => {
    for (const r of editingLayout.rows) {
      const k = r.keys.find((x) => x.id === selectedKeyId);
      if (k) return k;
    }
    return selectedRow?.keys[0];
  })();

  const selectedKeyRow: KeyboardRow | undefined =
    editingLayout.rows.find((r) => r.keys.some((k) => k.id === selectedKey?.id)) || selectedRow;

  const flatKeys = useMemo(
    () =>
      editingLayout.rows.flatMap((r) =>
        r.keys.map((k) => ({ rowId: r.id, key: k }))
      ),
    [editingLayout.rows]
  );

  const currentFlatKeyIndex = useMemo(() => {
    if (!selectedKey) return flatKeys.length > 0 ? 0 : -1;
    const idx = flatKeys.findIndex((item) => item.key.id === selectedKey.id);
    return idx >= 0 ? idx : 0;
  }, [flatKeys, selectedKey]);

  const handleStepKey = (delta: -1 | 1) => {
    if (flatKeys.length === 0) return;
    const baseIdx = currentFlatKeyIndex >= 0 ? currentFlatKeyIndex : 0;
    const nextIdx = (baseIdx + delta + flatKeys.length) % flatKeys.length;
    const target = flatKeys[nextIdx];
    if (!target) return;
    setSelectedRowId(target.rowId);
    setSelectedKeyId(target.key.id);
    onSelectKeyForSizing?.(target.key.id);
  };

  const isCharKey = !selectedKey || !selectedKey.role || selectedKey.role === 'char';
  const resolvedFuncId = useMemo(
    () => inferFunctionKeyPresetId(selectedKey),
    [selectedKey]
  );

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((cur) => (cur?.text === text ? null : cur));
    }, 3600);
  };

  const selectLayout = (layout: KeyboardLayout) => {
    setEditingLayoutId(layout.id);
    onSelectPreviewLayout(layout.id);
    const firstRow = layout.rows[0];
    setSelectedRowId(firstRow?.id || null);
    const firstKey = firstRow?.keys[0] || null;
    setSelectedKeyId(firstKey?.id || null);
    onSelectKeyForSizing?.(firstKey?.id || null);
    setBackupFileName(sanitizeSlug(`layout_${layout.name}`, 'talgol_layout'));
    const cat = STUDIO_LAYOUT_CATEGORIES.find(
      (c) => c.id === resolveStudioCategoryId(layout.category, layout.subCategory)
    );
    if (cat) setBackupFolder(cat.defaultFolder);
  };

  const mutateLayout = (updater: (layout: KeyboardLayout) => KeyboardLayout) => {
    onUpdateState((prev) => ({
      ...prev,
      layouts: prev.layouts.map((l) => (l.id === editingLayout.id ? updater(l) : l)),
    }));
  };

  const mutateSelectedKey = (updater: (key: KeyboardKey) => KeyboardKey) => {
    if (!selectedKey) return;
    mutateLayout((layout) => ({
      ...layout,
      rows: layout.rows.map((r) => ({
        ...r,
        keys: r.keys.map((k) => (k.id === selectedKey.id ? updater(k) : k)),
      })),
    }));
  };

  // ======================== SAF Backup & Import ========================
  const resolvedFolderPath = customFolderName.trim()
    ? `layout/${sanitizeSlug(customFolderName, 'custom')}`
    : backupFolder;

  const handleSafBackup = async () => {
    const fileBase = sanitizeSlug(backupFileName || editingLayout.name, 'talgol_layout');
    const finalFileName = fileBase.toLowerCase().endsWith('.json') ? fileBase : `${fileBase}.json`;
    const payload = {
      type: 'talgol-layout-studio-backup',
      exportedAt: new Date().toISOString(),
      folder: `TalGol/${resolvedFolderPath}`,
      layout: editingLayout,
    };

    const nativeSaf = requestNativeSafExport({
      fileName: finalFileName,
      folderHint: resolvedFolderPath,
      data: payload,
    });
    if (nativeSaf) {
      const res = await nativeSaf;
      if (res.ok) {
        showNotice('ok', `SAF ব্যাকআপ সম্পন্ন: ${res.name || finalFileName}`);
      } else if (!res.cancelled) {
        const directRes = saveNativeBackupFile(resolvedFolderPath, finalFileName, payload);
        if (directRes?.ok) {
          showNotice('ok', `সেভ হয়েছে: ${directRes.path || finalFileName}`);
        } else {
          showNotice('err', res.error || 'SAF ব্যাকআপ ব্যর্থ হয়েছে');
        }
      }
      return;
    }

    // Modern browser File System Access API fallback (lets user pick folder & filename)
    const winWithPicker = window as unknown as {
      showSaveFilePicker?: (opts: {
        suggestedName?: string;
        types?: Array<{ description: string; accept: Record<string, string[]> }>;
      }) => Promise<{
        name: string;
        createWritable: () => Promise<{
          write: (data: string) => Promise<void>;
          close: () => Promise<void>;
        }>;
      }>;
    };
    if (typeof winWithPicker.showSaveFilePicker === 'function') {
      try {
        const handle = await winWithPicker.showSaveFilePicker({
          suggestedName: finalFileName,
          types: [{ description: 'TalGol JSON Backup', accept: { 'application/json': ['.json'] } }],
        });
        const writable = await handle.createWritable();
        await writable.write(JSON.stringify(payload, null, 2));
        await writable.close();
        showNotice('ok', `সংরক্ষিত হয়েছে: ${handle.name} (Folder: TalGol/${resolvedFolderPath})`);
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }

    downloadJsonFile(payload, finalFileName);
    showNotice('ok', `ডাউনলোড হয়েছে: ${finalFileName} (TalGol/${resolvedFolderPath})`);
  };

  const applyImportedLayoutJson = (rawText: string, sourceLabel: string) => {
    try {
      const parsed = JSON.parse(rawText) as Record<string, unknown>;
      const incomingLayout = (parsed.layout ?? parsed) as Partial<KeyboardLayout>;
      if (!incomingLayout || !Array.isArray(incomingLayout.rows) || incomingLayout.rows.length === 0) {
        if (Array.isArray(parsed.layouts) && parsed.layouts.length > 0) {
          const list = parsed.layouts as KeyboardLayout[];
          onUpdateState((prev) => ({
            ...prev,
            layouts: [...list.map((l) => ({ ...l, isBuiltIn: false })), ...prev.layouts],
          }));
          showNotice('ok', `${list.length}টি লেআউট ইম্পোর্ট হয়েছে (${sourceLabel})`);
          return;
        }
        showNotice('err', 'ফাইলটি সঠিক TalGol লেআউট ব্যাকআপ নয়');
        return;
      }
      const imported: KeyboardLayout = {
        ...(incomingLayout as KeyboardLayout),
        id: `layout-imp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: `${incomingLayout.name || 'Imported Layout'}`,
        isBuiltIn: false,
      };
      onUpdateState((prev) => ({
        ...prev,
        layouts: [...prev.layouts, imported],
      }));
      selectLayout(imported);
      showNotice('ok', `ইম্পোর্ট সম্পন্ন: "${imported.name}"`);
    } catch {
      showNotice('err', 'JSON ফাইল পড়া যায়নি');
    }
  };

  const handleSafImport = async () => {
    const nativeSaf = requestNativeSafImport();
    if (nativeSaf) {
      const res = await nativeSaf;
      if (res.ok && res.content) {
        applyImportedLayoutJson(res.content, res.name || 'Android SAF');
      } else if (!res.cancelled) {
        showNotice('err', res.error || 'SAF ইম্পোর্ট ব্যর্থ হয়েছে');
      }
      return;
    }
    importFileRef.current?.click();
  };

  const handleSetDefaultForCategory = () => {
    const slot = activeCategoryDef.defaultSlot;
    onUpdateState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        defaultLayouts: {
          ...prev.settings.defaultLayouts,
          [slot]: editingLayout.id,
        },
      },
    }));
    onSelectPreviewLayout(editingLayout.id);
    showNotice(
      'ok',
      `"${editingLayout.name}" কে ${activeCategoryDef.label} ক্যাটাগরির ডিফল্ট হিসেবে সেট করা হয়েছে`
    );
  };

  // ======================== Create New Layout ========================
  const handleCreateLayout = () => {
    const cleanName = newName.trim() || `Custom ${state.layouts.length + 1}`;
    const catDef =
      STUDIO_LAYOUT_CATEGORIES.find((c) => c.id === newCategoryId) || STUDIO_LAYOUT_CATEGORIES[1];
    const id = `layout-${Date.now()}`;
    const makeChar = (lbl: string, idx: number): KeyboardKey => ({
      id: `${id}-k-${idx}`,
      label: lbl,
      role: 'char',
      singlePress: lbl,
      doublePress: '',
      triplePress: '',
      shiftOutput: lbl.toUpperCase(),
      longPressAction: 'None',
      width: 1,
    });
    const created: KeyboardLayout = {
      id,
      name: cleanName,
      category: catDef.category,
      subCategory: catDef.subCategory,
      languageTag: newLang,
      inputMode: newLang === 'bn' ? 'phonetic' : 'normal',
      isBuiltIn: false,
      charClasses:
        newLang === 'bn'
          ? {
              consonants: DEFAULT_BN_CONSONANTS,
              vowels: DEFAULT_BN_VOWELS,
              karcinho: DEFAULT_BN_KARCINHO,
            }
          : {
              consonants: 'bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ',
              vowels: 'aeiouAEIOU',
              karcinho: '',
            },
      rows: [
        {
          id: `${id}-r1`,
          keys: (newLang === 'bn'
            ? ['ক', 'খ', 'গ', 'ঘ', 'চ', 'জ', 'ট', 'ত', 'দ', 'ন']
            : ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p']
          ).map(makeChar),
        },
        {
          id: `${id}-r2`,
          keys: (newLang === 'bn'
            ? ['প', 'ব', 'ভ', 'ম', 'য', 'র', 'ল', 'শ', 'স']
            : ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l']
          ).map(makeChar),
        },
        {
          id: `${id}-r3`,
          keys: [
            {
              id: `${id}-shift`,
              label: '⇧',
              role: 'shift',
              functionKeyId: 'shift',
              singlePress: '',
              doublePress: '',
              triplePress: '',
              shiftOutput: '',
              longPressAction: 'None',
              width: 1.4,
            },
            ...(newLang === 'bn' ? ['া', 'ি', 'ু', 'ে', 'ো', 'য়'] : ['z', 'x', 'c', 'v', 'b', 'n', 'm']).map(
              (c, i) => makeChar(c, 50 + i)
            ),
            {
              id: `${id}-bs`,
              label: '⌫',
              role: 'backspace',
              functionKeyId: 'backspace',
              singlePress: '',
              doublePress: '',
              triplePress: '',
              shiftOutput: '',
              longPressAction: 'delete all',
              longPressRepeat: true,
              width: 1.4,
            },
          ],
        },
        {
          id: `${id}-r4`,
          keys: [
            {
              id: `${id}-sym`,
              label: '?123',
              role: 'symbol',
              functionKeyId: 'symbol_switch',
              singlePress: '',
              doublePress: '',
              triplePress: '',
              shiftOutput: '',
              longPressAction: 'Open symbol 2',
              width: 1.3,
            },
            {
              id: `${id}-space`,
              label: cleanName,
              role: 'space',
              functionKeyId: 'space',
              singlePress: ' ',
              doublePress: '',
              triplePress: '',
              shiftOutput: ' ',
              longPressAction: 'IME picker',
              width: 4.0,
            },
            {
              id: `${id}-enter`,
              label: '↵',
              role: 'enter',
              functionKeyId: 'enter',
              singlePress: '\n',
              doublePress: '',
              triplePress: '',
              shiftOutput: '\n',
              longPressAction: 'None',
              width: 1.5,
            },
          ],
        },
      ],
    };
    onUpdateState((prev) => ({
      ...prev,
      layouts: [...prev.layouts, created],
    }));
    selectLayout(created);
    setNewName('');
    setShowCreatePanel(false);
    showNotice('ok', `নতুন লেআউট "${created.name}" তৈরি হয়েছে`);
  };

  // ======================== Font Set Upload (.ttf .otf .zip) ========================
  const handleLayoutFontUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    try {
      const assets = await parseFontUploadFiles(files);
      if (assets.length === 0) {
        showNotice('err', 'ফাইলে .ttf বা .otf ফন্ট পাওয়া যায়নি');
        return;
      }
      onUpdateState((prev) => ({
        ...prev,
        customFonts: [...assets, ...(prev.customFonts ?? [])],
        layouts: prev.layouts.map((l) =>
          l.id === editingLayout.id
            ? { ...l, customFontId: assets[0].id, customFontName: assets[0].name }
            : l
        ),
      }));
      showNotice('ok', `ফন্ট যুক্ত হয়েছে: ${assets[0].name}`);
    } catch {
      showNotice('err', 'ফন্ট ফাইল ইমপোর্ট করা যায়নি');
    } finally {
      e.target.value = '';
    }
  };

  // ======================== Row & Key Manipulation ========================
  const handleAddCharacterKey = () => {
    const rowId = selectedRow?.id;
    if (!rowId) return;
    const newKey: KeyboardKey = {
      id: `k-${Date.now()}`,
      label: editingLayout.languageTag === 'bn' ? 'ক' : 'a',
      shiftLabel: editingLayout.languageTag === 'bn' ? 'খ' : 'A',
      role: 'char',
      singlePress: editingLayout.languageTag === 'bn' ? 'ক' : 'a',
      doublePress: '',
      triplePress: '',
      shiftOutput: editingLayout.languageTag === 'bn' ? 'খ' : 'A',
      longPressAction: 'None',
      width: 1,
    };
    mutateLayout((layout) => ({
      ...layout,
      rows: layout.rows.map((r) =>
        r.id === rowId ? { ...r, keys: [...r.keys, newKey] } : r
      ),
    }));
    setSelectedKeyId(newKey.id);
    onSelectKeyForSizing?.(newKey.id);
    setKeyEditorMode('view');
    setLabelActionExpanded(true);
    setShowAddKeyModal(false);
  };

  const handleAddEmptyFunctionKey = () => {
    const rowId = selectedRow?.id;
    if (!rowId) return;
    const newKey: KeyboardKey = {
      id: `fn-${Date.now()}`,
      label: 'Func',
      role: 'action',
      functionKeyId: '', // Unselected until user picks in "Select Option"
      singlePress: '',
      doublePress: '',
      triplePress: '',
      shiftOutput: '',
      tapAction: 'None',
      longPressAction: 'None',
      width: 1.25,
    };
    mutateLayout((layout) => ({
      ...layout,
      rows: layout.rows.map((r) =>
        r.id === rowId ? { ...r, keys: [...r.keys, newKey] } : r
      ),
    }));
    setSelectedKeyId(newKey.id);
    onSelectKeyForSizing?.(newKey.id);
    setKeyEditorMode('view');
    setLabelActionExpanded(true);
    setShowAddKeyModal(false);
  };

  const handleDeleteSelectedKey = () => {
    if (!selectedKey || !selectedKeyRow) return;
    const idx = selectedKeyRow.keys.findIndex((k) => k.id === selectedKey.id);
    const remaining = selectedKeyRow.keys.filter((k) => k.id !== selectedKey.id);
    mutateLayout((layout) => ({
      ...layout,
      rows: layout.rows.map((r) =>
        r.id === selectedKeyRow.id ? { ...r, keys: remaining } : r
      ),
    }));
    const nextFocus = remaining[Math.max(0, idx - 1)] || null;
    setSelectedKeyId(nextFocus?.id || null);
    onSelectKeyForSizing?.(nextFocus?.id || null);
  };

  const handleDuplicateSelectedKey = () => {
    if (!selectedKey || !selectedKeyRow) return;
    const idx = selectedKeyRow.keys.findIndex((k) => k.id === selectedKey.id);
    const clone: KeyboardKey = {
      ...JSON.parse(JSON.stringify(selectedKey)),
      id: `dup-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    };
    mutateLayout((layout) => ({
      ...layout,
      rows: layout.rows.map((r) => {
        if (r.id !== selectedKeyRow.id) return r;
        const copy = [...r.keys];
        copy.splice(idx + 1, 0, clone);
        return { ...r, keys: copy };
      }),
    }));
    setSelectedKeyId(clone.id);
    onSelectKeyForSizing?.(clone.id);
  };

  const handleAddRow = () => {
    const newRowId = `row-${Date.now()}`;
    const starter: KeyboardKey = {
      id: `k-${Date.now()}`,
      label: editingLayout.languageTag === 'bn' ? 'অ' : 'x',
      shiftLabel: editingLayout.languageTag === 'bn' ? 'আ' : 'X',
      role: 'char',
      singlePress: editingLayout.languageTag === 'bn' ? 'অ' : 'x',
      doublePress: '',
      triplePress: '',
      shiftOutput: editingLayout.languageTag === 'bn' ? 'আ' : 'X',
      longPressAction: 'None',
      width: 1,
    };
    mutateLayout((layout) => ({
      ...layout,
      rows: [...layout.rows, { id: newRowId, heightPx: state.size.rowHeightPx, keys: [starter] }],
    }));
    setSelectedRowId(newRowId);
    setSelectedKeyId(starter.id);
  };

  const handleRemoveRow = () => {
    if (editingLayout.rows.length <= 1 || !selectedRow) return;
    const filtered = editingLayout.rows.filter((r) => r.id !== selectedRow.id);
    mutateLayout((layout) => ({ ...layout, rows: filtered }));
    const nextRow = filtered[0];
    setSelectedRowId(nextRow?.id || null);
    setSelectedKeyId(nextRow?.keys[0]?.id || null);
  };

  const handleMoveKey = (dir: -1 | 1) => {
    if (!selectedKey || !selectedKeyRow) return;
    const idx = selectedKeyRow.keys.findIndex((k) => k.id === selectedKey.id);
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= selectedKeyRow.keys.length) return;
    mutateLayout((layout) => ({
      ...layout,
      rows: layout.rows.map((r) => {
        if (r.id !== selectedKeyRow.id) return r;
        const arr = [...r.keys];
        const [item] = arr.splice(idx, 1);
        arr.splice(targetIdx, 0, item);
        return { ...r, keys: arr };
      }),
    }));
  };

  const handleMoveRow = (dir: -1 | 1) => {
    if (!selectedKeyRow) return;
    const idx = editingLayout.rows.findIndex((r) => r.id === selectedKeyRow.id);
    const target = idx + dir;
    if (target < 0 || target >= editingLayout.rows.length) return;
    mutateLayout((layout) => {
      const arr = [...layout.rows];
      const [item] = arr.splice(idx, 1);
      arr.splice(target, 0, item);
      return { ...layout, rows: arr };
    });
  };

  // ======================== Drag & Drop Keys Inside Preview ========================
  const computeDropTarget = (clientX: number, clientY: number): { rowId: string; index: number } | null => {
    const matrix = matrixRef.current;
    if (!matrix) return null;
    const rowEls = Array.from(matrix.querySelectorAll<HTMLElement>('[data-studio-row-id]'));
    if (rowEls.length === 0) return null;

    let closestRowEl = rowEls[0];
    let bestDist = Infinity;
    for (const el of rowEls) {
      const rect = el.getBoundingClientRect();
      const dist =
        clientY < rect.top ? rect.top - clientY : clientY > rect.bottom ? clientY - rect.bottom : 0;
      if (dist < bestDist) {
        bestDist = dist;
        closestRowEl = el;
      }
    }
    const targetRowId = closestRowEl.getAttribute('data-studio-row-id') || '';
    const keyEls = Array.from(closestRowEl.querySelectorAll<HTMLElement>('[data-studio-key-id]'));
    let insertIdx = keyEls.length;
    for (let i = 0; i < keyEls.length; i += 1) {
      const kRect = keyEls[i].getBoundingClientRect();
      if (clientX < kRect.left + kRect.width / 2) {
        insertIdx = i;
        break;
      }
    }
    return { rowId: targetRowId, index: insertIdx };
  };

  const handlePreviewKeyPointerDown = (
    key: KeyboardKey,
    rowId: string,
    index: number,
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    const startX = e.clientX;
    const startY = e.clientY;
    const width = e.currentTarget.getBoundingClientRect().width;
    let dragging = false;

    const onMove = (ev: PointerEvent) => {
      if (!dragging && (Math.abs(ev.clientX - startX) > 7 || Math.abs(ev.clientY - startY) > 7)) {
        dragging = true;
        suppressNextClickRef.current = true;
      }
      if (!dragging) return;
      setDragState({
        key,
        sourceRowId: rowId,
        sourceIndex: index,
        x: ev.clientX,
        y: ev.clientY,
        width,
      });
      setDropTarget(computeDropTarget(ev.clientX, ev.clientY));
    };

    const onUp = (ev: PointerEvent) => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);

      if (dragging) {
        const dest = computeDropTarget(ev.clientX, ev.clientY);
        if (dest) {
          mutateLayout((layout) => {
            const removedRows = layout.rows.map((r) =>
              r.id === rowId ? { ...r, keys: r.keys.filter((k) => k.id !== key.id) } : r
            );
            const targetRow = removedRows.find((r) => r.id === dest.rowId);
            if (!targetRow) return layout;
            let insertAt = dest.index;
            if (dest.rowId === rowId && index < dest.index) {
              insertAt = Math.max(0, dest.index - 1);
            }
            const nextKeys = [...targetRow.keys];
            nextKeys.splice(Math.min(nextKeys.length, Math.max(0, insertAt)), 0, key);
            return {
              ...layout,
              rows: removedRows.map((r) => (r.id === dest.rowId ? { ...r, keys: nextKeys } : r)),
            };
          });
          setSelectedRowId(dest.rowId);
          setSelectedKeyId(key.id);
        }
        setDragState(null);
        setDropTarget(null);
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  // ======================== Behavior Mutators (Normal & Shift) ========================
  const activeBehavior: KeyBehaviorConfig = useMemo(() => {
    if (!selectedKey) return {};
    return charBehaviorMode === 'shift' ? selectedKey.shiftBehavior ?? {} : selectedKey.behavior ?? {};
  }, [selectedKey, charBehaviorMode]);

  const updateActiveBehavior = (patch: Partial<KeyBehaviorConfig>) => {
    mutateSelectedKey((k) => {
      if (charBehaviorMode === 'shift') {
        return {
          ...k,
          shiftBehavior: { ...(k.shiftBehavior ?? {}), ...patch },
        };
      }
      return {
        ...k,
        behavior: { ...(k.behavior ?? {}), ...patch },
      };
    });
  };

  const updateTripletField = (
    group: 'afterConsonantCond' | 'afterVowelCond',
    tap: 'single' | 'double' | 'triple',
    field: keyof ContextualConditionOutput,
    value: string
  ) => {
    const curGroup: ContextualTapTripletCond = activeBehavior[group] ?? {};
    const curTap: ContextualConditionOutput = curGroup[tap] ?? {};
    const nextTap = { ...curTap, [field]: value };
    const patch: Partial<KeyBehaviorConfig> = {
      [group]: { ...curGroup, [tap]: nextTap },
    };
    // Keep legacy scalar fields synced cleanly for backwards compatibility
    if (group === 'afterConsonantCond' && field === 'output') {
      if (tap === 'single') patch.afterConsonant = value;
      if (tap === 'double') patch.afterConsonantDouble = value;
      if (tap === 'triple') patch.afterConsonantTriple = value;
    }
    if (group === 'afterVowelCond' && field === 'output') {
      if (tap === 'single') patch.afterVowel = value;
      if (tap === 'double') patch.afterVowelDouble = value;
      if (tap === 'triple') patch.afterVowelTriple = value;
    }
    updateActiveBehavior(patch);
  };

  // ======================== Function Key Helpers ========================
  const handleSelectFunctionPreset = (presetId: string) => {
    if (!presetId) {
      mutateSelectedKey((k) => ({
        ...k,
        functionKeyId: '',
        tapAction: 'None',
      }));
      return;
    }
    const preset: StudioFunctionKeyPreset | undefined = STUDIO_FUNCTION_KEYS.find(
      (p) => p.id === presetId
    );
    if (!preset) return;
    mutateSelectedKey((k) => ({
      ...k,
      functionKeyId: preset.id,
      role: preset.role,
      label: preset.label,
      width: preset.width,
      singlePress: preset.singlePress,
      tapAction: preset.tapAction ?? 'None',
      longPressAction: preset.longPressAction,
      iconName: preset.iconName,
      iconFormat: k.iconFormat || 'svg',
      iconStyleId: k.iconStyleId || 'svg_minimal',
    }));
  };

  const handleApplyIconFormatAndStyle = (
    format: KeyIconFormat,
    styleId: string,
    customIconData?: string
  ) => {
    const iconName =
      selectedKey?.iconName ||
      STUDIO_FUNCTION_KEYS.find((f) => f.id === resolvedFuncId)?.iconName ||
      'sparkle';

    let nextData = customIconData;
    if (!nextData) {
      if (format === 'png' || format === 'webp') {
        nextData = generateStylizedPngOrWebpDataUrl(iconName, format, styleId);
      } else if (format === 'lottie_json') {
        const lottiePreset =
          BUILTIN_LOTTIE_ICON_PRESETS.find((p) => p.id === styleId) ||
          BUILTIN_LOTTIE_ICON_PRESETS[0];
        nextData = lottiePreset.json;
      } else {
        nextData = undefined;
      }
    }

    mutateSelectedKey((k) => ({
      ...k,
      iconFormat: format,
      iconStyleId: styleId,
      iconName,
      iconData: nextData,
    }));
  };

  const handleCustomIconFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const lower = file.name.toLowerCase();
      if (lower.endsWith('.json')) {
        const text = await file.text();
        mutateSelectedKey((k) => ({
          ...k,
          iconFormat: 'lottie_json',
          iconStyleId: 'custom_lottie',
          iconData: text,
        }));
      } else if (lower.endsWith('.svg')) {
        const svg = await file.text();
        mutateSelectedKey((k) => ({
          ...k,
          iconFormat: 'svg',
          iconStyleId: 'custom_svg',
          iconData: svg,
        }));
      } else if (lower.endsWith('.webp')) {
        const url = await fileToDataUrl(file);
        mutateSelectedKey((k) => ({
          ...k,
          iconFormat: 'webp',
          iconStyleId: 'custom_webp',
          iconData: url,
        }));
      } else {
        const url = await fileToDataUrl(file);
        mutateSelectedKey((k) => ({
          ...k,
          iconFormat: 'png',
          iconStyleId: 'custom_png',
          iconData: url,
        }));
      }
      showNotice('ok', `কাস্টম আইকন যুক্ত হয়েছে: ${file.name}`);
    } catch {
      showNotice('err', 'আইকন ফাইল আপলোড ব্যর্থ হয়েছে');
    } finally {
      e.target.value = '';
    }
  };

  const handleKeyImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const url = await fileToDataUrl(file);
      mutateSelectedKey((k) => ({
        ...k,
        keyImageUrl: url,
        keyImageScale: k.keyImageScale || 'center_crop',
      }));
      showNotice('ok', `কী ইমেজ সেট হয়েছে: ${file.name}`);
    } catch {
      showNotice('err', 'ইমেজ পড়া যায়নি');
    } finally {
      e.target.value = '';
    }
  };

  const layoutFontFamily = useMemo(() => {
    if (editingLayout.customFontId) {
      const asset = (state.customFonts ?? []).find((f) => f.id === editingLayout.customFontId);
      if (asset) return `'${asset.family}', 'Plus Jakarta Sans', 'Hind Siliguri', sans-serif`;
    }
    return editingLayout.fontFamily || resolveKeyFontFamily(activeTheme.keyStyle, state.customFonts ?? []);
  }, [editingLayout.customFontId, editingLayout.fontFamily, activeTheme.keyStyle, state.customFonts]);

  const shapePatch = useMemo(
    () =>
      getKeyShapeStylePatch(
        activeTheme.keyShape,
        activeTheme.keyStyle,
        activeTheme.accentColor
      ),
    [activeTheme.keyShape, activeTheme.keyStyle, activeTheme.accentColor]
  );

  // Determine whether layout is currently set as default for its category
  const isCurrentDefault =
    state.settings.defaultLayouts[activeCategoryDef.defaultSlot] === editingLayout.id;

  const afterCharRules: KeyAfterCharRule[] = activeBehavior.afterCharRules ?? [];
  const beforeNextCharRules: KeyBeforeNextCharRule[] = activeBehavior.beforeNextCharRules ?? [];

  const selectedIconFormat: KeyIconFormat = selectedKey?.iconFormat || 'svg';
  const formatStyleList =
    selectedIconFormat === 'png'
      ? PNG_ICON_STYLE_PRESETS
      : selectedIconFormat === 'webp'
      ? WEBP_ICON_STYLE_PRESETS
      : selectedIconFormat === 'animated_svg'
      ? ANIMATED_SVG_STYLE_PRESETS
      : selectedIconFormat === 'svg'
      ? SVG_ICON_STYLE_PRESETS
      : [];

  return (
    <div
      className="m-0 p-0 pb-20 rounded-none border-0 space-y-2"
      style={{
        background:
          'linear-gradient(155deg, #e0f2fe 0%, #e0e7ff 38%, #f3e8ff 72%, #fef3c7 100%)',
      }}
    >
      {/* Hidden File Inputs */}
      <input
        ref={importFileRef}
        type="file"
        accept=".json,application/json"
        className="hidden"
        onChange={async (e) => {
          const f = e.target.files?.[0];
          if (!f) return;
          const text = await f.text();
          applyImportedLayoutJson(text, f.name);
          e.target.value = '';
        }}
      />
      <input
        ref={fontFileRef}
        type="file"
        accept=".ttf,.otf,.woff,.woff2,.zip"
        multiple
        className="hidden"
        onChange={handleLayoutFontUpload}
      />
      <input
        ref={iconFileRef}
        type="file"
        accept=".svg,.png,.webp,.jpg,.jpeg,.json,image/svg+xml,image/png,image/webp,application/json"
        className="hidden"
        onChange={handleCustomIconFileUpload}
      />
      <input
        ref={keyImageFileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleKeyImageUpload}
      />

      {/* Status Notice Toast */}
      {notice && (
        <div
          className={`rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold flex items-center justify-between gap-2 border backdrop-blur-md shadow-sm ${
            notice.type === 'ok'
              ? 'bg-emerald-50/90 border-emerald-300 text-emerald-900'
              : 'bg-rose-50/90 border-rose-300 text-rose-900'
          }`}
        >
          <span>{notice.text}</span>
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="min-w-[32px] min-h-[32px] flex items-center justify-center rounded-lg hover:bg-black/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 1. TOP BAR: Android SAF Backup & Import + Folder/Filename Customizer */}
      <div className={`${GLASS_CARD} p-2.5 sm:p-3 space-y-2.5 bg-gradient-to-r from-sky-50/90 via-blue-50/75 to-indigo-50/80 border-sky-200`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-sky-700 bg-sky-100/80 border border-sky-200 px-2 py-0.5 rounded-lg inline-block mb-0.5">
              Layout Editor Studio
            </span>
            <h2 className="text-base sm:text-lg font-extrabold bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-800 bg-clip-text text-transparent tracking-tight">
              Liquid Glass Keyboard Architect
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button type="button" onClick={handleSafBackup} className={GLOSS_BTN_BLUE}>
              <Download className="w-4 h-4" />
              Backup
            </button>
            <button type="button" onClick={handleSafImport} className={GLOSS_BTN_EMERALD}>
              <Upload className="w-4 h-4" />
              Import
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <label className="block">
            <span className="text-[11px] font-semibold text-slate-700 flex items-center gap-1 mb-0.5">
              <FolderOpen className="w-3.5 h-3.5 text-sky-600" />
              Storage Folder
            </span>
            <select
              value={backupFolder}
              onChange={(e) => setBackupFolder(e.target.value)}
              className={studioInput('sky')}
            >
              <option value="layout">TalGol/layout</option>
              <option value="layout/main">TalGol/layout/main</option>
              <option value="layout/custom">TalGol/layout/custom</option>
              <option value="layout/edit">TalGol/layout/edit</option>
              <option value="layout/numpad">TalGol/layout/numpad</option>
              <option value="layout/numpad_bengali">TalGol/layout/numpad_bengali</option>
              <option value="layout/symbol_1">TalGol/layout/symbol_1</option>
              <option value="layout/symbol_2">TalGol/layout/symbol_2</option>
              <option value="layout/calculator">TalGol/layout/calculator</option>
              <option value="layout/layout_switcher">TalGol/layout/layout_switcher</option>
            </select>
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-slate-700 block mb-0.5">
              Custom Subfolder (Optional)
            </span>
            <input
              type="text"
              value={customFolderName}
              onChange={(e) => setCustomFolderName(e.target.value)}
              placeholder="e.g. my_themes"
              className={studioInput('emerald')}
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-semibold text-slate-700 block mb-0.5">
              Backup Filename (.json)
            </span>
            <input
              type="text"
              value={backupFileName}
              onChange={(e) => setBackupFileName(e.target.value)}
              placeholder="talgol_layout_backup"
              className={`${studioInput('violet')} font-mono-tabular`}
            />
          </label>
        </div>
      </div>

      {/* 2. EDIT EXISTING / CREATE NEW + NAME + LANGUAGE + HORIZONTAL CATEGORY + FONT + TYPE */}
      <div className={`${GLASS_CARD} p-2.5 sm:p-3 space-y-2.5 bg-emerald-50/45 border-emerald-200`}>
        {/* Edit Existing vs Create New */}
        <div className="flex flex-col sm:flex-row gap-2 sm:items-end justify-between">
          <label className="flex-1 block">
            <span className="text-[11px] font-bold text-slate-700 block mb-0.5">
              Edit Existing Layout ({state.layouts.length})
            </span>
            <select
              value={editingLayout.id}
              onChange={(e) => {
                const found = state.layouts.find((l) => l.id === e.target.value);
                if (found) selectLayout(found);
              }}
              className={`${studioInput('indigo')} font-semibold`}
            >
              {state.layouts.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.languageTag === 'bn' ? 'বাংলা' : 'English'} · {resolveStudioCategoryId(l.category, l.subCategory)})
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => setShowCreatePanel((v) => !v)}
            className={showCreatePanel ? GLOSS_BTN_ROSE : GLOSS_BTN_AMBER}
          >
            {showCreatePanel ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
            {showCreatePanel ? 'Close New' : 'Create New Layout'}
          </button>
        </div>

        {/* Create New Layout Inline Drawer */}
        {showCreatePanel && (
          <div className={`${GLASS_SUBCARD} p-2.5 space-y-2 border-amber-300/80 bg-amber-50/40`}>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Layout Name (যেমন: আমার বাংলা)"
                className={studioInput('amber')}
              />
              <select
                value={newLang}
                onChange={(e) => setNewLang(e.target.value as 'bn' | 'en')}
                className={studioInput('cyan')}
              >
                <option value="bn">Language: Bangla (বাংলা)</option>
                <option value="en">Language: English</option>
              </select>
              <select
                value={newCategoryId}
                onChange={(e) => setNewCategoryId(e.target.value as StudioCategoryDef['id'])}
                className={studioInput('fuchsia')}
              >
                {STUDIO_LAYOUT_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    Category: {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex justify-end">
              <button type="button" onClick={handleCreateLayout} className={GLOSS_BTN_EMERALD}>
                <Check className="w-4 h-4" />
                Create & Open Layout
              </button>
            </div>
          </div>
        )}

        {/* Name & Language Selection */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-end">
          <label className="sm:col-span-7 block">
            <span className="text-[11px] font-bold text-slate-700 block mb-0.5">
              Name
            </span>
            <input
              type="text"
              value={editingLayout.name}
              onChange={(e) => mutateLayout((l) => ({ ...l, name: e.target.value }))}
              className={`${studioInput('rose')} font-semibold`}
            />
          </label>

          <div className="sm:col-span-5">
            <span className="text-xs font-bold text-slate-700 block mb-1">Language</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => mutateLayout((l) => ({ ...l, languageTag: 'bn' }))}
                className={
                  editingLayout.languageTag === 'bn' ? GLOSS_BTN_BLUE : GLOSS_BTN_GLASS
                }
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => mutateLayout((l) => ({ ...l, languageTag: 'en' }))}
                className={
                  editingLayout.languageTag !== 'bn' ? GLOSS_BTN_BLUE : GLOSS_BTN_GLASS
                }
              >
                English
              </button>
            </div>
          </div>
        </div>

        {/* Layout Category (Horizontally Scrollable 9 Categories) */}
        <div>
          <span className="text-[11px] font-bold text-slate-700 block mb-1">
            Layout Category
          </span>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {STUDIO_LAYOUT_CATEGORIES.map((cat) => {
              const selected = activeCategoryDef.id === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    mutateLayout((l) => ({
                      ...l,
                      category: cat.category,
                      subCategory: cat.subCategory,
                    }));
                    setBackupFolder(cat.defaultFolder);
                  }}
                  className={`shrink-0 whitespace-nowrap min-h-[38px] px-3.5 py-1.5 rounded-2xl text-xs font-bold transition-all ${
                    selected
                      ? 'text-white bg-gradient-to-b from-blue-400 via-blue-500 to-blue-700 border border-blue-200/80 shadow-[0_5px_14px_rgba(37,99,235,0.28),inset_0_1.5px_2px_rgba(255,255,255,0.65)]'
                      : 'text-slate-800 bg-white/85 hover:bg-white border border-sky-200/75 shadow-sm'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Layout Font Set (.ttf / .otf / .zip) + Phonetic vs Normal Mode */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end">
          <div className="md:col-span-5">
            <span className="text-[11px] font-bold text-slate-700 block mb-0.5">
              Layout Font Set
            </span>
            <div className="flex gap-1.5">
              <select
                value={
                  editingLayout.customFontId
                    ? `custom:${editingLayout.customFontId}`
                    : editingLayout.fontFamily || ''
                }
                onChange={(e) => {
                  const val = e.target.value;
                  if (val.startsWith('custom:')) {
                    const id = val.slice('custom:'.length);
                    const asset = (state.customFonts ?? []).find((f) => f.id === id);
                    mutateLayout((l) => ({
                      ...l,
                      customFontId: id,
                      customFontName: asset?.name,
                      fontFamily: undefined,
                    }));
                  } else {
                    mutateLayout((l) => ({
                      ...l,
                      customFontId: undefined,
                      customFontName: undefined,
                      fontFamily: val || undefined,
                    }));
                  }
                }}
                className={`flex-1 ${studioInput('teal')}`}
              >
                <optgroup label="Built-in Fonts">
                  {BUILT_IN_KEY_FONT_OPTIONS.map((f) => (
                    <option key={f.label} value={f.value}>
                      {f.label}
                    </option>
                  ))}
                </optgroup>
                {(state.customFonts ?? []).length > 0 && (
                  <optgroup label="Imported (.ttf/.otf/.zip)">
                    {(state.customFonts ?? []).map((cf) => (
                      <option key={cf.id} value={`custom:${cf.id}`}>
                        {cf.name} (.{cf.format})
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
              <button
                type="button"
                onClick={() => fontFileRef.current?.click()}
                className={GLOSS_BTN_GLASS}
                title="Import .ttf, .otf, or .zip font"
              >
                <FileUp className="w-4 h-4 text-blue-600" />
                Font
              </button>
            </div>
          </div>

          <div className="md:col-span-7">
            <span className="text-[11px] font-bold text-slate-700 block mb-0.5">
              Layout Mode
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => mutateLayout((l) => ({ ...l, inputMode: 'normal' }))}
                className={
                  (editingLayout.inputMode ?? 'normal') === 'normal'
                    ? GLOSS_BTN_EMERALD
                    : GLOSS_BTN_GLASS
                }
              >
                Normal Layout
              </button>
              <button
                type="button"
                onClick={() => mutateLayout((l) => ({ ...l, inputMode: 'phonetic' }))}
                className={
                  editingLayout.inputMode === 'phonetic' ? GLOSS_BTN_EMERALD : GLOSS_BTN_GLASS
                }
              >
                Phonetic
              </button>
            </div>
          </div>
        </div>

        {/* Consonant / Vowel / Karcinho Definitions */}
        <div className={`${GLASS_SUBCARD} p-2.5 space-y-2`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800">
              Consonant / Vowel / Karcinho
            </span>
            <button
              type="button"
              onClick={() =>
                mutateLayout((l) => ({
                  ...l,
                  charClasses:
                    l.languageTag === 'bn'
                      ? {
                          consonants: DEFAULT_BN_CONSONANTS,
                          vowels: DEFAULT_BN_VOWELS,
                          karcinho: DEFAULT_BN_KARCINHO,
                        }
                      : {
                          consonants: 'bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ',
                          vowels: 'aeiouAEIOU',
                          karcinho: '',
                        },
                }))
              }
              className="text-xs font-semibold text-blue-700 hover:underline px-2 py-0.5 rounded-xl bg-blue-50/80 border border-blue-200/70"
            >
              Auto-fill Defaults
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                Consonants
              </span>
              <input
                type="text"
                value={editingLayout.charClasses?.consonants ?? ''}
                onChange={(e) =>
                  mutateLayout((l) => ({
                    ...l,
                    charClasses: {
                      consonants: e.target.value,
                      vowels: l.charClasses?.vowels ?? '',
                      karcinho: l.charClasses?.karcinho ?? '',
                    },
                  }))
                }
                placeholder="যেমন: কখগঘ..."
                className={studioCompact('orange')}
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                Vowels
              </span>
              <input
                type="text"
                value={editingLayout.charClasses?.vowels ?? ''}
                onChange={(e) =>
                  mutateLayout((l) => ({
                    ...l,
                    charClasses: {
                      consonants: l.charClasses?.consonants ?? '',
                      vowels: e.target.value,
                      karcinho: l.charClasses?.karcinho ?? '',
                    },
                  }))
                }
                placeholder="যেমন: অআইঈ..."
                className={studioCompact('violet')}
              />
            </label>
            <label className="block">
              <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                Karcinho
              </span>
              <input
                type="text"
                value={editingLayout.charClasses?.karcinho ?? ''}
                onChange={(e) =>
                  mutateLayout((l) => ({
                    ...l,
                    charClasses: {
                      consonants: l.charClasses?.consonants ?? '',
                      vowels: l.charClasses?.vowels ?? '',
                      karcinho: e.target.value,
                    },
                  }))
                }
                placeholder="যেমন: ািীুূৃেৈোৌ"
                className={studioCompact('emerald')}
              />
            </label>
          </div>
        </div>
      </div>

      {/* 3. KEYBOARD PREVIEW SECTION (Themed, Interactive Selection & Drag-and-Drop) */}
      <div className={`${GLASS_CARD} p-2.5 sm:p-3 space-y-2.5 bg-indigo-50/45 border-indigo-200`}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-extrabold text-slate-900">
            Keyboard Preview ({editingLayout.name})
          </h3>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-xl bg-sky-50/90 border border-sky-200 text-sky-900">
            Selected: {selectedKey?.label || selectedKey?.tapAction || 'None'}
          </span>
        </div>

        {/* Themed Preview Surface */}
        <div className="relative rounded-2xl overflow-hidden border border-slate-900/15 shadow-xl">
          <ThemeBackgroundLayer
            config={
              activeTheme.perLayoutBackgrounds[editingLayout.id] ||
              activeTheme.perLayoutBackgrounds[editingLayout.category] ||
              activeTheme.defaultBackground
            }
          />
          <div
            ref={matrixRef}
            className="relative z-10 p-2 sm:p-3 space-y-1.5 select-none touch-none"
            style={{
              paddingLeft: `${state.size.borderKeyGapLeftPx ?? 4}px`,
              paddingRight: `${state.size.borderKeyGapRightPx ?? 4}px`,
              paddingTop: `${state.size.borderKeyGapTopPx ?? 6}px`,
              paddingBottom: `${state.size.borderKeyGapBottomPx ?? 6}px`,
            }}
          >
            {editingLayout.rows.map((row) => {
              const rowSelected = row.id === selectedKeyRow?.id;
              const rowHeight = row.heightPx ?? state.size.rowHeightPx;
              return (
                <div
                  key={row.id}
                  data-studio-row-id={row.id}
                  onClick={() => setSelectedRowId(row.id)}
                  className={`flex items-center w-full rounded-xl transition-all ${
                    rowSelected ? 'ring-1 ring-sky-300/60 bg-white/5' : ''
                  }`}
                  style={{
                    gap: `${row.horizontalGap ?? state.size.horizontalGapPx}px`,
                    minHeight: `${rowHeight}px`,
                    padding: '1px',
                  }}
                >
                  {row.keys.map((key, kIdx) => {
                    const isSelected = key.id === selectedKey?.id;
                    const isSpecial = key.role && key.role !== 'char';
                    const isDropHere =
                      dropTarget?.rowId === row.id && dropTarget?.index === kIdx;
                    const customStyle = resolveKeyCustomDesignStyle(
                      key.designMode,
                      key.customCss,
                      key.customXml
                    );
                    const perThemeKey = activeTheme.perKeyStyles?.[key.id];
                    const flexGrowVal = key.widthPx ? undefined : key.width ?? 1;

                    return (
                      <button
                        key={key.id}
                        type="button"
                        data-studio-key-id={key.id}
                        onPointerDown={(e) => handlePreviewKeyPointerDown(key, row.id, kIdx, e)}
                        onClick={() => {
                          if (suppressNextClickRef.current) {
                            suppressNextClickRef.current = false;
                            return;
                          }
                          setSelectedRowId(row.id);
                          setSelectedKeyId(key.id);
                          onSelectKeyForSizing?.(key.id);
                        }}
                        style={{
                          flex: flexGrowVal ? `${flexGrowVal} 1 0%` : '0 0 auto',
                          width: key.widthPx ? `${key.widthPx}px` : undefined,
                          height: `${key.heightPx ?? rowHeight}px`,
                          marginLeft: key.marginLeft ? `${key.marginLeft}px` : undefined,
                          marginRight: key.marginRight ? `${key.marginRight}px` : undefined,
                          fontFamily: layoutFontFamily,
                          fontSize: `${key.fontSizePx ?? activeTheme.keyStyle.fontSize ?? state.size.fontSizePx}px`,
                          fontWeight: key.fontWeight ?? activeTheme.keyStyle.fontWeight ?? 600,
                          backgroundColor: isSpecial
                            ? activeTheme.specialKeyBgColor
                            : activeTheme.keyStyle.backgroundColor,
                          color: isSpecial
                            ? activeTheme.specialKeyTextColor
                            : activeTheme.keyStyle.textColor,
                          borderRadius: shapePatch.borderRadius,
                          clipPath: shapePatch.clipPath,
                          boxShadow: shapePatch.boxShadowExtra,
                          ...perThemeKey,
                          ...customStyle,
                        }}
                        className={`relative overflow-hidden flex items-center justify-center px-1 transition-all cursor-grab active:cursor-grabbing ${
                          isSelected
                            ? 'ring-2 ring-cyan-300 ring-offset-1 ring-offset-slate-900 scale-[1.03] z-10'
                            : 'hover:brightness-110'
                        } ${isDropHere ? 'border-l-4 border-l-amber-400' : ''}`}
                      >
                        {key.keyImageUrl && (
                          <img
                            src={key.keyImageUrl}
                            alt=""
                            className="absolute inset-0 w-full h-full pointer-events-none"
                            style={getKeyImageObjectStyle(key.keyImageScale)}
                          />
                        )}
                        {(key.iconName || key.iconData || key.iconStyleId) &&
                          key.iconScale === 'full_cover' && (
                            <span className="absolute inset-0 z-[5] w-full h-full flex items-center justify-center pointer-events-none overflow-hidden">
                              <KeyIconRenderer
                                iconFormat={key.iconFormat}
                                iconStyleId={key.iconStyleId}
                                iconName={key.iconName}
                                iconData={key.iconData}
                                iconScale={key.iconScale}
                                iconOffsetX={key.iconOffsetX}
                                iconOffsetY={key.iconOffsetY}
                                iconAlpha={key.iconAlpha}
                                className="w-full h-full"
                              />
                            </span>
                          )}
                        <span className="relative z-10 flex items-center justify-center gap-1 truncate max-w-full">
                          {(key.iconName || key.iconData || key.iconStyleId) &&
                            key.iconScale !== 'full_cover' && (
                              <KeyIconRenderer
                                iconFormat={key.iconFormat}
                                iconStyleId={key.iconStyleId}
                                iconName={key.iconName}
                                iconData={key.iconData}
                                iconScale={key.iconScale}
                                iconOffsetX={key.iconOffsetX}
                                iconOffsetY={key.iconOffsetY}
                                iconAlpha={key.iconAlpha}
                                className="w-4 h-4 shrink-0"
                              />
                            )}
                          {(key.label || (!key.iconName && !key.iconData)) && (
                            <span className="truncate">
                              {key.label || (key.role === 'char' ? '?' : 'Select')}
                            </span>
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* Floating drag ghost */}
        {dragState && (
          <div
            className="fixed z-50 pointer-events-none px-3 py-2 rounded-xl bg-sky-500 text-white font-bold text-xs shadow-2xl border border-white/70"
            style={{
              left: dragState.x - dragState.width / 2,
              top: dragState.y - 24,
              minWidth: Math.max(44, dragState.width),
              textAlign: 'center',
            }}
          >
            {dragState.key.label || dragState.key.tapAction || 'Key'}
          </div>
        )}

        {/* Toolbar Below Preview: Add Key, Delete Key, Duplicate Key, Add Row, Remove Row */}
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <button
            type="button"
            onClick={() => setShowAddKeyModal(true)}
            className={GLOSS_BTN_BLUE}
          >
            <Plus className="w-4 h-4" />
            Add Key
          </button>
          <button
            type="button"
            disabled={!selectedKey}
            onClick={handleDeleteSelectedKey}
            className={`${GLOSS_BTN_ROSE} disabled:opacity-45`}
          >
            <Trash2 className="w-4 h-4" />
            Delete Key
          </button>
          <button
            type="button"
            disabled={!selectedKey}
            onClick={handleDuplicateSelectedKey}
            className={`${GLOSS_BTN_GLASS} disabled:opacity-45`}
          >
            <CopyPlus className="w-4 h-4 text-indigo-600" />
            Duplicate Key
          </button>
          <button type="button" onClick={handleAddRow} className={GLOSS_BTN_EMERALD}>
            <Plus className="w-4 h-4" />
            Add Row
          </button>
          <button
            type="button"
            disabled={editingLayout.rows.length <= 1}
            onClick={handleRemoveRow}
            className={`${GLOSS_BTN_GLASS} disabled:opacity-45 text-rose-700`}
          >
            <Trash2 className="w-4 h-4" />
            Remove Row
          </button>
        </div>

        {/* Key Left/Right & Row Up/Down Move + Live Key Width (Weight & px) & Row Height Sliders */}
        <div className={`${GLASS_SUBCARD} p-2.5 space-y-2`}>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="p-1 rounded-lg bg-sky-50 text-sky-600 border border-sky-100 shrink-0" title="Move Key / Row">
              <GripHorizontal className="w-4 h-4" />
            </span>
            <button
              type="button"
              disabled={!selectedKey}
              onClick={() => handleMoveKey(-1)}
              className={GLOSS_BTN_GLASS}
            >
              <ArrowLeft className="w-4 h-4" />
              Key Left
            </button>
            <button
              type="button"
              disabled={!selectedKey}
              onClick={() => handleMoveKey(1)}
              className={GLOSS_BTN_GLASS}
            >
              Key Right
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              disabled={!selectedKeyRow}
              onClick={() => handleMoveRow(-1)}
              className={GLOSS_BTN_GLASS}
            >
              <ArrowUp className="w-4 h-4" />
              Row Up
            </button>
            <button
              type="button"
              disabled={!selectedKeyRow}
              onClick={() => handleMoveRow(1)}
              className={GLOSS_BTN_GLASS}
            >
              <ArrowDown className="w-4 h-4" />
              Row Down
            </button>
          </div>

          {(() => {
            const isPxWidth = Boolean(
              selectedKey && selectedKey.widthPx !== undefined && selectedKey.widthPx > 0
            );
            const isWeightWidth = !isPxWidth;

            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {/* Column 1: Key Width Sliders (Weight on top, px directly below) */}
                <div className="space-y-2">
                  {/* 1. Key Width (Weight) Slider */}
                  <div
                    className={`rounded-xl p-2 space-y-1 transition-all ${
                      isWeightWidth
                        ? 'bg-white/90 border border-blue-300 ring-1 ring-blue-400/20 shadow-xs'
                        : 'bg-slate-100/70 border border-slate-200/80 opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={!selectedKey}
                        onClick={() => {
                          if (!selectedKey) return;
                          mutateSelectedKey((k) => ({
                            ...k,
                            width: k.width ?? 1,
                            widthPx: undefined,
                          }));
                        }}
                        className="flex items-center gap-1.5 text-left text-xs font-bold text-slate-800 disabled:opacity-50"
                        title="Click to use Width (Weight)"
                      >
                        <span
                          className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            isWeightWidth
                              ? 'border-blue-600 bg-blue-600'
                              : 'border-slate-400 bg-white'
                          }`}
                        >
                          {isWeightWidth && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                        <span>Key Width (Weight)</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                            isWeightWidth
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {isWeightWidth ? 'Active' : 'Deactivated'}
                        </span>
                      </button>

                      <input
                        type="number"
                        min={0.4}
                        max={6}
                        step={0.05}
                        disabled={!selectedKey || !isWeightWidth}
                        value={Number((selectedKey?.width ?? 1).toFixed(2))}
                        onChange={(e) => {
                          const val = Math.max(0.4, Math.min(6, Number(e.target.value) || 1));
                          mutateSelectedKey((k) => ({ ...k, width: val, widthPx: undefined }));
                        }}
                        className={`w-20 rounded-xl border-2 px-2 py-0.5 text-xs font-mono-tabular text-right font-bold focus:outline-none ${
                          isWeightWidth
                            ? 'border-sky-300/80 bg-white text-slate-900 focus:border-blue-500'
                            : 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      />
                    </div>
                    <input
                      type="range"
                      min={0.4}
                      max={6}
                      step={0.05}
                      disabled={!selectedKey || !isWeightWidth}
                      value={selectedKey?.width ?? 1}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        mutateSelectedKey((k) => ({ ...k, width: val, widthPx: undefined }));
                      }}
                      className={`w-full ${
                        isWeightWidth ? 'accent-blue-600 cursor-pointer' : 'accent-slate-400 cursor-not-allowed'
                      }`}
                    />
                  </div>

                  {/* 2. Key Width (px) Slider (Directly below Key Width (Weight)) */}
                  <div
                    className={`rounded-xl p-2 space-y-1 transition-all ${
                      isPxWidth
                        ? 'bg-white/90 border border-emerald-300 ring-1 ring-emerald-400/20 shadow-xs'
                        : 'bg-slate-100/70 border border-slate-200/80 opacity-55'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        disabled={!selectedKey}
                        onClick={() => {
                          if (!selectedKey) return;
                          const initialPx =
                            selectedKey.widthPx ??
                            Math.max(20, Math.min(240, Math.round((selectedKey.width ?? 1) * 36)));
                          mutateSelectedKey((k) => ({
                            ...k,
                            widthPx: initialPx,
                          }));
                        }}
                        className="flex items-center gap-1.5 text-left text-xs font-bold text-slate-800 disabled:opacity-50"
                        title="Click to use Width (px)"
                      >
                        <span
                          className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            isPxWidth
                              ? 'border-emerald-600 bg-emerald-600'
                              : 'border-slate-400 bg-white'
                          }`}
                        >
                          {isPxWidth && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                        <span>Key Width (px)</span>
                        <span
                          className={`text-[10px] px-1.5 py-0.2 rounded font-semibold ${
                            isPxWidth
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {isPxWidth ? 'Active' : 'Deactivated'}
                        </span>
                      </button>

                      <input
                        type="number"
                        min={20}
                        max={240}
                        step={1}
                        disabled={!selectedKey || !isPxWidth}
                        value={
                          isPxWidth
                            ? selectedKey?.widthPx ?? 36
                            : Math.max(20, Math.min(240, Math.round((selectedKey?.width ?? 1) * 36)))
                        }
                        onChange={(e) => {
                          const val = Math.max(20, Math.min(240, Number(e.target.value) || 36));
                          mutateSelectedKey((k) => ({ ...k, widthPx: val }));
                        }}
                        className={`w-20 rounded-xl border-2 px-2 py-0.5 text-xs font-mono-tabular text-right font-bold focus:outline-none ${
                          isPxWidth
                            ? 'border-emerald-300/80 bg-white text-slate-900 focus:border-emerald-500'
                            : 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      />
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={240}
                      step={1}
                      disabled={!selectedKey || !isPxWidth}
                      value={
                        isPxWidth
                          ? selectedKey?.widthPx ?? 36
                          : Math.max(20, Math.min(240, Math.round((selectedKey?.width ?? 1) * 36)))
                      }
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        mutateSelectedKey((k) => ({ ...k, widthPx: val }));
                      }}
                      className={`w-full ${
                        isPxWidth ? 'accent-emerald-600 cursor-pointer' : 'accent-slate-400 cursor-not-allowed'
                      }`}
                    />
                  </div>
                </div>

                {/* Column 2: Row Height Slider + Input */}
                <div className="rounded-xl bg-white/80 border border-sky-200/75 p-2 space-y-1 h-fit">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800">Row Height (px)</span>
                    <input
                      type="number"
                      min={28}
                      max={96}
                      step={1}
                      disabled={!selectedKeyRow}
                      value={selectedKeyRow?.heightPx ?? state.size.rowHeightPx}
                      onChange={(e) => {
                        const val = Math.max(28, Math.min(96, Number(e.target.value) || state.size.rowHeightPx));
                        if (!selectedKeyRow) return;
                        mutateLayout((l) => ({
                          ...l,
                          rows: l.rows.map((r) =>
                            r.id === selectedKeyRow.id ? { ...r, heightPx: val } : r
                          ),
                        }));
                      }}
                      className="w-20 rounded-xl border-2 border-sky-300/80 bg-white px-2 py-0.5 text-xs font-mono-tabular text-right font-bold focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <input
                    type="range"
                    min={28}
                    max={96}
                    step={1}
                    disabled={!selectedKeyRow}
                    value={selectedKeyRow?.heightPx ?? state.size.rowHeightPx}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (!selectedKeyRow) return;
                      mutateLayout((l) => ({
                        ...l,
                        rows: l.rows.map((r) =>
                          r.id === selectedKeyRow.id ? { ...r, heightPx: val } : r
                        ),
                      }));
                    }}
                    className="w-full accent-emerald-600"
                  />
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* 4. SELECTED KEY INSPECTOR: SWITCH (Key View | Key Property) + LABEL & ACTION */}
      {selectedKey && (
        <div className={`${GLASS_CARD} p-2.5 sm:p-3 space-y-2.5 bg-violet-50/45 border-violet-200`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
              Key: {selectedKey.label || selectedKey.tapAction || 'Unassigned'}
            </h3>

            {/* Switch Button: Key View vs Key Property */}
            <div className="inline-flex p-1 rounded-2xl bg-slate-200/75 border border-sky-200/80 shadow-inner">
              <button
                type="button"
                onClick={() => setKeyEditorMode('view')}
                className={`min-h-[38px] px-3.5 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                  keyEditorMode === 'view'
                    ? 'text-white bg-gradient-to-b from-blue-400 to-blue-700 shadow-md'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Type className="w-3.5 h-3.5" />
                Key View
              </button>
              <button
                type="button"
                onClick={() => setKeyEditorMode('property')}
                className={`min-h-[38px] px-3.5 py-1 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
                  keyEditorMode === 'property'
                    ? 'text-white bg-gradient-to-b from-indigo-400 to-indigo-700 shadow-md'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                Key Property
              </button>
            </div>
          </div>

          {/* MODE B: KEY PROPERTY (6 Sliders + Inputs; hides Label & Action) */}
          {keyEditorMode === 'property' && (
            <div className="space-y-2 pt-0.5">
              <div className="flex items-center justify-end">
                <button
                  type="button"
                  onClick={() =>
                    mutateSelectedKey((k) => ({
                      ...k,
                      widthPx: undefined,
                      heightPx: undefined,
                      marginLeft: undefined,
                      marginRight: undefined,
                      fontSizePx: undefined,
                      fontWeight: undefined,
                    }))
                  }
                  className="text-xs font-semibold text-rose-700 hover:underline inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-rose-50"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Key Properties
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  {
                    label: 'Key Width (px)',
                    value: selectedKey.widthPx ?? 36,
                    min: 20,
                    max: 240,
                    step: 1,
                    onChange: (v: number) => mutateSelectedKey((k) => ({ ...k, widthPx: v })),
                  },
                  {
                    label: 'Key Height (px)',
                    value: selectedKey.heightPx ?? (selectedKeyRow?.heightPx ?? state.size.rowHeightPx),
                    min: 24,
                    max: 120,
                    step: 1,
                    onChange: (v: number) => mutateSelectedKey((k) => ({ ...k, heightPx: v })),
                  },
                  {
                    label: 'Left Margin (px)',
                    value: selectedKey.marginLeft ?? 0,
                    min: 0,
                    max: 36,
                    step: 1,
                    onChange: (v: number) => mutateSelectedKey((k) => ({ ...k, marginLeft: v })),
                  },
                  {
                    label: 'Right Margin (px)',
                    value: selectedKey.marginRight ?? 0,
                    min: 0,
                    max: 36,
                    step: 1,
                    onChange: (v: number) => mutateSelectedKey((k) => ({ ...k, marginRight: v })),
                  },
                  {
                    label: 'Font Size (px)',
                    value: selectedKey.fontSizePx ?? state.size.fontSizePx,
                    min: 9,
                    max: 34,
                    step: 1,
                    onChange: (v: number) => mutateSelectedKey((k) => ({ ...k, fontSizePx: v })),
                  },
                  {
                    label: 'Font Weight',
                    value: selectedKey.fontWeight ?? activeTheme.keyStyle.fontWeight ?? 600,
                    min: 300,
                    max: 900,
                    step: 100,
                    onChange: (v: number) => mutateSelectedKey((k) => ({ ...k, fontWeight: v })),
                  },
                ].map((item) => (
                  <div
                    key={item.label}
                    className={`${GLASS_SUBCARD} p-3 space-y-1.5`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-800">{item.label}</span>
                      <input
                        type="number"
                        min={item.min}
                        max={item.max}
                        step={item.step}
                        value={item.value}
                        onChange={(e) => {
                          const n = Number(e.target.value);
                          if (!Number.isNaN(n)) {
                            item.onChange(Math.max(item.min, Math.min(item.max, n)));
                          }
                        }}
                        className="w-20 rounded-xl border-2 border-sky-300/80 bg-white px-2 py-0.5 text-xs font-mono-tabular text-right font-bold focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <input
                      type="range"
                      min={item.min}
                      max={item.max}
                      step={item.step}
                      value={item.value}
                      onChange={(e) => item.onChange(Number(e.target.value))}
                      className="w-full accent-indigo-600"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MODE A: KEY VIEW -> LABEL & ACTION (Collapsible) */}
          {keyEditorMode === 'view' && (
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setLabelActionExpanded((v) => !v)}
                className="w-full min-h-[40px] px-3.5 py-2 rounded-2xl bg-gradient-to-r from-white/95 via-sky-50/85 to-indigo-50/85 border border-sky-200/80 shadow-sm flex items-center justify-between text-xs sm:text-sm font-extrabold text-slate-900"
              >
                <span className="flex items-center gap-2">
                  <Settings2 className="w-4 h-4 text-blue-600" />
                  Label & Action
                </span>
                {labelActionExpanded ? (
                  <ChevronUp className="w-4 h-4 text-slate-600" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-600" />
                )}
              </button>

              {labelActionExpanded && (
                <div className="space-y-2.5 pt-0.5">
                  {/* ================== CHARACTER KEY LABEL & ACTION ================== */}
                  {isCharKey ? (
                    <div className="space-y-2.5">
                      {/* Normal Key Label & Shift Key Label */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        <label className="block">
                          <span className="text-[11px] font-bold text-slate-700 block mb-0.5">
                            Normal Key Label
                          </span>
                          <input
                            type="text"
                            value={selectedKey.label}
                            onChange={(e) =>
                              mutateSelectedKey((k) => ({ ...k, label: e.target.value }))
                            }
                            className={`${studioInput('cyan')} font-bold`}
                          />
                        </label>
                        <label className="block">
                          <span className="text-[11px] font-bold text-slate-700 block mb-0.5">
                            Shift Key Label
                          </span>
                          <input
                            type="text"
                            value={selectedKey.shiftLabel ?? ''}
                            onChange={(e) =>
                              mutateSelectedKey((k) => ({ ...k, shiftLabel: e.target.value }))
                            }
                            placeholder={selectedKey.shiftOutput || 'Shift label'}
                            className={`${studioInput('fuchsia')} font-bold`}
                          />
                        </label>
                      </div>

                      {/* Normal vs Shift Mode Selector */}
                      <div className="flex flex-wrap items-center justify-between gap-2 p-2 rounded-2xl bg-slate-900/5 border border-sky-200/75">
                        <span className="text-xs font-bold text-slate-800 px-1">
                          Output & Condition Mode:
                        </span>
                        <div className="grid grid-cols-2 gap-1.5">
                          <button
                            type="button"
                            onClick={() => setCharBehaviorMode('normal')}
                            className={
                              charBehaviorMode === 'normal' ? GLOSS_BTN_BLUE : GLOSS_BTN_GLASS
                            }
                          >
                            Normal Mode
                          </button>
                          <button
                            type="button"
                            onClick={() => setCharBehaviorMode('shift')}
                            className={
                              charBehaviorMode === 'shift' ? GLOSS_BTN_AMBER : GLOSS_BTN_GLASS
                            }
                          >
                            Shift Mode
                          </button>
                        </div>
                      </div>

                      {/* Base Outputs (Single / Double / Triple Press for Normal or Shift) */}
                      <div className={`${GLASS_SUBCARD} p-2.5 space-y-2`}>
                        <span className="text-xs font-extrabold text-slate-900 block">
                          {charBehaviorMode === 'shift'
                            ? 'Shift Base Press Outputs'
                            : 'Normal Base Press Outputs'}
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <label className="block">
                            <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                              Single Press
                            </span>
                            <input
                              type="text"
                              value={
                                charBehaviorMode === 'shift'
                                  ? selectedKey.shiftOutput
                                  : selectedKey.singlePress
                              }
                              onChange={(e) =>
                                mutateSelectedKey((k) =>
                                  charBehaviorMode === 'shift'
                                    ? { ...k, shiftOutput: e.target.value }
                                    : { ...k, singlePress: e.target.value }
                                )
                              }
                              className={studioInput('emerald')}
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                              Double Press
                            </span>
                            <input
                              type="text"
                              value={
                                charBehaviorMode === 'shift'
                                  ? selectedKey.shiftDoublePress ?? ''
                                  : selectedKey.doublePress
                              }
                              onChange={(e) =>
                                mutateSelectedKey((k) =>
                                  charBehaviorMode === 'shift'
                                    ? { ...k, shiftDoublePress: e.target.value }
                                    : { ...k, doublePress: e.target.value }
                                )
                              }
                              className={studioInput('violet')}
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                              Triple Press
                            </span>
                            <input
                              type="text"
                              value={
                                charBehaviorMode === 'shift'
                                  ? selectedKey.shiftTriplePress ?? ''
                                  : selectedKey.triplePress
                              }
                              onChange={(e) =>
                                mutateSelectedKey((k) =>
                                  charBehaviorMode === 'shift'
                                    ? { ...k, shiftTriplePress: e.target.value }
                                    : { ...k, triplePress: e.target.value }
                                )
                              }
                              className={studioInput('rose')}
                            />
                          </label>
                        </div>
                      </div>

                      {/* 1. শব্দের শুরুতে Single / Double / Triple */}
                      <div className={`${GLASS_SUBCARD} p-2.5 space-y-2`}>
                        <span className="text-xs font-extrabold text-slate-900 block">
                          Word Start
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <label className="block">
                            <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                              Single Press
                            </span>
                            <input
                              type="text"
                              value={
                                activeBehavior.wordStartSingle ??
                                activeBehavior.atSentenceStart ??
                                ''
                              }
                              onChange={(e) =>
                                updateActiveBehavior({
                                  wordStartSingle: e.target.value,
                                  atSentenceStart: e.target.value,
                                })
                              }
                              placeholder="যেমন: অ"
                              className={studioCompact('sky')}
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                              Double Press
                            </span>
                            <input
                              type="text"
                              value={activeBehavior.wordStartDouble ?? ''}
                              onChange={(e) =>
                                updateActiveBehavior({ wordStartDouble: e.target.value })
                              }
                              placeholder="যেমন: আ"
                              className={studioCompact('indigo')}
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                              Triple Press
                            </span>
                            <input
                              type="text"
                              value={activeBehavior.wordStartTriple ?? ''}
                              onChange={(e) =>
                                updateActiveBehavior({ wordStartTriple: e.target.value })
                              }
                              placeholder="যেমন: অ্যা"
                              className={studioCompact('amber')}
                            />
                          </label>
                        </div>
                      </div>

                      {/* 2. After Karcinho Single / Double / Triple */}
                      <div className={`${GLASS_SUBCARD} p-2.5 space-y-2`}>
                        <span className="text-xs font-extrabold text-slate-900 block">
                          After Karcinho
                        </span>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <label className="block">
                            <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                              Single Press
                            </span>
                            <input
                              type="text"
                              value={
                                activeBehavior.afterKarcinhoSingle ??
                                activeBehavior.afterKarcinho ??
                                ''
                              }
                              onChange={(e) =>
                                updateActiveBehavior({
                                  afterKarcinhoSingle: e.target.value,
                                  afterKarcinho: e.target.value,
                                })
                              }
                              className={studioCompact('teal')}
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                              Double Press
                            </span>
                            <input
                              type="text"
                              value={activeBehavior.afterKarcinhoDouble ?? ''}
                              onChange={(e) =>
                                updateActiveBehavior({ afterKarcinhoDouble: e.target.value })
                              }
                              className={studioCompact('fuchsia')}
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                              Triple Press
                            </span>
                            <input
                              type="text"
                              value={activeBehavior.afterKarcinhoTriple ?? ''}
                              onChange={(e) =>
                                updateActiveBehavior({ afterKarcinhoTriple: e.target.value })
                              }
                              className={studioCompact('orange')}
                            />
                          </label>
                        </div>
                      </div>

                      {/* 3. After Consonant (S/D/T x Keep Prev vs Replace Prev) */}
                      <div className={`${GLASS_SUBCARD} p-2.5 space-y-2`}>
                        <span className="text-xs font-extrabold text-slate-900 block">
                          After Consonant
                        </span>
                        {(['single', 'double', 'triple'] as const).map((tap) => {
                          const cond = activeBehavior.afterConsonantCond?.[tap];
                          const fallbackOut =
                            tap === 'single'
                              ? activeBehavior.afterConsonant
                              : tap === 'double'
                              ? activeBehavior.afterConsonantDouble
                              : activeBehavior.afterConsonantTriple;
                          return (
                            <div
                              key={tap}
                              className="grid grid-cols-1 sm:grid-cols-[84px_1fr_1fr] gap-1.5 items-center bg-white/80 rounded-xl p-1.5 border border-sky-200/70"
                            >
                              <span className="text-xs font-bold capitalize text-sky-800 px-1">
                                {tap} Press
                              </span>
                              <input
                                type="text"
                                value={cond?.output ?? fallbackOut ?? ''}
                                onChange={(e) =>
                                  updateTripletField(
                                    'afterConsonantCond',
                                    tap,
                                    'output',
                                    e.target.value
                                  )
                                }
                                placeholder="আগের বর্ণ ঠিক রেখে output (যেমন: া)"
                                className={STUDIO_COMPACT_INPUT_CLS}
                              />
                              <input
                                type="text"
                                value={cond?.replacePrevOutput ?? ''}
                                onChange={(e) =>
                                  updateTripletField(
                                    'afterConsonantCond',
                                    tap,
                                    'replacePrevOutput',
                                    e.target.value
                                  )
                                }
                                placeholder="আগের বর্ণসহ পরিবর্তন হয়ে output"
                                className="w-full min-h-[36px] rounded-xl border-2 border-amber-300/85 bg-amber-50/50 px-2.5 py-1 text-xs focus:outline-none focus:border-amber-500"
                              />
                            </div>
                          );
                        })}
                      </div>

                      {/* 4. After Vowel (S/D/T x Keep Prev vs Replace Prev) */}
                      <div className={`${GLASS_SUBCARD} p-2.5 space-y-2`}>
                        <span className="text-xs font-extrabold text-slate-900 block">
                          After Vowel
                        </span>
                        {(['single', 'double', 'triple'] as const).map((tap) => {
                          const cond = activeBehavior.afterVowelCond?.[tap];
                          const fallbackOut =
                            tap === 'single'
                              ? activeBehavior.afterVowel
                              : tap === 'double'
                              ? activeBehavior.afterVowelDouble
                              : activeBehavior.afterVowelTriple;
                          return (
                            <div
                              key={tap}
                              className="grid grid-cols-1 sm:grid-cols-[84px_1fr_1fr] gap-1.5 items-center bg-white/80 rounded-xl p-1.5 border border-sky-200/70"
                            >
                              <span className="text-xs font-bold capitalize text-emerald-800 px-1">
                                {tap} Press
                              </span>
                              <input
                                type="text"
                                value={cond?.output ?? fallbackOut ?? ''}
                                onChange={(e) =>
                                  updateTripletField('afterVowelCond', tap, 'output', e.target.value)
                                }
                                placeholder="আগের বর্ণ ঠিক রেখে output"
                                className={STUDIO_COMPACT_INPUT_CLS}
                              />
                              <input
                                type="text"
                                value={cond?.replacePrevOutput ?? ''}
                                onChange={(e) =>
                                  updateTripletField(
                                    'afterVowelCond',
                                    tap,
                                    'replacePrevOutput',
                                    e.target.value
                                  )
                                }
                                placeholder="আগের বর্ণসহ পরিবর্তন হয়ে output"
                                className="w-full min-h-[36px] rounded-xl border-2 border-amber-300/85 bg-amber-50/50 px-2.5 py-1 text-xs focus:outline-none focus:border-amber-500"
                              />
                            </div>
                          );
                        })}
                      </div>

                      {/* 5. After Specific Char / String (S/D/T x Keep Prev vs Replace Prev) */}
                      <div className={`${GLASS_SUBCARD} p-2.5 space-y-2`}>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-900">
                            After Specific Char
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveBehavior({
                                afterCharRules: [
                                  ...afterCharRules,
                                  { chars: '', output: '', replaceOutput: '' },
                                ],
                              })
                            }
                            className="min-h-[34px] px-3 py-1 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add Rule
                          </button>
                        </div>

                        {afterCharRules.length > 0 && (
                          <div className="space-y-2">
                            {afterCharRules.map((rule, rIdx) => {
                              const updateRule = (patch: Partial<KeyAfterCharRule>) => {
                                const next = [...afterCharRules];
                                next[rIdx] = { ...next[rIdx], ...patch };
                                updateActiveBehavior({ afterCharRules: next });
                              };
                              return (
                                <div
                                  key={rIdx}
                                  className="rounded-xl bg-white/85 border border-sky-200/70 p-2 space-y-1.5 shadow-sm"
                                >
                                  <div className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      value={rule.chars}
                                      onChange={(e) => updateRule({ chars: e.target.value })}
                                      placeholder="নির্দিষ্ট পূর্বের বর্ণ বা বর্ণসমষ্টি (যেমন: ক,গ বা অ)"
                                      className={`${STUDIO_COMPACT_INPUT_CLS} flex-1 font-semibold`}
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        updateActiveBehavior({
                                          afterCharRules: afterCharRules.filter((_, i) => i !== rIdx),
                                        })
                                      }
                                      className="min-w-[36px] min-h-[36px] rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                                    <div className="space-y-1 bg-slate-50 p-1.5 rounded-xl">
                                      <span className="text-[10px] font-bold text-slate-600 uppercase">
                                        Single
                                      </span>
                                      <input
                                        type="text"
                                        value={rule.replacePrev ? '' : rule.output}
                                        onChange={(e) =>
                                          updateRule({ output: e.target.value, replacePrev: false })
                                        }
                                        placeholder="আগেরটি রেখে"
                                        className={STUDIO_COMPACT_INPUT_CLS}
                                      />
                                      <input
                                        type="text"
                                        value={
                                          rule.replaceOutput ?? (rule.replacePrev ? rule.output : '')
                                        }
                                        onChange={(e) => updateRule({ replaceOutput: e.target.value })}
                                        placeholder="আগেরটিসহ বদলে"
                                        className="w-full min-h-[34px] rounded-xl border-2 border-amber-300/85 bg-amber-50/50 px-2.5 py-1 text-xs focus:outline-none focus:border-amber-500"
                                      />
                                    </div>
                                    <div className="space-y-1 bg-slate-50 p-1.5 rounded-xl">
                                      <span className="text-[10px] font-bold text-slate-600 uppercase">
                                        Double
                                      </span>
                                      <input
                                        type="text"
                                        value={rule.doubleOutput ?? ''}
                                        onChange={(e) => updateRule({ doubleOutput: e.target.value })}
                                        placeholder="আগেরটি রেখে"
                                        className={STUDIO_COMPACT_INPUT_CLS}
                                      />
                                      <input
                                        type="text"
                                        value={rule.doubleReplaceOutput ?? ''}
                                        onChange={(e) =>
                                          updateRule({ doubleReplaceOutput: e.target.value })
                                        }
                                        placeholder="আগেরটিসহ বদলে"
                                        className="w-full min-h-[34px] rounded-xl border-2 border-amber-300/85 bg-amber-50/50 px-2.5 py-1 text-xs focus:outline-none focus:border-amber-500"
                                      />
                                    </div>
                                    <div className="space-y-1 bg-slate-50 p-1.5 rounded-xl">
                                      <span className="text-[10px] font-bold text-slate-600 uppercase">
                                        Triple
                                      </span>
                                      <input
                                        type="text"
                                        value={rule.tripleOutput ?? ''}
                                        onChange={(e) => updateRule({ tripleOutput: e.target.value })}
                                        placeholder="আগেরটি রেখে"
                                        className={STUDIO_COMPACT_INPUT_CLS}
                                      />
                                      <input
                                        type="text"
                                        value={rule.tripleReplaceOutput ?? ''}
                                        onChange={(e) =>
                                          updateRule({ tripleReplaceOutput: e.target.value })
                                        }
                                        placeholder="আগেরটিসহ বদলে"
                                        className="w-full min-h-[34px] rounded-xl border-2 border-amber-300/85 bg-amber-50/50 px-2.5 py-1 text-xs focus:outline-none focus:border-amber-500"
                                      />
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* 6. Before Next Char + Space + Long Press Output & Action */}
                      <div className={`${GLASS_SUBCARD} p-2.5 space-y-2`}>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-900">
                            Before Next Char & Long Press
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateActiveBehavior({
                                beforeNextCharRules: [
                                  ...beforeNextCharRules,
                                  { nextChars: '', output: '' },
                                ],
                              })
                            }
                            className="min-h-[32px] px-2.5 py-1 rounded-xl bg-indigo-600 text-white text-xs font-bold inline-flex items-center gap-1"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Next-Char Rule
                          </button>
                        </div>

                        {beforeNextCharRules.map((rule, idx) => (
                          <div key={idx} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-1.5 bg-white/85 p-1.5 rounded-xl">
                            <input
                              type="text"
                              value={rule.nextChars}
                              onChange={(e) => {
                                const next = [...beforeNextCharRules];
                                next[idx] = { ...next[idx], nextChars: e.target.value };
                                updateActiveBehavior({ beforeNextCharRules: next });
                              }}
                              placeholder="পরের টাইপ করা বর্ণ (যেমন: ষ)"
                              className={STUDIO_COMPACT_INPUT_CLS}
                            />
                            <input
                              type="text"
                              value={rule.output}
                              onChange={(e) => {
                                const next = [...beforeNextCharRules];
                                next[idx] = { ...next[idx], output: e.target.value };
                                updateActiveBehavior({ beforeNextCharRules: next });
                              }}
                              placeholder="সম্মিলিত আউটপুট (যেমন: ক্ষ)"
                              className={STUDIO_COMPACT_INPUT_CLS}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateActiveBehavior({
                                  beforeNextCharRules: beforeNextCharRules.filter((_, i) => i !== idx),
                                })
                              }
                              className="min-w-[36px] min-h-[36px] rounded-xl text-rose-600 hover:bg-rose-50 flex items-center justify-center"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-0.5">
                          <label className="block">
                            <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                              Long Press (Keep Prev)
                            </span>
                            <input
                              type="text"
                              value={
                                activeBehavior.longPressKeepOutput ??
                                selectedKey.longPressOutput ??
                                ''
                              }
                              onChange={(e) => {
                                const v = e.target.value;
                                updateActiveBehavior({ longPressKeepOutput: v });
                                if (charBehaviorMode === 'normal') {
                                  mutateSelectedKey((k) => ({ ...k, longPressOutput: v }));
                                }
                              }}
                              placeholder="যেমন: ঁ বা @"
                              className={STUDIO_COMPACT_INPUT_CLS}
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                              Long Press (Replace Prev)
                            </span>
                            <input
                              type="text"
                              value={
                                activeBehavior.longPressReplacePrevOutput ??
                                selectedKey.longPressReplacePrevOutput ??
                                ''
                              }
                              onChange={(e) => {
                                const v = e.target.value;
                                updateActiveBehavior({ longPressReplacePrevOutput: v });
                                if (charBehaviorMode === 'normal') {
                                  mutateSelectedKey((k) => ({
                                    ...k,
                                    longPressReplacePrevOutput: v,
                                  }));
                                }
                              }}
                              placeholder="যেমন: ক্র"
                              className="w-full min-h-[36px] rounded-xl border-2 border-amber-300/85 bg-amber-50/50 px-2.5 py-1 text-xs focus:outline-none focus:border-amber-500"
                            />
                          </label>
                          <label className="block">
                            <span className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                              Long Press Action
                            </span>
                            <select
                              value={selectedKey.longPressAction}
                              onChange={(e) =>
                                mutateSelectedKey((k) => ({
                                  ...k,
                                  longPressAction: e.target.value as LongPressAction,
                                }))
                              }
                              className={`${STUDIO_COMPACT_INPUT_CLS} font-semibold`}
                            >
                              {LONG_PRESS_ACTIONS.map((a) => (
                                <option key={a} value={a}>
                                  {a}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                      </div>
                    </div>
                  ) : (
                    /* ================== FUNCTION KEY LABEL & ACTION ================== */
                    <div className="space-y-2.5">
                      {/* 1st Option: Select Option (41 Function Keys) */}
                      <div className={`${GLASS_SUBCARD} p-2.5 space-y-1.5`}>
                        <label className="block">
                          <span className="text-xs font-extrabold text-slate-900 block mb-1">
                            Function Key
                          </span>
                          <select
                            value={resolvedFuncId}
                            onChange={(e) => handleSelectFunctionPreset(e.target.value)}
                            className={`${studioInput('indigo')} font-bold`}
                          >
                            <option value="">— Select Function Key (1–41) —</option>
                            {(['Core', 'Editing', 'Navigation', 'Tools', 'Window'] as const).map(
                              (grp) => (
                                <optgroup key={grp} label={`${grp} Functions`}>
                                  {STUDIO_FUNCTION_KEYS.filter((f) => f.group === grp).map((fn) => (
                                    <option key={fn.id} value={fn.id}>
                                      {fn.title}
                                    </option>
                                  ))}
                                </optgroup>
                              )
                            )}
                          </select>
                        </label>
                      </div>

                      {/* 6 Sub-options appear ONLY when a Function Key is selected */}
                      {resolvedFuncId && (
                        <div className="space-y-2.5">
                          {/* Sub-option 1: Key Label */}
                          <div className={`${GLASS_SUBCARD} p-2.5`}>
                            <label className="block">
                              <span className="text-xs font-extrabold text-slate-900 block mb-1">
                                Key Label
                              </span>
                              <input
                                type="text"
                                value={selectedKey.label}
                                onChange={(e) =>
                                  mutateSelectedKey((k) => ({ ...k, label: e.target.value }))
                                }
                                placeholder="আইকন শুধু রাখতে চাইলে খালি রাখুন"
                                className={`${studioInput('emerald')} font-bold`}
                              />
                            </label>
                          </div>

                          {/* Sub-option 2: Key Icon (5 Formats x 10 Stylish Presets = 50!) */}
                          <div className={`${GLASS_SUBCARD} p-2.5 space-y-2`}>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                                <Sparkles className="w-4 h-4 text-blue-600" />
                                Key Icon
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => iconFileRef.current?.click()}
                                  className="min-h-[36px] px-3 py-1 rounded-xl bg-blue-600 text-white text-xs font-bold inline-flex items-center gap-1"
                                >
                                  <Upload className="w-3.5 h-3.5" />
                                  Upload Icon
                                </button>
                                {(selectedKey.iconName || selectedKey.iconData) && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      mutateSelectedKey((k) => ({
                                        ...k,
                                        iconName: undefined,
                                        iconData: undefined,
                                        iconStyleId: undefined,
                                      }))
                                    }
                                    className="min-h-[36px] px-2.5 py-1 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold"
                                  >
                                    Clear
                                  </button>
                                )}
                              </div>
                            </div>

                            {/* Format Selector Tabs */}
                            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                              {(
                                [
                                  { id: 'svg', label: 'SVG (10)' },
                                  { id: 'png', label: 'PNG (10)' },
                                  { id: 'animated_svg', label: 'Animated Icon (10)' },
                                  { id: 'lottie_json', label: 'Lottie JSON (10)' },
                                  { id: 'webp', label: 'WebP (10)' },
                                ] as Array<{ id: KeyIconFormat; label: string }>
                              ).map((fmt) => (
                                <button
                                  key={fmt.id}
                                  type="button"
                                  onClick={() => {
                                    const firstId =
                                      fmt.id === 'png'
                                        ? PNG_ICON_STYLE_PRESETS[0].id
                                        : fmt.id === 'webp'
                                        ? WEBP_ICON_STYLE_PRESETS[0].id
                                        : fmt.id === 'animated_svg'
                                        ? ANIMATED_SVG_STYLE_PRESETS[0].id
                                        : fmt.id === 'lottie_json'
                                        ? BUILTIN_LOTTIE_ICON_PRESETS[0].id
                                        : SVG_ICON_STYLE_PRESETS[0].id;
                                    handleApplyIconFormatAndStyle(fmt.id, firstId);
                                  }}
                                  className={`shrink-0 min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                                    selectedIconFormat === fmt.id
                                      ? 'text-white bg-gradient-to-b from-blue-400 to-blue-700 shadow'
                                      : 'bg-white/85 text-slate-800 border border-white'
                                  }`}
                                >
                                  {fmt.label}
                                </button>
                              ))}
                            </div>

                            {/* 10 Stylized Options Grid for Chosen Format */}
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                              {selectedIconFormat === 'lottie_json'
                                ? BUILTIN_LOTTIE_ICON_PRESETS.map((lt) => {
                                    const active = selectedKey.iconStyleId === lt.id;
                                    return (
                                      <button
                                        key={lt.id}
                                        type="button"
                                        onClick={() =>
                                          handleApplyIconFormatAndStyle(
                                            'lottie_json',
                                            lt.id,
                                            lt.json
                                          )
                                        }
                                        className={`min-h-[68px] p-2 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all ${
                                          active
                                            ? 'bg-sky-50 border-blue-500 ring-2 ring-blue-300'
                                            : 'bg-white/85 border-white hover:bg-white'
                                        }`}
                                      >
                                        <KeyIconRenderer
                                          iconFormat="lottie_json"
                                          iconData={lt.json}
                                          className="w-6 h-6"
                                        />
                                        <span className="text-[10px] font-bold text-slate-800 truncate w-full text-center">
                                          {lt.label}
                                        </span>
                                      </button>
                                    );
                                  })
                                : formatStyleList.map((preset) => {
                                    const active = selectedKey.iconStyleId === preset.id;
                                    const fnIconName =
                                      selectedKey.iconName ||
                                      STUDIO_FUNCTION_KEYS.find((f) => f.id === resolvedFuncId)
                                        ?.iconName ||
                                      'sparkle';
                                    return (
                                      <button
                                        key={preset.id}
                                        type="button"
                                        onClick={() =>
                                          handleApplyIconFormatAndStyle(selectedIconFormat, preset.id)
                                        }
                                        className={`min-h-[68px] p-2 rounded-2xl border flex flex-col items-center justify-center gap-1.5 transition-all ${
                                          active
                                            ? 'bg-sky-50 border-blue-500 ring-2 ring-blue-300'
                                            : 'bg-white/85 border-white hover:bg-white'
                                        }`}
                                      >
                                        {selectedIconFormat === 'png' ||
                                        selectedIconFormat === 'webp' ? (
                                          <span
                                            className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shadow-sm border"
                                            style={{
                                              background: `linear-gradient(145deg, ${preset.from}, ${preset.to})`,
                                              color: preset.textColor || '#fff',
                                              borderColor: preset.border || 'rgba(255,255,255,0.75)',
                                            }}
                                          >
                                            <KeyIconRenderer
                                              iconFormat="svg"
                                              iconName={fnIconName}
                                              className="w-4 h-4"
                                            />
                                          </span>
                                        ) : (
                                          <KeyIconRenderer
                                            iconFormat={selectedIconFormat}
                                            iconStyleId={preset.id}
                                            iconName={fnIconName}
                                            className="w-4 h-4"
                                          />
                                        )}
                                        <span className="text-[10px] font-bold text-slate-800 truncate w-full text-center">
                                          {preset.label}
                                        </span>
                                      </button>
                                    );
                                  })}
                            </div>

                            {/* Key Icon Scale, Position (Left/Right/Up/Down) & Alpha Controls */}
                            <div className="rounded-xl bg-white/80 border border-violet-200/80 p-2.5 space-y-2.5">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-extrabold text-slate-900">
                                  Icon Scale, Position &amp; Alpha
                                </span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    mutateSelectedKey((k) => ({
                                      ...k,
                                      iconScale: 'fit_center',
                                      iconOffsetX: 0,
                                      iconOffsetY: 0,
                                      iconAlpha: 1,
                                    }))
                                  }
                                  className="px-2.5 py-1 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold inline-flex items-center gap-1"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                  Reset Icon Transform
                                </button>
                              </div>

                              {/* 7 Scale Type Options */}
                              <div className="space-y-1">
                                <span className="text-[11px] font-bold text-slate-700 block">
                                  Icon Scale
                                </span>
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                                  {SCALE_OPTIONS.map((opt) => {
                                    const active =
                                      (selectedKey.iconScale || 'fit_center') === opt.id;
                                    return (
                                      <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() =>
                                          mutateSelectedKey((k) => ({
                                            ...k,
                                            iconScale: opt.id,
                                          }))
                                        }
                                        className={`min-h-[34px] px-2.5 py-1 rounded-xl border text-[11px] font-bold transition-all ${
                                          active
                                            ? 'border-violet-600 bg-violet-600 text-white shadow-sm'
                                            : 'border-violet-200/80 bg-white text-slate-800 hover:bg-violet-50'
                                        }`}
                                      >
                                        {opt.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>

                              {/* Icon Position (Left / Right / Up / Down) + Sliders */}
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 items-center">
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                                    <span>Icon Position</span>
                                    <span className="font-mono-tabular text-violet-700">
                                      X:{selectedKey.iconOffsetX ?? 0}px · Y:{selectedKey.iconOffsetY ?? 0}px
                                    </span>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        mutateSelectedKey((k) => ({
                                          ...k,
                                          iconOffsetX: Math.max(-50, (k.iconOffsetX ?? 0) - 2),
                                        }))
                                      }
                                      className="min-h-[34px] px-2.5 py-1 rounded-xl border border-sky-300 bg-sky-50 text-sky-900 text-xs font-bold inline-flex items-center gap-1 hover:bg-sky-100"
                                      title="Move Icon Left"
                                    >
                                      <ArrowLeft className="w-3.5 h-3.5" />
                                      বামে
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        mutateSelectedKey((k) => ({
                                          ...k,
                                          iconOffsetX: Math.min(50, (k.iconOffsetX ?? 0) + 2),
                                        }))
                                      }
                                      className="min-h-[34px] px-2.5 py-1 rounded-xl border border-emerald-300 bg-emerald-50 text-emerald-900 text-xs font-bold inline-flex items-center gap-1 hover:bg-emerald-100"
                                      title="Move Icon Right"
                                    >
                                      ডানে
                                      <ArrowRight className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        mutateSelectedKey((k) => ({
                                          ...k,
                                          iconOffsetY: Math.max(-50, (k.iconOffsetY ?? 0) - 2),
                                        }))
                                      }
                                      className="min-h-[34px] px-2.5 py-1 rounded-xl border border-amber-300 bg-amber-50 text-amber-900 text-xs font-bold inline-flex items-center gap-1 hover:bg-amber-100"
                                      title="Move Icon Up"
                                    >
                                      <ArrowUp className="w-3.5 h-3.5" />
                                      উপরে
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        mutateSelectedKey((k) => ({
                                          ...k,
                                          iconOffsetY: Math.min(50, (k.iconOffsetY ?? 0) + 2),
                                        }))
                                      }
                                      className="min-h-[34px] px-2.5 py-1 rounded-xl border border-rose-300 bg-rose-50 text-rose-900 text-xs font-bold inline-flex items-center gap-1 hover:bg-rose-100"
                                      title="Move Icon Down"
                                    >
                                      <ArrowDown className="w-3.5 h-3.5" />
                                      নিচে
                                    </button>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 pt-0.5">
                                    <label className="block">
                                      <span className="text-[10px] font-semibold text-slate-600 block">
                                        Horizontal X ({selectedKey.iconOffsetX ?? 0}px)
                                      </span>
                                      <input
                                        type="range"
                                        min={-50}
                                        max={50}
                                        step={1}
                                        value={selectedKey.iconOffsetX ?? 0}
                                        onChange={(e) =>
                                          mutateSelectedKey((k) => ({
                                            ...k,
                                            iconOffsetX: Number(e.target.value),
                                          }))
                                        }
                                        className="w-full accent-sky-600"
                                      />
                                    </label>
                                    <label className="block">
                                      <span className="text-[10px] font-semibold text-slate-600 block">
                                        Vertical Y ({selectedKey.iconOffsetY ?? 0}px)
                                      </span>
                                      <input
                                        type="range"
                                        min={-50}
                                        max={50}
                                        step={1}
                                        value={selectedKey.iconOffsetY ?? 0}
                                        onChange={(e) =>
                                          mutateSelectedKey((k) => ({
                                            ...k,
                                            iconOffsetY: Number(e.target.value),
                                          }))
                                        }
                                        className="w-full accent-amber-600"
                                      />
                                    </label>
                                  </div>
                                </div>

                                {/* Key Icon Alpha Control Slider */}
                                <div className="rounded-xl bg-fuchsia-50/60 border border-fuchsia-200/80 p-2 space-y-1.5">
                                  <div className="flex items-center justify-between text-[11px] font-bold text-slate-800">
                                    <span>Icon Alpha</span>
                                    <span className="font-mono-tabular text-fuchsia-700">
                                      {Math.round((selectedKey.iconAlpha ?? 1) * 100)}%
                                    </span>
                                  </div>
                                  <input
                                    type="range"
                                    min={0.1}
                                    max={1}
                                    step={0.05}
                                    value={selectedKey.iconAlpha ?? 1}
                                    onChange={(e) =>
                                      mutateSelectedKey((k) => ({
                                        ...k,
                                        iconAlpha: Number(e.target.value),
                                      }))
                                    }
                                    className="w-full accent-fuchsia-600"
                                  />
                                  <div className="flex items-center justify-between text-[10px] text-slate-500">
                                    <span>10%</span>
                                    <span>50%</span>
                                    <span>100%</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Sub-option 3: Key Image */}
                          <div className={`${GLASS_SUBCARD} p-2.5 space-y-2`}>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                                <ImageIcon className="w-4 h-4 text-emerald-600" />
                                Key Image
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => keyImageFileRef.current?.click()}
                                  className="min-h-[36px] px-3 py-1 rounded-xl bg-emerald-600 text-white text-xs font-bold inline-flex items-center gap-1"
                                >
                                  <Upload className="w-3.5 h-3.5" />
                                  Choose Image
                                </button>
                                {selectedKey.keyImageUrl && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      mutateSelectedKey((k) => ({ ...k, keyImageUrl: undefined }))
                                    }
                                    className="min-h-[36px] px-2.5 py-1 rounded-xl bg-rose-50 text-rose-700 text-xs font-bold"
                                  >
                                    Remove
                                  </button>
                                )}
                              </div>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 items-center">
                              <select
                                value={selectedKey.keyImageScale || 'center_crop'}
                                onChange={(e) =>
                                  mutateSelectedKey((k) => ({
                                    ...k,
                                    keyImageScale: e.target.value as KeyImageScaleType,
                                  }))
                                }
                                className={`${studioCompact('emerald')} font-semibold`}
                              >
                                {SCALE_OPTIONS.map((opt) => (
                                  <option key={opt.id} value={opt.id}>
                                    Scale: {opt.label}
                                  </option>
                                ))}
                              </select>
                              {selectedKey.keyImageUrl && (
                                <div className="h-10 rounded-xl overflow-hidden border border-sky-200 shadow-sm">
                                  <img
                                    src={selectedKey.keyImageUrl}
                                    alt="Key preview"
                                    className="w-full h-full object-cover"
                                  />
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Sub-option 4: Key Design (CSS or XML) */}
                          <div className={`${GLASS_SUBCARD} p-2.5 space-y-2`}>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <span className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                                <Palette className="w-4 h-4 text-indigo-600" />
                                Key Design
                              </span>
                              <div className="inline-flex p-1 rounded-xl bg-slate-200/75">
                                {(['css', 'xml'] as KeyDesignMode[]).map((m) => (
                                  <button
                                    key={m}
                                    type="button"
                                    onClick={() =>
                                      mutateSelectedKey((k) => ({
                                        ...k,
                                        designMode: m,
                                        customCss:
                                          m === 'css' && !k.customCss
                                            ? DEFAULT_KEY_CSS_TEMPLATE
                                            : k.customCss,
                                        customXml:
                                          m === 'xml' && !k.customXml
                                            ? DEFAULT_KEY_XML_TEMPLATE
                                            : k.customXml,
                                      }))
                                    }
                                    className={`px-3 py-1 rounded-lg text-xs font-bold uppercase ${
                                      (selectedKey.designMode || 'css') === m
                                        ? 'bg-indigo-600 text-white shadow'
                                        : 'text-slate-700'
                                    }`}
                                  >
                                    {m}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Readymade Liquid Glass & 3D Presets */}
                            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                              {KEY_DESIGN_PRESETS.map((preset) => (
                                <button
                                  key={preset.id}
                                  type="button"
                                  onClick={() =>
                                    mutateSelectedKey((k) => ({
                                      ...k,
                                      designMode: preset.mode,
                                      customCss: preset.css,
                                      customXml: preset.xml,
                                    }))
                                  }
                                  className="shrink-0 min-h-[34px] px-2.5 py-1 rounded-xl bg-white/90 border border-sky-200/80 text-xs font-bold text-slate-800 hover:bg-sky-50"
                                >
                                  {preset.label}
                                </button>
                              ))}
                              <button
                                type="button"
                                onClick={() =>
                                  mutateSelectedKey((k) => ({
                                    ...k,
                                    customCss: undefined,
                                    customXml: undefined,
                                  }))
                                }
                                className="shrink-0 min-h-[34px] px-2.5 py-1 rounded-xl bg-rose-50 text-xs font-bold text-rose-700 border border-rose-200"
                              >
                                Clear Design
                              </button>
                            </div>

                            <textarea
                              rows={3}
                              value={
                                (selectedKey.designMode || 'css') === 'xml'
                                  ? selectedKey.customXml ?? ''
                                  : selectedKey.customCss ?? ''
                              }
                              onChange={(e) => {
                                const mode = selectedKey.designMode || 'css';
                                mutateSelectedKey((k) =>
                                  mode === 'xml'
                                    ? { ...k, customXml: e.target.value }
                                    : { ...k, customCss: e.target.value }
                                );
                              }}
                              placeholder={
                                (selectedKey.designMode || 'css') === 'xml'
                                  ? DEFAULT_KEY_XML_TEMPLATE
                                  : DEFAULT_KEY_CSS_TEMPLATE
                              }
                              className="w-full rounded-2xl border-2 border-indigo-400/80 bg-slate-950 text-sky-100 p-2.5 text-xs font-mono leading-relaxed focus:outline-none focus:border-fuchsia-400"
                            />
                          </div>

                          {/* Sub-option 5 & 6: Long Press Action + Long Press Action Repeat */}
                          <div className={`${GLASS_SUBCARD} p-2.5 grid grid-cols-1 sm:grid-cols-12 gap-2 items-end`}>
                            <label className="sm:col-span-7 block">
                              <span className="text-xs font-extrabold text-slate-900 block mb-0.5">
                                Long Press Action
                              </span>
                              <select
                                value={selectedKey.longPressAction}
                                onChange={(e) =>
                                  mutateSelectedKey((k) => ({
                                    ...k,
                                    longPressAction: e.target.value as LongPressAction,
                                  }))
                                }
                                className={`${studioInput('amber')} font-bold`}
                              >
                                {LONG_PRESS_ACTIONS.map((a) => (
                                  <option key={a} value={a}>
                                    {a}
                                  </option>
                                ))}
                              </select>
                            </label>

                            <div className="sm:col-span-5">
                              <span className="text-xs font-extrabold text-slate-900 block mb-0.5">
                                Long Press Repeat
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  mutateSelectedKey((k) => ({
                                    ...k,
                                    longPressRepeat: !k.longPressRepeat,
                                  }))
                                }
                                className={`w-full ${
                                  selectedKey.longPressRepeat ? GLOSS_BTN_EMERALD : GLOSS_BTN_GLASS
                                }`}
                              >
                                {selectedKey.longPressRepeat ? 'Repeat: ON' : 'Repeat: OFF'}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* 5. BOTTOM FOOTER: Backup, Import & Set Default Button */}
      <div className={`${GLASS_CARD} p-2.5 sm:p-3 flex flex-wrap items-center justify-between gap-2 bg-amber-50/45 border-amber-200`}>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" onClick={handleSafBackup} className={GLOSS_BTN_BLUE}>
            <Save className="w-4 h-4" />
            Backup
          </button>
          <button type="button" onClick={handleSafImport} className={GLOSS_BTN_GLASS}>
            <Upload className="w-4 h-4 text-emerald-600" />
            Import
          </button>
        </div>

        <button
          type="button"
          onClick={handleSetDefaultForCategory}
          className={isCurrentDefault ? GLOSS_BTN_EMERALD : GLOSS_BTN_AMBER}
        >
          <Star className="w-4 h-4" />
          {isCurrentDefault
            ? `Default for ${activeCategoryDef.label} ✓`
            : `Set Default (${activeCategoryDef.label})`}
        </button>
      </div>

      {/* ADD KEY MODAL POPUP: Character Key vs Function Key */}
      {showAddKeyModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/45 backdrop-blur-sm flex items-center justify-center p-4">
          <div className={`${GLASS_CARD} max-w-md w-full p-5 sm:p-6 space-y-4`}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-blue-600" />
                Add New Key
              </h3>
              <button
                type="button"
                onClick={() => setShowAddKeyModal(false)}
                className="min-w-[40px] min-h-[40px] rounded-xl bg-white/85 flex items-center justify-center text-slate-700 hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleAddCharacterKey}
                className="min-h-[84px] p-4 rounded-2xl bg-gradient-to-b from-blue-400 via-blue-500 to-blue-700 text-white border border-blue-200/80 shadow-lg flex flex-col items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all"
              >
                <Type className="w-7 h-7" />
                <span className="text-sm font-extrabold">Character Key</span>
              </button>
              <button
                type="button"
                onClick={handleAddEmptyFunctionKey}
                className="min-h-[84px] p-4 rounded-2xl bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-700 text-white border border-emerald-200/80 shadow-lg flex flex-col items-center justify-center gap-2 hover:brightness-105 active:scale-[0.98] transition-all"
              >
                <Settings2 className="w-7 h-7" />
                <span className="text-sm font-extrabold">Function Key</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING KEY SELECTOR: Previous Key & Next Key */}
      {!showAddKeyModal && flatKeys.length > 0 && (
        <div className="fixed bottom-20 lg:bottom-5 left-3 right-3 sm:left-1/2 sm:right-auto sm:-translate-x-1/2 lg:left-6 lg:translate-x-0 z-30 pointer-events-none flex justify-center lg:justify-start">
          <div className="pointer-events-auto inline-flex items-center gap-1.5 sm:gap-2 px-2.5 py-2 rounded-2xl bg-white/95 backdrop-blur-xl border-2 border-indigo-300/90 shadow-[0_10px_28px_rgba(30,41,59,0.2)]">
            <button
              type="button"
              onClick={() => handleStepKey(-1)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-sm hover:brightness-105 active:scale-[0.97] transition-all"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>Previous Key</span>
            </button>

            <div className="px-2.5 py-1 rounded-xl bg-slate-100 border border-slate-200 text-center min-w-[74px]">
              <div className="text-xs font-extrabold text-slate-900 truncate max-w-[90px]">
                {selectedKey?.label || selectedKey?.singlePress || 'Key'}
              </div>
              <div className="text-[10px] font-semibold text-slate-500 font-mono-tabular">
                {currentFlatKeyIndex + 1}/{flatKeys.length}
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleStepKey(1)}
              className="min-h-[40px] px-3 py-1.5 rounded-xl bg-gradient-to-b from-sky-500 to-blue-700 text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-sm hover:brightness-105 active:scale-[0.97] transition-all"
            >
              <span>Next Key</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
