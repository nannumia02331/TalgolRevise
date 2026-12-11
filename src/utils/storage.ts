import {
  DEFAULT_PANDORA_ANIMATED_CONFIG,
  DEFAULT_SUGGESTION_TOOL_ORDER,
  INITIAL_TALGOL_STATE,
  READY_THEMES,
} from '../data/defaultData';
import { SuggestionToolId, TalGolState } from '../types/keyboard';

const DB_NAME = 'talgol_keyboard_db';
const STORE_NAME = 'state_store';
const STATE_KEY = 'talgol_app_state_v1';
const LS_FALLBACK_KEY = 'talgol_app_state_ls_v1';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function loadTalGolState(): Promise<TalGolState> {
  try {
    const db = await openDB();
    const loaded = await new Promise<TalGolState | null>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve((req.result as TalGolState) ?? null);
      req.onerror = () => resolve(null);
    });
    if (loaded) {
      return mergeWithDefaults(loaded);
    }
  } catch {
    // Fallback to localStorage below
  }

  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (raw) {
      return mergeWithDefaults(JSON.parse(raw) as Partial<TalGolState>);
    }
  } catch {
    // Ignore parse error
  }
  return INITIAL_TALGOL_STATE;
}

export async function saveTalGolState(state: TalGolState): Promise<void> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(state, STATE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    try {
      localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(state));
    } catch {
      // Quota exceeded on localStorage fallback
    }
  }
}

export async function resetTalGolState(): Promise<TalGolState> {
  try {
    const db = await openDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).delete(STATE_KEY);
      tx.oncomplete = () => resolve();
    });
  } catch {
    // Ignore
  }
  try {
    localStorage.removeItem(LS_FALLBACK_KEY);
  } catch {
    // Ignore
  }
  return INITIAL_TALGOL_STATE;
}

function normalizeSuggestionOrder(saved?: SuggestionToolId[]): SuggestionToolId[] {
  if (!Array.isArray(saved) || saved.length === 0) {
    return DEFAULT_SUGGESTION_TOOL_ORDER;
  }
  const validSet = new Set<SuggestionToolId>(DEFAULT_SUGGESTION_TOOL_ORDER);
  const seen = new Set<SuggestionToolId>();
  const ordered: SuggestionToolId[] = [];
  for (const id of saved) {
    if (validSet.has(id) && !seen.has(id)) {
      seen.add(id);
      ordered.push(id);
    }
  }
  for (const id of DEFAULT_SUGGESTION_TOOL_ORDER) {
    if (!seen.has(id)) {
      ordered.push(id);
    }
  }
  return ordered;
}

