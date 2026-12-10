import React, { useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  CopyPlus,
  Download,
  GripHorizontal,
  Plus,
  Save,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  KeyBehaviorConfig,
  KeyboardKey,
  KeyboardLayout,
  KeyboardRow,
  KeyRole,
  LayoutCategory,
  LONG_PRESS_ACTIONS,
  LongPressAction,
  TalGolState,
} from '../../types/keyboard';
import { downloadJsonFile } from '../../utils/storage';

interface LayoutsTabProps {
  state: TalGolState;
  activePreviewLayoutId: string;
  onSelectPreviewLayout: (layoutId: string) => void;
  onSelectKeyForSizing?: (keyId: string | null) => void;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

const CATEGORIES: Array<{ id: LayoutCategory; label: string }> = [
  { id: 'custom', label: 'Custom / Main' },
  { id: 'numpad', label: 'Numpad' },
  { id: 'symbol', label: 'Symbol' },
  { id: 'phone', label: 'Theme Switcher' },
  { id: 'calculator', label: 'Simple Calculator' },
  { id: 'edit', label: 'Edit Layout' },
];

type FunctionalPresetGroup = 'core' | 'editing' | 'tools';

interface FunctionalKeyPreset {
  id: string;
  title: string;
  group: FunctionalPresetGroup;
  label: string;
  role: KeyRole;
  width: number;
  singlePress: string;
  tapAction?: LongPressAction;
  longPressAction: LongPressAction;
}

const FUNCTIONAL_KEY_PRESETS: FunctionalKeyPreset[] = [
  // Core Keyboard & Switching Keys
  { id: 'enter', title: 'Enter Key', group: 'core', label: '↵', role: 'enter', width: 1.5, singlePress: '\n', longPressAction: 'None' },
  { id: 'backspace', title: 'Delete / Backspace', group: 'core', label: '⌫', role: 'backspace', width: 1.4, singlePress: '', longPressAction: 'delete all' },
  { id: 'fwd-del', title: 'Forward Delete', group: 'core', label: '⌦', role: 'action', width: 1.2, singlePress: '', tapAction: 'Forward delete', longPressAction: 'delete all' },
  { id: 'shift', title: 'Shift Key', group: 'core', label: '⇧', role: 'shift', width: 1.4, singlePress: '', longPressAction: 'None' },
  { id: 'space', title: 'Spacebar', group: 'core', label: 'Space', role: 'space', width: 4, singlePress: ' ', longPressAction: 'IME picker' },
  { id: 'tab', title: 'Tab Key', group: 'core', label: '⇥ Tab', role: 'action', width: 1.2, singlePress: '', tapAction: 'Tab', longPressAction: 'None' },
  { id: 'symbol-123', title: '?123 Switch', group: 'core', label: '?123', role: 'symbol', width: 1.3, singlePress: '', longPressAction: 'Open layout picker' },
  { id: 'numpad-123', title: '123 Numpad Switch', group: 'core', label: '123', role: 'numpad', width: 1.3, singlePress: '', longPressAction: 'Open numpad' },
  { id: 'lang-globe', title: 'Lang / Back', group: 'core', label: '🌐', role: 'lang', width: 1.2, singlePress: '', longPressAction: 'IME picker' },
  { id: 'next-lang', title: 'Next Language', group: 'core', label: 'Lang', role: 'action', width: 1.2, singlePress: '', tapAction: 'SWITCH_NEXT_LANG', longPressAction: 'Open layout switcher' },
  { id: 'hide-kb', title: 'Hide Keyboard', group: 'core', label: '⌄', role: 'action', width: 1.1, singlePress: '', tapAction: 'Hide keyboard', longPressAction: 'None' },

  // Text Editing & Cursor Keys
  { id: 'undo', title: 'Undo', group: 'editing', label: '↶ Undo', role: 'action', width: 1.15, singlePress: '', tapAction: 'Undo', longPressAction: 'None' },
  { id: 'redo', title: 'Redo', group: 'editing', label: '↷ Redo', role: 'action', width: 1.15, singlePress: '', tapAction: 'Redo', longPressAction: 'None' },
  { id: 'cut', title: 'Cut', group: 'editing', label: '✂ Cut', role: 'action', width: 1.1, singlePress: '', tapAction: 'Cut', longPressAction: 'None' },
  { id: 'copy', title: 'Copy', group: 'editing', label: 'Copy', role: 'action', width: 1.1, singlePress: '', tapAction: 'Copy', longPressAction: 'Copy all' },
  { id: 'copy-all', title: 'Copy All', group: 'editing', label: 'Copy All', role: 'action', width: 1.25, singlePress: '', tapAction: 'Copy all', longPressAction: 'None' },
  { id: 'paste', title: 'Paste', group: 'editing', label: 'Paste', role: 'action', width: 1.1, singlePress: '', tapAction: 'Paste', longPressAction: 'Open Clipboard' },
  { id: 'select-all', title: 'Select All', group: 'editing', label: 'Sel All', role: 'action', width: 1.2, singlePress: '', tapAction: 'Select all', longPressAction: 'None' },
  { id: 'toggle-sel', title: 'Toggle Selection', group: 'editing', label: 'Sel', role: 'action', width: 1.15, singlePress: '', tapAction: 'Toggle selection', longPressAction: 'Select all' },
  { id: 'delete-all', title: 'Delete All', group: 'editing', label: 'Clear', role: 'action', width: 1.2, singlePress: '', tapAction: 'delete all', longPressAction: 'None' },
  { id: 'left', title: 'Cursor Left', group: 'editing', label: '◀', role: 'action', width: 1, singlePress: '', tapAction: 'Left', longPressAction: 'Move HOME' },
  { id: 'right', title: 'Cursor Right', group: 'editing', label: '▶', role: 'action', width: 1, singlePress: '', tapAction: 'Right', longPressAction: 'Move END' },
  { id: 'up', title: 'Cursor Up', group: 'editing', label: '▲', role: 'action', width: 1, singlePress: '', tapAction: 'Up', longPressAction: 'None' },
  { id: 'down', title: 'Cursor Down', group: 'editing', label: '▼', role: 'action', width: 1, singlePress: '', tapAction: 'Down', longPressAction: 'None' },
  { id: 'home', title: 'Move HOME', group: 'editing', label: '⇤ Home', role: 'action', width: 1.15, singlePress: '', tapAction: 'Move HOME', longPressAction: 'None' },
  { id: 'end', title: 'Move END', group: 'editing', label: 'End ⇥', role: 'action', width: 1.15, singlePress: '', tapAction: 'Move END', longPressAction: 'None' },

  // Panels, Modes & Tools
  { id: 'emoji', title: 'Open Emoji', group: 'tools', label: '😊', role: 'action', width: 1.15, singlePress: '', tapAction: 'Open emoji', longPressAction: 'None' },
  { id: 'voice', title: 'Voice Input', group: 'tools', label: '🎙', role: 'action', width: 1.15, singlePress: '', tapAction: 'Voice input', longPressAction: 'None' },
  { id: 'clipboard', title: 'Clipboard', group: 'tools', label: '📋', role: 'action', width: 1.15, singlePress: '', tapAction: 'Open Clipboard', longPressAction: 'Paste' },
  { id: 'edit-pad', title: 'Text Editing Pad', group: 'tools', label: 'Edit', role: 'action', width: 1.2, singlePress: '', tapAction: 'Open text editing', longPressAction: 'None' },
  { id: 'calc-pad', title: 'Calculator Mode', group: 'tools', label: 'Calc', role: 'action', width: 1.2, singlePress: '', tapAction: 'Open calculator', longPressAction: 'None' },
  { id: 'phone-pad', title: 'Theme Switcher', group: 'tools', label: '🎨 Themes', role: 'action', width: 1.3, singlePress: '', tapAction: 'Open phone', longPressAction: 'None' },
  { id: 'layout-picker', title: 'Layout Picker', group: 'tools', label: '⊞', role: 'action', width: 1.15, singlePress: '', tapAction: 'Open layout picker', longPressAction: 'None' },
  { id: 'layout-switch', title: 'Layout Switcher', group: 'tools', label: '⇄', role: 'action', width: 1.15, singlePress: '', tapAction: 'Open layout switcher', longPressAction: 'None' },
  { id: 'shortcuts', title: 'Text Shortcuts', group: 'tools', label: '⚡', role: 'action', width: 1.15, singlePress: '', tapAction: 'Open text shortcuts', longPressAction: 'None' },
  { id: 'floating', title: 'Toggle Floating', group: 'tools', label: 'Float', role: 'action', width: 1.2, singlePress: '', tapAction: 'TOGGLE_FLOATING', longPressAction: 'None' },
  { id: 'one-handed', title: 'One-Handed Mode', group: 'tools', label: '1-Hand', role: 'action', width: 1.2, singlePress: '', tapAction: 'TOGGLE_ONE_HANDED', longPressAction: 'None' },
  { id: 'resize', title: 'Resize Keyboard', group: 'tools', label: 'Resize', role: 'action', width: 1.2, singlePress: '', tapAction: 'TOGGLE_RESIZE', longPressAction: 'None' },
  { id: 'ime-picker', title: 'IME Picker', group: 'tools', label: '⌨', role: 'action', width: 1.15, singlePress: '', tapAction: 'IME picker', longPressAction: 'None' },
  { id: 'settings', title: 'Open Settings', group: 'tools', label: '⚙', role: 'action', width: 1.15, singlePress: '', tapAction: 'OPEN_SETTINGS', longPressAction: 'None' },
];

export const LayoutsTab: React.FC<LayoutsTabProps> = ({
  state,
  activePreviewLayoutId,
  onSelectPreviewLayout,
  onSelectKeyForSizing,
  onUpdateState,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<LayoutCategory | 'all'>('all');
  const [editingLayoutId, setEditingLayoutId] = useState<string>(
    activePreviewLayoutId || state.layouts[0]?.id
  );
  const [selectedRowId, setSelectedRowId] = useState<string | null>(null);
  const [selectedKeyId, setSelectedKeyId] = useState<string | null>(null);
  const [newLayoutName, setNewLayoutName] = useState('');
  const [newLayoutCategory, setNewLayoutCategory] = useState<LayoutCategory>('custom');
  const [newLayoutLanguage, setNewLayoutLanguage] = useState<'bn' | 'en'>('bn');
  const [funcGroupFilter, setFuncGroupFilter] = useState<FunctionalPresetGroup | 'all'>('all');
  const [showFuncPalette, setShowFuncPalette] = useState(false);
  const [saveBanner, setSaveBanner] = useState<string | null>(null);
  const [dragState, setDragState] = useState<{
    key: KeyboardKey;
    sourceRowId: string;
    sourceIndex: number;
    x: number;
    y: number;
    width: number;
  } | null>(null);
  const [dropTarget, setDropTarget] = useState<{ rowId: string; index: number } | null>(null);
  const importInputRef = useRef<HTMLInputElement | null>(null);
  const funcPaletteRef = useRef<HTMLDivElement | null>(null);
  const overviewMatrixRef = useRef<HTMLDivElement | null>(null);
  const suppressNextClickRef = useRef<boolean>(false);

  const editingLayout =
    state.layouts.find((l) => l.id === editingLayoutId) || state.layouts[0];

  const filteredLayouts =
    selectedCategory === 'all'
      ? state.layouts
      : state.layouts.filter((l) => l.category === selectedCategory);

  const selectedRow: KeyboardRow | undefined =
    editingLayout.rows.find((r) => r.id === selectedRowId) || editingLayout.rows[0];

  const selectedKey: KeyboardKey | undefined = (() => {
    for (const r of editingLayout.rows) {
      const found = r.keys.find((k) => k.id === selectedKeyId);
      if (found) return found;
    }
    return selectedRow?.keys[0];
  })();

  const flashBanner = (msg: string) => {
    setSaveBanner(msg);
    window.setTimeout(() => setSaveBanner((c) => (c === msg ? null : c)), 2200);
  };

  const updateEditingLayout = (updater: (lay: KeyboardLayout) => KeyboardLayout) => {
    onUpdateState((prev) => ({
      ...prev,
      layouts: prev.layouts.map((l) => (l.id === editingLayout.id ? updater(l) : l)),
    }));
  };

  const handleCreateLayout = () => {
    const cleanName = newLayoutName.trim() || `Custom ${newLayoutCategory} ${state.layouts.length + 1}`;
    const newId = `layout-custom-${Date.now()}`;
    const langTag: 'bn' | 'en' | 'universal' =
      newLayoutCategory === 'custom' ? newLayoutLanguage : 'universal';
    const isEnglish = langTag === 'en';
    const created: KeyboardLayout = {
      id: newId,
      name: cleanName,
      category: newLayoutCategory,
      languageTag: langTag,
      rows: [
        {
          id: `row-${Date.now()}-1`,
          heightPx: state.size.rowHeightPx,
          verticalGap: state.size.verticalGapPx,
          horizontalGap: state.size.horizontalGapPx,
          keys: [
            {
              id: `key-${Date.now()}-1`,
              label: isEnglish ? 'a' : 'অ',
              role: 'char',
              singlePress: isEnglish ? 'a' : 'অ',
              doublePress: isEnglish ? 'á' : 'আ',
              triplePress: '',
              shiftOutput: isEnglish ? 'A' : 'আ',
              longPressAction: 'None',
              width: 1,
              marginLeft: 0,
              marginRight: 0,
            },
            {
              id: `key-${Date.now()}-2`,
              label: isEnglish ? 's' : 'ক',
              role: 'char',
              singlePress: isEnglish ? 's' : 'ক',
              doublePress: isEnglish ? '$' : 'খ',
              triplePress: '',
              shiftOutput: isEnglish ? 'S' : 'খ',
              longPressAction: 'None',
              width: 1,
              marginLeft: 0,
              marginRight: 0,
            },
            {
              id: `key-${Date.now()}-3`,
              label: '⌫',
              role: 'backspace',
              singlePress: '',
              doublePress: '',
              triplePress: '',
              shiftOutput: '',
              longPressAction: 'delete all',
              width: 1.2,
              marginLeft: 0,
              marginRight: 0,
            },
          ],
        },
      ],
    };

    onUpdateState((prev) => ({
      ...prev,
      layouts: [...prev.layouts, created],
    }));
    setEditingLayoutId(newId);
    onSelectPreviewLayout(newId);
    setNewLayoutName('');
    flashBanner(`Created layout "${cleanName}"`);
  };

  const handleSetAsDefaultForCategory = (layout: KeyboardLayout) => {
    const slotKey = layout.category === 'custom' ? 'main' : layout.category;
    onUpdateState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        defaultLayouts: {
          ...prev.settings.defaultLayouts,
          [slotKey]: layout.id,
        },
      },
    }));
    onSelectPreviewLayout(layout.id);
    flashBanner(`Set "${layout.name}" as default ${slotKey} layout`);
  };

  const isDefaultForItsCategory = (layout: KeyboardLayout): boolean => {
    const slotKey = layout.category === 'custom' ? 'main' : layout.category;
    return state.settings.defaultLayouts[slotKey] === layout.id;
  };

  const handleAddRow = () => {
    const newRowId = `row-${Date.now()}`;
    const newKeyId = `key-${Date.now()}`;
    updateEditingLayout((lay) => ({
      ...lay,
      rows: [
        ...lay.rows,
        {
          id: newRowId,
          heightPx: state.size.rowHeightPx,
          verticalGap: state.size.verticalGapPx,
          horizontalGap: state.size.horizontalGapPx,
          keys: [
            {
              id: newKeyId,
              label: 'New',
              role: 'char',
              singlePress: 'a',
              doublePress: '',
              triplePress: '',
              shiftOutput: 'A',
              longPressAction: 'None',
              width: 1,
              marginLeft: 0,
              marginRight: 0,
            },
          ],
        },
      ],
    }));
    setSelectedRowId(newRowId);
    setSelectedKeyId(newKeyId);
  };

  const handleDeleteRow = (rowId: string) => {
    if (editingLayout.rows.length <= 1) return;
    updateEditingLayout((lay) => ({
      ...lay,
      rows: lay.rows.filter((r) => r.id !== rowId),
    }));
  };

  const handleAddKeyToRow = (rowId: string) => {
    const newKeyId = `key-${Date.now()}`;
    updateEditingLayout((lay) => ({
      ...lay,
      rows: lay.rows.map((r) =>
        r.id === rowId
          ? {
              ...r,
              keys: [
                ...r.keys,
                {
                  id: newKeyId,
                  label: 'ক',
                  role: 'char',
                  singlePress: 'ক',
                  doublePress: 'খ',
                  triplePress: '',
                  shiftOutput: 'খ',
                  longPressAction: 'None',
                  width: 1,
                  marginLeft: 0,
                  marginRight: 0,
                },
              ],
            }
          : r
      ),
    }));
    setSelectedRowId(rowId);
    setSelectedKeyId(newKeyId);
  };

  const handleAddFunctionalKey = (preset: FunctionalKeyPreset, targetRowId?: string) => {
    const rowId = targetRowId || selectedRow?.id || editingLayout.rows[0]?.id;
    if (!rowId) return;
    const newKeyId = `key-fn-${preset.id}-${Date.now()}`;
    const newKey: KeyboardKey = {
      id: newKeyId,
      label: preset.label,
      role: preset.role,
      singlePress: preset.singlePress,
      doublePress: '',
      triplePress: '',
      shiftOutput: '',
      tapAction: preset.tapAction,
      longPressAction: preset.longPressAction,
      width: preset.width,
      marginLeft: 0,
      marginRight: 0,
    };

    updateEditingLayout((lay) => ({
      ...lay,
      rows: lay.rows.map((r) =>
        r.id === rowId ? { ...r, keys: [...r.keys, newKey] } : r
      ),
    }));
    setSelectedRowId(rowId);
    setSelectedKeyId(newKeyId);
    flashBanner(`Added "${preset.title}" to row`);
  };

  const handleMoveKey = (rowId: string, keyId: string, direction: -1 | 1) => {
    updateEditingLayout((lay) => ({
      ...lay,
      rows: lay.rows.map((r) => {
        if (r.id !== rowId) return r;
        const idx = r.keys.findIndex((k) => k.id === keyId);
        const targetIdx = idx + direction;
        if (idx < 0 || targetIdx < 0 || targetIdx >= r.keys.length) return r;
        const copy = [...r.keys];
        const [moved] = copy.splice(idx, 1);
        copy.splice(targetIdx, 0, moved);
        return { ...r, keys: copy };
      }),
    }));
  };

  const handleDropMoveKey = (
    sourceRowId: string,
    keyId: string,
    targetRowId: string,
    targetIndex: number
  ) => {
    let movedSuccessfully = false;
    updateEditingLayout((lay) => {
      const srcRow = lay.rows.find((r) => r.id === sourceRowId);
      if (!srcRow) return lay;
      const srcIdx = srcRow.keys.findIndex((k) => k.id === keyId);
      if (srcIdx < 0) return lay;
      const movingKey = srcRow.keys[srcIdx];

      if (sourceRowId === targetRowId) {
        const clamped = Math.max(0, Math.min(srcRow.keys.length, targetIndex));
        const adjusted = srcIdx < clamped ? clamped - 1 : clamped;
        if (adjusted === srcIdx) return lay;
        const nextKeys = [...srcRow.keys];
        nextKeys.splice(srcIdx, 1);
        nextKeys.splice(adjusted, 0, movingKey);
        movedSuccessfully = true;
        return {
          ...lay,
          rows: lay.rows.map((r) => (r.id === sourceRowId ? { ...r, keys: nextKeys } : r)),
        };
      }

      movedSuccessfully = true;
      return {
        ...lay,
        rows: lay.rows.map((r) => {
          if (r.id === sourceRowId) {
            return { ...r, keys: r.keys.filter((k) => k.id !== keyId) };
          }
          if (r.id === targetRowId) {
            const nextKeys = [...r.keys];
            const clamped = Math.max(0, Math.min(nextKeys.length, targetIndex));
            nextKeys.splice(clamped, 0, movingKey);
            return { ...r, keys: nextKeys };
          }
          return r;
        }),
      };
    });

    if (movedSuccessfully) {
      setSelectedRowId(targetRowId);
      setSelectedKeyId(keyId);
      onSelectKeyForSizing?.(keyId);
      flashBanner('Moved key to new position');
    }
  };

  const startKeyDragAttempt = (
    e: React.PointerEvent<HTMLButtonElement>,
    rowId: string,
    keyObj: KeyboardKey,
    keyIdx: number
  ) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const startX = e.clientX;
    const startY = e.clientY;
    const btnRect = e.currentTarget.getBoundingClientRect();
    let dragging = false;
    let latestDrop: { rowId: string; index: number } | null = null;
    let touchHoldReady = e.pointerType !== 'touch';
    const holdTimer =
      e.pointerType === 'touch'
        ? window.setTimeout(() => {
            touchHoldReady = true;
          }, 135)
        : null;

    const computeDropTarget = (cx: number, cy: number): { rowId: string; index: number } | null => {
      const matrixEl = overviewMatrixRef.current;
      if (!matrixEl) return null;
      const rowEls = Array.from(matrixEl.querySelectorAll<HTMLElement>('[data-layout-row-id]'));
      if (rowEls.length === 0) return null;

      let chosenRowEl = rowEls[0];
      let bestDist = Infinity;
      for (const el of rowEls) {
        const r = el.getBoundingClientRect();
        if (cy >= r.top && cy <= r.bottom) {
          chosenRowEl = el;
          bestDist = 0;
          break;
        }
        const d = Math.min(Math.abs(cy - r.top), Math.abs(cy - r.bottom));
        if (d < bestDist) {
          bestDist = d;
          chosenRowEl = el;
        }
      }

      const rowIdAttr = chosenRowEl.getAttribute('data-layout-row-id');
      if (!rowIdAttr) return null;

      const keyEls = Array.from(chosenRowEl.querySelectorAll<HTMLElement>('[data-layout-key-idx]'));
      if (keyEls.length === 0) {
        return { rowId: rowIdAttr, index: 0 };
      }

      for (let i = 0; i < keyEls.length; i++) {
        const kr = keyEls[i].getBoundingClientRect();
        const midX = kr.left + kr.width / 2;
        if (cx < midX) {
          return { rowId: rowIdAttr, index: i };
        }
      }
      return { rowId: rowIdAttr, index: keyEls.length };
    };

    const cleanup = () => {
      if (holdTimer) window.clearTimeout(holdTimer);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      const dist = Math.hypot(dx, dy);

      if (!dragging) {
        if (!touchHoldReady && Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
          cleanup();
          return;
        }
        if (dist >= 6 && (touchHoldReady || Math.abs(dx) >= 8)) {
          dragging = true;
          suppressNextClickRef.current = true;
          latestDrop = computeDropTarget(ev.clientX, ev.clientY);
          setDropTarget(latestDrop);
          setDragState({
            key: keyObj,
            sourceRowId: rowId,
            sourceIndex: keyIdx,
            x: ev.clientX,
            y: ev.clientY,
            width: Math.max(40, Math.min(96, btnRect.width)),
          });
        } else {
          return;
        }
      }

      if (dragging) {
        ev.preventDefault();
        latestDrop = computeDropTarget(ev.clientX, ev.clientY);
        setDropTarget(latestDrop);
        setDragState((prev) => (prev ? { ...prev, x: ev.clientX, y: ev.clientY } : null));
      }
    };

    const onUp = () => {
      cleanup();
      if (dragging && latestDrop) {
        handleDropMoveKey(rowId, keyObj.id, latestDrop.rowId, latestDrop.index);
        window.setTimeout(() => {
          suppressNextClickRef.current = false;
        }, 60);
      }
      setDragState(null);
      setDropTarget(null);
    };

    window.addEventListener('pointermove', onMove, { passive: false });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const handleDuplicateKey = (rowId: string, key: KeyboardKey) => {
    const dupId = `key-dup-${Date.now()}`;
    updateEditingLayout((lay) => ({
      ...lay,
      rows: lay.rows.map((r) => {
        if (r.id !== rowId) return r;
        const idx = r.keys.findIndex((k) => k.id === key.id);
        const copy = [...r.keys];
        copy.splice(idx + 1, 0, { ...key, id: dupId });
        return { ...r, keys: copy };
      }),
    }));
    setSelectedRowId(rowId);
    setSelectedKeyId(dupId);
  };

  const handleDeleteKey = (rowId: string, keyId: string) => {
    updateEditingLayout((lay) => ({
      ...lay,
      rows: lay.rows.map((r) =>
        r.id === rowId
          ? { ...r, keys: r.keys.length > 1 ? r.keys.filter((k) => k.id !== keyId) : r.keys }
          : r
      ),
    }));
  };

  const updateKeyField = <K extends keyof KeyboardKey>(field: K, value: KeyboardKey[K]) => {
    if (!selectedKey) return;
    updateEditingLayout((lay) => ({
      ...lay,
      rows: lay.rows.map((r) => ({
        ...r,
        keys: r.keys.map((k) => (k.id === selectedKey.id ? { ...k, [field]: value } : k)),
      })),
    }));
  };

  const updateKeyBehaviorField = (field: keyof KeyBehaviorConfig, value: string) => {
    if (!selectedKey) return;
    updateEditingLayout((lay) => ({
      ...lay,
      rows: lay.rows.map((r) => ({
        ...r,
        keys: r.keys.map((k) =>
          k.id === selectedKey.id
            ? {
                ...k,
                behavior: {
                  ...(k.behavior ?? {}),
                  [field]: value,
                },
              }
            : k
        ),
      })),
    }));
  };

  const updateKeyBehaviorValue = <K extends keyof KeyBehaviorConfig>(
    field: K,
    value: KeyBehaviorConfig[K]
  ) => {
    if (!selectedKey) return;
    updateEditingLayout((lay) => ({
      ...lay,
      rows: lay.rows.map((r) => ({
        ...r,
        keys: r.keys.map((k) =>
          k.id === selectedKey.id
            ? {
                ...k,
                behavior: {
                  ...(k.behavior ?? {}),
                  [field]: value,
                },
              }
            : k
        ),
      })),
    }));
  };

  const updateRowField = <K extends keyof KeyboardRow>(rowId: string, field: K, value: KeyboardRow[K]) => {
    updateEditingLayout((lay) => ({
      ...lay,
      rows: lay.rows.map((r) => (r.id === rowId ? { ...r, [field]: value } : r)),
    }));
  };

  const handleExportLayout = () => {
    downloadJsonFile(editingLayout, editingLayout.name || 'talgol_layout');
    flashBanner(`Exported ${editingLayout.name}.json`);
  };

  const handleImportLayout = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as KeyboardLayout;
      if (!parsed.rows || !Array.isArray(parsed.rows)) {
        flashBanner('Invalid layout JSON file');
        return;
      }
      const imported: KeyboardLayout = {
        ...parsed,
        id: `layout-import-${Date.now()}`,
        name: parsed.name || file.name.replace(/\.json$/i, ''),
        category: parsed.category || 'custom',
        isBuiltIn: false,
      };
      onUpdateState((prev) => ({
        ...prev,
        layouts: [...prev.layouts, imported],
      }));
      setEditingLayoutId(imported.id);
      onSelectPreviewLayout(imported.id);
      flashBanner(`Imported "${imported.name}"`);
    } catch {
      flashBanner('Could not parse layout JSON');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Create Custom Layout & JSON Backup/Import Bar */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Custom &amp; Built-in Layouts</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Create custom layouts, edit Numpad / Symbol / Phone / Calculator / Edit layouts, and export JSON backups
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleExportLayout}
              className="px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5" />
              Backup ({editingLayout.name}.json)
            </button>
            <button
              type="button"
              onClick={() => importInputRef.current?.click()}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Upload className="w-3.5 h-3.5" />
              Import JSON
            </button>
            <input
              ref={importInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleImportLayout}
              className="hidden"
            />
          </div>
        </div>

        {/* Create New Layout Form */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 pt-2 border-t border-slate-100">
          <input
            type="text"
            value={newLayoutName}
            onChange={(e) => setNewLayoutName(e.target.value)}
            placeholder="New layout name (e.g. TalGol Pro Bangla)"
            className={`${
              newLayoutCategory === 'custom' ? 'sm:col-span-4' : 'sm:col-span-6'
            } rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-900 focus:outline-none focus:border-teal-600`}
          />
          <select
            value={newLayoutCategory}
            onChange={(e) => setNewLayoutCategory(e.target.value as LayoutCategory)}
            className="sm:col-span-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-teal-600"
          >
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
          {newLayoutCategory === 'custom' && (
            <select
              value={newLayoutLanguage}
              onChange={(e) => setNewLayoutLanguage(e.target.value as 'bn' | 'en')}
              aria-label="Layout Language"
              className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-teal-600"
            >
              <option value="bn">বাংলা</option>
              <option value="en">English</option>
            </select>
          )}
          <button
            type="button"
            onClick={handleCreateLayout}
            className="sm:col-span-3 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Create Layout
          </button>
        </div>

        {saveBanner && (
          <div className="text-xs font-medium text-teal-800 bg-teal-50 border border-teal-200 rounded-xl px-3.5 py-2 flex items-center gap-2">
            <Check className="w-4 h-4" />
            {saveBanner}
          </div>
        )}
      </div>

      {/* Category Filter + Saved Layouts Selector */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
              selectedCategory === 'all' ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({state.layouts.length})
          </button>
          {CATEGORIES.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelectedCategory(c.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                selectedCategory === c.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {filteredLayouts.map((lay) => {
            const isEditing = lay.id === editingLayout.id;
            const isDefault = isDefaultForItsCategory(lay);
            return (
              <div
                key={lay.id}
                onClick={() => {
                  setEditingLayoutId(lay.id);
                  onSelectPreviewLayout(lay.id);
                  setSelectedRowId(lay.rows[0]?.id ?? null);
                  setSelectedKeyId(lay.rows[0]?.keys[0]?.id ?? null);
                }}
                className={`cursor-pointer rounded-xl border p-3.5 transition-all flex flex-col justify-between gap-2 ${
                  isEditing
                    ? 'border-teal-600 bg-teal-50/50'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-slate-900 truncate">{lay.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {lay.category}
                      {' · '}
                      {lay.languageTag === 'bn'
                        ? 'বাংলা'
                        : lay.languageTag === 'en'
                        ? 'English'
                        : 'Universal'}
                      {' · '}
                      {lay.rows.length} rows
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSetAsDefaultForCategory(lay);
                    }}
                    title="Set as Default for this category"
                    className={`p-1.5 rounded-lg transition-colors ${
                      isDefault
                        ? 'bg-amber-100 text-amber-700'
                        : 'text-slate-400 hover:text-amber-600 hover:bg-slate-100'
                    }`}
                  >
                    <Star className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span className={isDefault ? 'text-amber-700 font-semibold' : 'text-slate-400'}>
                    {isDefault ? 'Default Active' : 'Click to edit'}
                  </span>
                  {!lay.isBuiltIn && state.layouts.length > 1 && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateState((prev) => ({
                          ...prev,
                          layouts: prev.layouts.filter((x) => x.id !== lay.id),
                        }));
                      }}
                      className="text-rose-600 hover:underline"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Layout Identity & Visual Row/Key Matrix Editor */}
      <div className="bg-white border border-slate-200 rounded-2xl px-2.5 py-4 sm:p-5 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <label className="sm:col-span-4">
            <span className="text-xs font-medium text-slate-700 block mb-1">Layout Name</span>
            <input
              type="text"
              value={editingLayout.name}
              onChange={(e) =>
                updateEditingLayout((lay) => ({ ...lay, name: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-900 focus:outline-none focus:border-teal-600"
            />
          </label>
          <label className="sm:col-span-2">
            <span className="text-xs font-medium text-slate-700 block mb-1">Category</span>
            <select
              value={editingLayout.category}
              onChange={(e) =>
                updateEditingLayout((lay) => ({ ...lay, category: e.target.value as LayoutCategory }))
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-teal-600"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <label className="sm:col-span-2">
            <span className="text-xs font-medium text-slate-700 block mb-1">Language</span>
            <select
              value={editingLayout.languageTag ?? 'bn'}
              onChange={(e) =>
                updateEditingLayout((lay) => ({
                  ...lay,
                  languageTag: e.target.value as 'bn' | 'en' | 'universal',
                }))
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-teal-600"
            >
              <option value="bn">বাংলা</option>
              <option value="en">English</option>
              <option value="universal">Universal</option>
            </select>
          </label>
          <div className="sm:col-span-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSetAsDefaultForCategory(editingLayout)}
              className="flex-1 px-3 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-800 flex items-center justify-center gap-1.5"
            >
              <Save className="w-3.5 h-3.5 text-teal-600" />
              Save &amp; Set Default
            </button>
            <button
              type="button"
              onClick={handleAddRow}
              className="px-3 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Row
            </button>
          </div>
        </div>

        {/* Interactive Row & Key Picker Grid (Drag & Drop Any Key Anywhere + Single-Line Per Row) */}
        <div
          ref={overviewMatrixRef}
          className="bg-slate-900 rounded-2xl p-2 sm:p-3 space-y-2 select-none"
        >
          <div className="flex items-center justify-between px-1 text-[11px] text-slate-400">
            <span className="flex items-center gap-1.5">
              <GripHorizontal className="w-3.5 h-3.5 text-teal-400 shrink-0" />
              <span>যেকোনো Key ড্র্যাগ (মোবাইলে হালকা চেপে টানুন) করে যেকোনো Row-এর যেকোনো স্থানে বসান</span>
            </span>
          </div>

          {editingLayout.rows.map((row, rowIdx) => {
            const isRowSelected = selectedRow?.id === row.id;
            const manyKeys = row.keys.length > 12;
            const isTargetRow = dropTarget?.rowId === row.id;
            return (
              <div
                key={row.id}
                data-layout-row-id={row.id}
                className={`rounded-xl p-1 sm:p-1.5 transition-colors ${
                  isTargetRow
                    ? 'bg-teal-950/50 ring-2 ring-teal-400/70'
                    : isRowSelected
                    ? 'bg-slate-800/90 ring-1 ring-teal-500/50'
                    : 'bg-slate-800/40'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[10px] sm:text-[11px] text-slate-400 px-1 mb-1.5 overflow-x-auto no-scrollbar">
                  <button
                    type="button"
                    onClick={() => setSelectedRowId(row.id)}
                    className="font-mono-tabular hover:text-white whitespace-nowrap shrink-0"
                  >
                    Row {rowIdx + 1} · H:{row.heightPx ?? state.size.rowHeightPx}px · V-Gap:{row.verticalGap ?? state.size.verticalGapPx}px · H-Gap:{row.horizontalGap ?? state.size.horizontalGapPx}px
                  </button>
                  <div className="flex items-center gap-2 shrink-0 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleAddKeyToRow(row.id)}
                      className="text-teal-400 hover:text-teal-300 font-semibold flex items-center gap-0.5 whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3 h-3 shrink-0" /> Char Key
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedRowId(row.id);
                        setShowFuncPalette(true);
                        window.setTimeout(() => {
                          funcPaletteRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                        }, 40);
                      }}
                      className="text-amber-300 hover:text-amber-200 font-semibold flex items-center gap-0.5 whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3 h-3 shrink-0" /> Functional
                    </button>
                    {editingLayout.rows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteRow(row.id)}
                        className="text-rose-400 hover:text-rose-300 shrink-0"
                        title="Delete Row"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>

                <div
                  className={`flex flex-nowrap items-center w-full gap-0.5 sm:gap-1 ${
                    manyKeys ? 'overflow-x-auto no-scrollbar' : ''
                  }`}
                >
                  {row.keys.length === 0 ? (
                    <div className="w-full h-9 rounded-lg border border-dashed border-slate-600 flex items-center justify-center text-[11px] text-slate-400">
                      এখানে Key ড্র্যাগ করে ছাড়ুন
                    </div>
                  ) : (
                    row.keys.map((key, keyIdx) => {
                      const active = selectedKey?.id === key.id;
                      const isFunctional = key.role && key.role !== 'char';
                      const isBeingDragged = dragState?.key.id === key.id;
                      const showInsertBefore =
                        isTargetRow && dropTarget?.index === keyIdx;
                      const showInsertAfterLast =
                        isTargetRow &&
                        keyIdx === row.keys.length - 1 &&
                        (dropTarget?.index ?? -1) >= row.keys.length;

                      return (
                        <React.Fragment key={key.id}>
                          {showInsertBefore && (
                            <span className="w-1 h-9 rounded-full bg-cyan-400 shadow-[0_0_8px_#22D3EE] shrink-0" />
                          )}
                          <button
                            type="button"
                            data-layout-key-idx={keyIdx}
                            onPointerDown={(e) => startKeyDragAttempt(e, row.id, key, keyIdx)}
                            onClick={() => {
                              if (suppressNextClickRef.current) return;
                              setSelectedRowId(row.id);
                              setSelectedKeyId(key.id);
                              onSelectKeyForSizing?.(key.id);
                            }}
                            style={{
                              flex: manyKeys
                                ? `${key.width ?? 1} 0 26px`
                                : `${key.width ?? 1} 1 0%`,
                            }}
                            className={`h-9 sm:h-10 min-w-0 px-0.5 sm:px-1.5 rounded-lg text-[11px] sm:text-xs font-semibold transition-all truncate flex items-center justify-center cursor-grab active:cursor-grabbing ${
                              isBeingDragged
                                ? 'opacity-35 scale-95 ring-1 ring-cyan-400'
                                : active
                                ? 'bg-teal-600 text-white ring-2 ring-teal-300'
                                : isFunctional
                                ? 'bg-slate-600 text-amber-200 hover:bg-slate-500'
                                : 'bg-slate-700 text-slate-100 hover:bg-slate-600'
                            }`}
                          >
                            <span className="truncate">
                              {key.label || key.singlePress || 'Key'}
                            </span>
                          </button>
                          {showInsertAfterLast && (
                            <span className="w-1 h-9 rounded-full bg-cyan-400 shadow-[0_0_8px_#22D3EE] shrink-0" />
                          )}
                        </React.Fragment>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Floating Drag Preview Ghost Pill */}
        {dragState && (
          <div
            className="fixed z-50 pointer-events-none h-9 px-3 rounded-lg bg-teal-500 text-white text-xs font-bold shadow-2xl ring-2 ring-white/80 flex items-center justify-center -translate-x-1/2 -translate-y-1/2"
            style={{
              left: `${dragState.x}px`,
              top: `${dragState.y}px`,
              minWidth: `${dragState.width}px`,
            }}
          >
            {dragState.key.label || dragState.key.singlePress || 'Key'}
          </div>
        )}

        {/* Real-Time Selected Key Width Slider & Numeric Input */}
        {selectedKey && (
          <div className="bg-gradient-to-r from-teal-50/80 via-slate-50 to-indigo-50/70 border border-teal-200/80 rounded-2xl p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <span className="text-xs font-bold text-slate-900">Key Width</span>
                <span className="px-2 py-0.5 rounded-lg bg-slate-900 text-white text-[11px] font-semibold truncate max-w-[140px]">
                  {selectedKey.label || selectedKey.singlePress || 'Key'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {[0.8, 1, 1.5, 2, 4].map((presetW) => {
                  const curW = Number((selectedKey.width ?? 1).toFixed(2));
                  return (
                    <button
                      key={presetW}
                      type="button"
                      onClick={() => updateKeyField('width', presetW)}
                      className={`px-2 py-1 rounded-lg text-[11px] font-mono-tabular font-semibold transition-colors ${
                        Math.abs(curW - presetW) < 0.03
                          ? 'bg-teal-600 text-white'
                          : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {presetW}×
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0.4}
                max={6}
                step={0.05}
                value={selectedKey.width ?? 1}
                onChange={(e) => {
                  onSelectKeyForSizing?.(selectedKey.id);
                  updateKeyField('width', Number(e.target.value));
                }}
                aria-label="Key Width Slider"
                className="flex-1 accent-teal-600 cursor-pointer"
              />
              <div className="flex items-center gap-1 shrink-0">
                <input
                  type="number"
                  min={0.4}
                  max={6}
                  step={0.05}
                  value={selectedKey.width ?? 1}
                  onChange={(e) => {
                    const parsed = parseFloat(e.target.value);
                    if (!Number.isNaN(parsed)) {
                      onSelectKeyForSizing?.(selectedKey.id);
                      updateKeyField('width', Math.max(0.4, Math.min(6, parsed)));
                    }
                  }}
                  aria-label="Key Width Input"
                  className="w-20 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-mono-tabular font-bold text-slate-900 text-center focus:outline-none focus:border-teal-600"
                />
                <span className="text-[11px] font-mono-tabular text-slate-500">×</span>
              </div>
            </div>
          </div>
        )}

        {/* Add Functional, Editing & Navigation Key Palette (Collapsible Hide / Show) */}
        <div ref={funcPaletteRef} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-xs font-bold text-slate-900">
                Add Functional &amp; Editing Keys
              </h3>
              <p className="text-[11px] text-slate-500">
                Target Row:{' '}
                <strong className="text-slate-800">
                  Row {Math.max(1, editingLayout.rows.findIndex((r) => r.id === selectedRow?.id) + 1)}
                </strong>{' '}
                — Enter, Delete, Shift, Space, Copy/Paste, Cursor, Emoji ইত্যাদি
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowFuncPalette((v) => !v)}
              className="px-3 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-100 text-xs font-semibold text-slate-800 flex items-center gap-1.5 transition-colors shrink-0"
            >
              {showFuncPalette ? (
                <>
                  <ChevronUp className="w-3.5 h-3.5" />
                  Hide
                </>
              ) : (
                <>
                  <ChevronDown className="w-3.5 h-3.5" />
                  Show Functional Keys ({FUNCTIONAL_KEY_PRESETS.length})
                </>
              )}
            </button>
          </div>

          {showFuncPalette && (
            <div className="space-y-3 pt-2 border-t border-slate-200/80">
              <div className="flex items-center gap-1 flex-wrap">
                {(
                  [
                    { id: 'all', label: 'All Keys' },
                    { id: 'core', label: 'Core (Enter, Delete, Shift, Space)' },
                    { id: 'editing', label: 'Editing & Cursor' },
                    { id: 'tools', label: 'Panels & Modes' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFuncGroupFilter(tab.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-colors ${
                      funcGroupFilter === tab.id
                        ? 'bg-slate-900 text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5">
                {FUNCTIONAL_KEY_PRESETS.filter(
                  (p) => funcGroupFilter === 'all' || p.group === funcGroupFilter
                ).map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleAddFunctionalKey(preset)}
                    className="px-2.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:border-teal-600 hover:bg-teal-50/50 text-xs font-medium text-slate-800 flex items-center gap-1.5 transition-colors"
                    title={`Add ${preset.title} (${preset.role})`}
                  >
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-900 font-semibold text-[11px]">
                      {preset.label}
                    </span>
                    <span className="text-[11px] text-slate-600">{preset.title}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Selected Row Geometry Controls */}
        {selectedRow && (
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
            <div className="text-xs font-bold text-slate-800">
              Selected Row Dimensions (Per-Row Control)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label>
                <span className="text-xs text-slate-600 block mb-1">Row Height (px)</span>
                <input
                  type="number"
                  min={28}
                  max={100}
                  value={selectedRow.heightPx ?? state.size.rowHeightPx}
                  onChange={(e) =>
                    updateRowField(selectedRow.id, 'heightPx', Number(e.target.value))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-mono-tabular"
                />
              </label>
              <label>
                <span className="text-xs text-slate-600 block mb-1">Vertical / Ventricle Gap (px)</span>
                <input
                  type="number"
                  min={0}
                  max={28}
                  value={selectedRow.verticalGap ?? state.size.verticalGapPx}
                  onChange={(e) =>
                    updateRowField(selectedRow.id, 'verticalGap', Number(e.target.value))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-mono-tabular"
                />
              </label>
              <label>
                <span className="text-xs text-slate-600 block mb-1">Horizontal Gap (px)</span>
                <input
                  type="number"
                  min={0}
                  max={24}
                  value={selectedRow.horizontalGap ?? state.size.horizontalGapPx}
                  onChange={(e) =>
                    updateRowField(selectedRow.id, 'horizontalGap', Number(e.target.value))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-mono-tabular"
                />
              </label>
            </div>
          </div>
        )}

        {/* Selected Key Complete Editor */}
        {selectedKey && selectedRow && (
          <div className="border border-slate-200 rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Edit Key: &ldquo;{selectedKey.label}&rdquo;
                </h3>
                <p className="text-xs text-slate-500">
                  Configure single, double, triple press, Shift output, tap/long-press functional actions, position, and size
                </p>
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => handleMoveKey(selectedRow.id, selectedKey.id, -1)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1"
                  title="Move Key Left"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  Left
                </button>
                <button
                  type="button"
                  onClick={() => handleMoveKey(selectedRow.id, selectedKey.id, 1)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1"
                  title="Move Key Right"
                >
                  Right
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDuplicateKey(selectedRow.id, selectedKey)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50 text-xs font-semibold flex items-center gap-1"
                  title="Duplicate Key"
                >
                  <CopyPlus className="w-3.5 h-3.5" />
                  Duplicate
                </button>
                {selectedRow.keys.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleDeleteKey(selectedRow.id, selectedKey.id)}
                    className="px-3 py-1.5 rounded-lg border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete Key
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label>
                <span className="text-xs font-medium text-slate-700 block mb-1">Key Label</span>
                <input
                  type="text"
                  value={selectedKey.label}
                  onChange={(e) => updateKeyField('label', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </label>
              <label>
                <span className="text-xs font-medium text-slate-700 block mb-1">Key Role</span>
                <select
                  value={selectedKey.role ?? 'char'}
                  onChange={(e) => updateKeyField('role', e.target.value as KeyRole)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                  <option value="char">Character</option>
                  <option value="shift">Shift</option>
                  <option value="backspace">Backspace / Delete</option>
                  <option value="space">Spacebar</option>
                  <option value="enter">Enter</option>
                  <option value="symbol">Symbol Switch (?123)</option>
                  <option value="numpad">Numpad Toggle (123)</option>
                  <option value="lang">Language / Back</option>
                  <option value="action">Tool / Functional Action Key</option>
                </select>
              </label>
              <label>
                <span className="text-xs font-medium text-slate-700 block mb-1">Shift Press Output</span>
                <input
                  type="text"
                  value={selectedKey.shiftOutput}
                  onChange={(e) => updateKeyField('shiftOutput', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </label>

              <label>
                <span className="text-xs font-medium text-slate-700 block mb-1">Single Press Output</span>
                <input
                  type="text"
                  value={selectedKey.singlePress}
                  onChange={(e) => updateKeyField('singlePress', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </label>
              <label>
                <span className="text-xs font-medium text-slate-700 block mb-1">Double Press Output</span>
                <input
                  type="text"
                  value={selectedKey.doublePress}
                  onChange={(e) => updateKeyField('doublePress', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </label>
              <label>
                <span className="text-xs font-medium text-slate-700 block mb-1">Triple Press Output</span>
                <input
                  type="text"
                  value={selectedKey.triplePress}
                  onChange={(e) => updateKeyField('triplePress', e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </label>
            </div>

            {/* Single Tap Functional Action + Long Press Action */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <label>
                <span className="text-xs font-medium text-slate-700 block mb-1">
                  Single Tap Functional Action
                </span>
                <select
                  value={selectedKey.tapAction ?? 'None'}
                  onChange={(e) => updateKeyField('tapAction', e.target.value as LongPressAction)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                  {LONG_PRESS_ACTIONS.map((action) => (
                    <option key={action} value={action}>
                      {action}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="text-xs font-medium text-slate-700 block mb-1">Long Press Action</span>
                <select
                  value={selectedKey.longPressAction}
                  onChange={(e) => updateKeyField('longPressAction', e.target.value as LongPressAction)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                >
                  {LONG_PRESS_ACTIONS.map((action) => (
                    <option key={action} value={action}>
                      {action}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                <span className="text-xs font-medium text-slate-700 block mb-1">
                  Long Press Output (when Action is None)
                </span>
                <input
                  type="text"
                  value={selectedKey.longPressOutput ?? ''}
                  onChange={(e) => updateKeyField('longPressOutput', e.target.value)}
                  placeholder="Optional text/digit on long press"
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                />
              </label>
            </div>

            {/* Per-Key Width, Height, Left/Right Margin */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
              <label>
                <span className="text-xs text-slate-600 block mb-1">Key Width (Flex)</span>
                <input
                  type="number"
                  step={0.1}
                  min={0.4}
                  max={6}
                  value={selectedKey.width ?? 1}
                  onChange={(e) => updateKeyField('width', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono-tabular"
                />
              </label>
              <label>
                <span className="text-xs text-slate-600 block mb-1">Key Height (px)</span>
                <input
                  type="number"
                  min={24}
                  max={110}
                  value={selectedKey.heightPx ?? selectedRow.heightPx ?? state.size.rowHeightPx}
                  onChange={(e) => updateKeyField('heightPx', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono-tabular"
                />
              </label>
              <label>
                <span className="text-xs text-slate-600 block mb-1">Left Margin / Gap (px)</span>
                <input
                  type="number"
                  min={0}
                  max={32}
                  value={selectedKey.marginLeft ?? 0}
                  onChange={(e) => updateKeyField('marginLeft', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono-tabular"
                />
              </label>
              <label>
                <span className="text-xs text-slate-600 block mb-1">Right Margin / Gap (px)</span>
                <input
                  type="number"
                  min={0}
                  max={32}
                  value={selectedKey.marginRight ?? 0}
                  onChange={(e) => updateKeyField('marginRight', Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-mono-tabular"
                />
              </label>
            </div>

            {/* Contextual Key Behavior Options */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <div>
                <h4 className="text-xs font-bold text-slate-900">
                  Key Behavior (প্রেক্ষাপট অনুযায়ী আউটপুট)
                </h4>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  খালি রাখলে সাধারণ Single Press আউটপুট কাজ করবে; লিখলে আগের অক্ষর/অবস্থান অনুযায়ী স্বয়ংক্রিয়ভাবে আউটপুট বদলাবে
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label>
                  <span className="text-xs font-medium text-slate-700 block mb-1">
                    1. Punctuation এর পরে (After Punctuation)
                  </span>
                  <input
                    type="text"
                    value={selectedKey.behavior?.afterPunctuation ?? ''}
                    onChange={(e) => updateKeyBehaviorField('afterPunctuation', e.target.value)}
                    placeholder="যেমন: । , ! ? এর পর কী হবে"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  />
                </label>
                <label>
                  <span className="text-xs font-medium text-slate-700 block mb-1">
                    2. Sentence এর শুরুতে (At Sentence Start)
                  </span>
                  <input
                    type="text"
                    value={selectedKey.behavior?.atSentenceStart ?? ''}
                    onChange={(e) => updateKeyBehaviorField('atSentenceStart', e.target.value)}
                    placeholder="যেমন: অ বা Capital A"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  />
                </label>
                <label>
                  <span className="text-xs font-medium text-slate-700 block mb-1">
                    3. স্বরবর্ণ / কার চিহ্নের / Vowel এর পরে
                  </span>
                  <input
                    type="text"
                    value={selectedKey.behavior?.afterVowelOrKar ?? ''}
                    onChange={(e) => updateKeyBehaviorField('afterVowelOrKar', e.target.value)}
                    placeholder="যেমন: অ, আ, া বা a, e, i, o, u এর পর"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  />
                </label>
                <label>
                  <span className="text-xs font-medium text-slate-700 block mb-1">
                    4. ব্যঞ্জনবর্ণ / Consonant এর পরে
                  </span>
                  <input
                    type="text"
                    value={selectedKey.behavior?.afterConsonant ?? ''}
                    onChange={(e) => updateKeyBehaviorField('afterConsonant', e.target.value)}
                    placeholder="যেমন: ক-হ বা consonant এর পর (যেমন া)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  />
                </label>
                <label>
                  <span className="text-xs font-medium text-slate-700 block mb-1">
                    5. Space চাপার পরে (After Space)
                  </span>
                  <input
                    type="text"
                    value={selectedKey.behavior?.afterSpace ?? ''}
                    onChange={(e) => updateKeyBehaviorField('afterSpace', e.target.value)}
                    placeholder="Space এর পর এই key চাপলে যা লিখবে (যেমন আ)"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  />
                </label>
                <label>
                  <span className="text-xs font-medium text-slate-700 block mb-1">
                    6. Space key চাপলে আউটপুট (On Space Pressed)
                  </span>
                  <input
                    type="text"
                    value={selectedKey.behavior?.onSpaceAfter ?? ''}
                    onChange={(e) => updateKeyBehaviorField('onSpaceAfter', e.target.value)}
                    placeholder="এই অক্ষরের পর Space চাপলে যা হবে (যেমন । )"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
                  />
                </label>

                {/* 7. নির্দিষ্ট বর্ণের পরে এই key press করলে output কী হবে */}
                <div className="sm:col-span-2 rounded-xl border border-teal-200/80 bg-teal-50/35 p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">
                        7. নির্দিষ্ট বর্ণের পরে এই key press করলে output কী হবে
                      </span>
                      <span className="text-[11px] text-slate-500">
                        কার্সারের ঠিক আগে নির্ধারিত বর্ণ থাকলে এই key-তে চাপলে নির্ধারিত আউটপুট লিখবে (একাধিক বর্ণ হলে কমা দিয়ে লিখুন)
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const existing = selectedKey.behavior?.afterCharRules ?? [];
                        updateKeyBehaviorValue('afterCharRules', [
                          ...existing,
                          { chars: '', output: '' },
                        ]);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      নিয়ম যোগ করুন
                    </button>
                  </div>

                  {(selectedKey.behavior?.afterCharRules ?? []).length === 0 ? (
                    <div className="text-[11px] text-slate-500 bg-white/80 rounded-lg border border-dashed border-slate-200 px-3 py-2">
                      কোনো নিয়ম যোগ করা হয়নি। যেমন: আগের বর্ণ &ldquo;ক,গ&rdquo; হলে আউটপুট &ldquo;া&rdquo; বা &ldquo;্য&rdquo; সেট করুন।
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(selectedKey.behavior?.afterCharRules ?? []).map((rule, rIdx) => (
                        <div
                          key={rIdx}
                          className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-center bg-white rounded-lg border border-slate-200 p-2"
                        >
                          <input
                            type="text"
                            value={rule.chars}
                            onChange={(e) => {
                              const next = [...(selectedKey.behavior?.afterCharRules ?? [])];
                              next[rIdx] = { ...next[rIdx], chars: e.target.value };
                              updateKeyBehaviorValue('afterCharRules', next);
                            }}
                            placeholder="নির্দিষ্ট পূর্বের বর্ণ (যেমন: ক,গ বা অ)"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            value={rule.output}
                            onChange={(e) => {
                              const next = [...(selectedKey.behavior?.afterCharRules ?? [])];
                              next[rIdx] = { ...next[rIdx], output: e.target.value };
                              updateKeyBehaviorValue('afterCharRules', next);
                            }}
                            placeholder="আউটপুট কী হবে (যেমন: ক্ষ বা া)"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = (selectedKey.behavior?.afterCharRules ?? []).filter(
                                (_, idx) => idx !== rIdx
                              );
                              updateKeyBehaviorValue('afterCharRules', next);
                            }}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 justify-self-end"
                            title="নিয়ম মুছুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* 8. এই key press করার পর নির্দিষ্ট বর্ণ টাইপ করলে সেক্ষেত্রে output কী হবে */}
                <div className="sm:col-span-2 rounded-xl border border-indigo-200/80 bg-indigo-50/35 p-3 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-slate-800 block">
                        8. এই key press করার পর নির্দিষ্ট বর্ণ টাইপ করলে সেক্ষেত্রে output কী হবে
                      </span>
                      <span className="text-[11px] text-slate-500">
                        প্রথমে এই key চাপার ঠিক পরের ধাপে নির্ধারিত বর্ণটি টাইপ করলে দুটো মিলে সরাসরি নতুন আউটপুটে রূপান্তরিত হবে
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const existing = selectedKey.behavior?.beforeNextCharRules ?? [];
                        updateKeyBehaviorValue('beforeNextCharRules', [
                          ...existing,
                          { nextChars: '', output: '' },
                        ]);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      নিয়ম যোগ করুন
                    </button>
                  </div>

                  {(selectedKey.behavior?.beforeNextCharRules ?? []).length === 0 ? (
                    <div className="text-[11px] text-slate-500 bg-white/80 rounded-lg border border-dashed border-slate-200 px-3 py-2">
                      কোনো নিয়ম যোগ করা হয়নি। যেমন: এই key (&ldquo;ক&rdquo;) চাপার পর &ldquo;ষ&rdquo; বা &ldquo;s&rdquo; টাইপ করলে আউটপুট &ldquo;ক্ষ&rdquo; হবে।
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {(selectedKey.behavior?.beforeNextCharRules ?? []).map((rule, rIdx) => (
                        <div
                          key={rIdx}
                          className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2 items-center bg-white rounded-lg border border-slate-200 p-2"
                        >
                          <input
                            type="text"
                            value={rule.nextChars}
                            onChange={(e) => {
                              const next = [...(selectedKey.behavior?.beforeNextCharRules ?? [])];
                              next[rIdx] = { ...next[rIdx], nextChars: e.target.value };
                              updateKeyBehaviorValue('beforeNextCharRules', next);
                            }}
                            placeholder="পরবর্তী টাইপ করা বর্ণ (যেমন: ষ,স)"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
                          />
                          <input
                            type="text"
                            value={rule.output}
                            onChange={(e) => {
                              const next = [...(selectedKey.behavior?.beforeNextCharRules ?? [])];
                              next[rIdx] = { ...next[rIdx], output: e.target.value };
                              updateKeyBehaviorValue('beforeNextCharRules', next);
                            }}
                            placeholder="সম্মিলিত আউটপুট (যেমন: ক্ষ)"
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const next = (
                                selectedKey.behavior?.beforeNextCharRules ?? []
                              ).filter((_, idx) => idx !== rIdx);
                              updateKeyBehaviorValue('beforeNextCharRules', next);
                            }}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 justify-self-end"
                            title="নিয়ম মুছুন"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
