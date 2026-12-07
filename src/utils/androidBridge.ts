import { TalGolState } from '../types/keyboard';

export interface TalGolNativeBridge {
  openInputMethodSettings?: () => void;
  showInputMethodPicker?: () => void;
  isTalGolEnabled?: () => boolean;
  isTalGolSelected?: () => boolean;
  syncConfig?: (jsonConfig: string) => void;
  getPackageVersion?: () => string;
}

export interface TalGolIMEConnectionBridge {
  commitText?: (text: string) => void;
  deleteSurrounding?: (beforeLength: number, afterLength: number) => void;
  replaceText?: (beforeCount: number, newText: string) => void;
  performEditAction?: (action: string) => void;
  hideKeyboard?: () => void;
  switchNextIme?: () => void;
  getSavedConfig?: () => string;
}

declare global {
  interface Window {
    TalGolNativeIME?: TalGolNativeBridge;
    TalGolIMEConnection?: TalGolIMEConnectionBridge;
  }
}

export function isRunningInsideAndroidApk(): boolean {
  return typeof window !== 'undefined' && Boolean(window.TalGolNativeIME || window.TalGolIMEConnection);
}

export function getNativeImeConnection(): TalGolIMEConnectionBridge | null {
  if (typeof window !== 'undefined' && window.TalGolIMEConnection) {
    return window.TalGolIMEConnection;
  }
  return null;
}

export function openNativeInputSettings(): boolean {
  if (typeof window !== 'undefined' && window.TalGolNativeIME?.openInputMethodSettings) {
    window.TalGolNativeIME.openInputMethodSettings();
    return true;
  }
  return false;
}

export function openNativeImePicker(): boolean {
  if (typeof window !== 'undefined' && window.TalGolNativeIME?.showInputMethodPicker) {
    window.TalGolNativeIME.showInputMethodPicker();
    return true;
  }
  return false;
}

export function checkNativeImeStatus(): { enabled: boolean; selected: boolean } | null {
  if (typeof window === 'undefined' || !window.TalGolNativeIME) return null;
  try {
    return {
      enabled: Boolean(window.TalGolNativeIME.isTalGolEnabled?.()),
      selected: Boolean(window.TalGolNativeIME.isTalGolSelected?.()),
    };
  } catch {
    return null;
  }
}

export function syncConfigToNativeAndroid(state: TalGolState): void {
  if (typeof window === 'undefined' || !window.TalGolNativeIME?.syncConfig) return;
  try {
    window.TalGolNativeIME.syncConfig(JSON.stringify(state));
  } catch {
    // Ignore bridge serialization errors
  }
}