export function mergeWithDefaults(partial: Partial<TalGolState>): TalGolState {
  const existingThemes = partial.themes?.length ? partial.themes : INITIAL_TALGOL_STATE.themes;
  const existingThemeIds = new Set(existingThemes.map((t) => t.id));
  const missingReadyThemes = READY_THEMES.filter((rt) => !existingThemeIds.has(rt.id));

  return {
    ...INITIAL_TALGOL_STATE,
    ...partial,
    settings: {
      ...INITIAL_TALGOL_STATE.settings,
      ...(partial.settings ?? {}),
      spacebarCursorSwipe:
        partial.settings?.spacebarCursorSwipe ?? INITIAL_TALGOL_STATE.settings.spacebarCursorSwipe,
      keyboardGesturesEnabled:
        partial.settings?.keyboardGesturesEnabled ??
        INITIAL_TALGOL_STATE.settings.keyboardGesturesEnabled,
      keyboardGestures:
        partial.settings?.keyboardGestures ?? INITIAL_TALGOL_STATE.settings.keyboardGestures,
      suggestionToolOrder: normalizeSuggestionOrder(partial.settings?.suggestionToolOrder),
      emojiFontPreset:
        partial.settings?.emojiFontPreset ?? INITIAL_TALGOL_STATE.settings.emojiFontPreset,
      customEmojiFontId:
        partial.settings?.customEmojiFontId ?? INITIAL_TALGOL_STATE.settings.customEmojiFontId,
      numberRowHeightPx:
        partial.settings?.numberRowHeightPx ?? INITIAL_TALGOL_STATE.settings.numberRowHeightPx,
      numberRowKeys:
        partial.settings?.numberRowKeys ?? INITIAL_TALGOL_STATE.settings.numberRowKeys,
      textEditingRowHeightPx:
        partial.settings?.textEditingRowHeightPx ??
        INITIAL_TALGOL_STATE.settings.textEditingRowHeightPx,
      textEditingRowKeys:
        partial.settings?.textEditingRowKeys ?? INITIAL_TALGOL_STATE.settings.textEditingRowKeys,
      guessMissingLetters:
        partial.settings?.guessMissingLetters ?? INITIAL_TALGOL_STATE.settings.guessMissingLetters,
      keyboardShowTransition:
        partial.settings?.keyboardShowTransition ??
        INITIAL_TALGOL_STATE.settings.keyboardShowTransition,
      layoutChangeTransition:
        partial.settings?.layoutChangeTransition ??
        INITIAL_TALGOL_STATE.settings.layoutChangeTransition,
      transitionDurationMs:
        partial.settings?.transitionDurationMs ??
        INITIAL_TALGOL_STATE.settings.transitionDurationMs,
      transitionSound:
        partial.settings?.transitionSound ?? INITIAL_TALGOL_STATE.settings.transitionSound,
      defaultLayouts: {
        ...INITIAL_TALGOL_STATE.settings.defaultLayouts,
        ...(partial.settings?.defaultLayouts ?? {}),
      },
    },
    ruleSettings: {
      ...INITIAL_TALGOL_STATE.ruleSettings,
      ...(partial.ruleSettings ?? {}),
    },
    size: {
      ...INITIAL_TALGOL_STATE.size,
      ...(partial.size ?? {}),
      paddingTopPx: partial.size?.paddingTopPx ?? INITIAL_TALGOL_STATE.size.paddingTopPx,
      borderKeyGapLeftPx:
        partial.size?.borderKeyGapLeftPx ?? INITIAL_TALGOL_STATE.size.borderKeyGapLeftPx,
      borderKeyGapRightPx:
        partial.size?.borderKeyGapRightPx ?? INITIAL_TALGOL_STATE.size.borderKeyGapRightPx,
      borderKeyGapTopPx:
        partial.size?.borderKeyGapTopPx ?? INITIAL_TALGOL_STATE.size.borderKeyGapTopPx,
      borderKeyGapBottomPx:
        partial.size?.borderKeyGapBottomPx ?? INITIAL_TALGOL_STATE.size.borderKeyGapBottomPx,
      topRowSuggestionGapPx:
        partial.size?.topRowSuggestionGapPx ?? INITIAL_TALGOL_STATE.size.topRowSuggestionGapPx,
    },
    effect: {
      ...INITIAL_TALGOL_STATE.effect,
      ...(partial.effect ?? {}),
      pressEffectEnabled:
        partial.effect?.pressEffectEnabled ?? INITIAL_TALGOL_STATE.effect.pressEffectEnabled,
      keyboardTopShape:
        partial.effect?.keyboardTopShape ?? INITIAL_TALGOL_STATE.effect.keyboardTopShape,
      topShapeGapPx:
        partial.effect?.topShapeGapPx ?? INITIAL_TALGOL_STATE.effect.topShapeGapPx,
      topShapeSideInsetPx:
        partial.effect?.topShapeSideInsetPx ?? INITIAL_TALGOL_STATE.effect.topShapeSideInsetPx,
      topShapeRadiusPx:
        partial.effect?.topShapeRadiusPx ?? INITIAL_TALGOL_STATE.effect.topShapeRadiusPx,
      topShapeGlassTint:
        partial.effect?.topShapeGlassTint ?? INITIAL_TALGOL_STATE.effect.topShapeGlassTint,
      topShapeAccentRim:
        partial.effect?.topShapeAccentRim ?? INITIAL_TALGOL_STATE.effect.topShapeAccentRim,
      topShapeMatrixRadiusPx:
        partial.effect?.topShapeMatrixRadiusPx ??
        INITIAL_TALGOL_STATE.effect.topShapeMatrixRadiusPx,
      popupShapeStyle:
        partial.effect?.popupShapeStyle ?? INITIAL_TALGOL_STATE.effect.popupShapeStyle,
      popupAnimation:
        partial.effect?.popupAnimation ?? INITIAL_TALGOL_STATE.effect.popupAnimation,
      toolbarOutline: {
        ...INITIAL_TALGOL_STATE.effect.toolbarOutline!,
        ...(partial.effect?.toolbarOutline ?? {}),
      },
      suggestionBarConfig: {
        ...INITIAL_TALGOL_STATE.effect.suggestionBarConfig!,
        ...(partial.effect?.suggestionBarConfig ?? {}),
        buddySlots:
          partial.effect?.suggestionBarConfig?.buddySlots ??
          INITIAL_TALGOL_STATE.effect.suggestionBarConfig!.buddySlots,
        buddyUnlockedIds:
          partial.effect?.suggestionBarConfig?.buddyUnlockedIds ??
          INITIAL_TALGOL_STATE.effect.suggestionBarConfig!.buddyUnlockedIds,
      },
      pandoraAnimated: {
        ...DEFAULT_PANDORA_ANIMATED_CONFIG,
        ...(partial.effect?.pandoraAnimated ?? {}),
      },
    },
    sound: {
      ...INITIAL_TALGOL_STATE.sound,
      ...(partial.sound ?? {}),
    },
    layouts: partial.layouts?.length ? partial.layouts : INITIAL_TALGOL_STATE.layouts,
    rules: partial.rules ?? INITIAL_TALGOL_STATE.rules,
    themes: [...missingReadyThemes, ...existingThemes],
    customSounds: partial.customSounds ?? INITIAL_TALGOL_STATE.customSounds,
    customFonts: partial.customFonts ?? INITIAL_TALGOL_STATE.customFonts,
    textShortcuts: partial.textShortcuts ?? INITIAL_TALGOL_STATE.textShortcuts,
  };
}

export function downloadJsonFile(data: unknown, filename: string): void {
  const safeName = filename.trim().replace(/[\\/:*?"<>|]+/g, '_') || 'talgol_export';
  const finalName = safeName.toLowerCase().endsWith('.json') ? safeName : `${safeName}.json`;
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = finalName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
