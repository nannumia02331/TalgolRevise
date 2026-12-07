import { TalGolState } from '../types/keyboard';

export interface TalGolNativeBridge {
  openInputMethodSettings?: () => void;
  showInputMethodPicker?: () => void;
  isTalGolEnabled?: () => boolean;
  isTalGolSelected?: () => boolean;
  syncConfig?: (jsonConfig: string) => void;
  getPackageVersion?: () => string;
  startVoiceRecognition?: (lang: string) => void;
  stopVoiceRecognition?: () => void;
}

export interface TalGolIMEConnectionBridge {
  commitText?: (text: string) => void;
  deleteSurrounding?: (beforeLength: number, afterLength: number) => void;
  replaceText?: (beforeCount: number, newText: string) => void;
  performEditAction?: (action: string) => void;
  hideKeyboard?: () => void;
  switchNextIme?: () => void;
  getSavedConfig?: () => string;
  syncConfig?: (jsonConfig: string) => void;
  startVoiceRecognition?: (lang: string) => void;
  stopVoiceRecognition?: () => void;
  deleteVoiceChunks?: (chunksJson: string) => number;
}

declare global {
  interface Window {
    TalGolNativeIME?: TalGolNativeBridge;
    TalGolIMEConnection?: TalGolIMEConnectionBridge;
    __talgolVoicePartial?: (text: string) => void;
    __talgolVoiceResult?: (text: string) => void;
    __talgolVoiceError?: (message: string) => void;
    __talgolVoiceEnd?: () => void;
    __talgolVoiceRms?: (rmsdB: number) => void;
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
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(state);
    window.TalGolNativeIME?.syncConfig?.(serialized);
    window.TalGolIMEConnection?.syncConfig?.(serialized);
  } catch {
    // Ignore bridge serialization errors
  }
}

export function startNativeAndroidVoice(lang: string): boolean {
  if (typeof window === 'undefined') return false;
  if (window.TalGolIMEConnection?.startVoiceRecognition) {
    window.TalGolIMEConnection.startVoiceRecognition(lang);
    return true;
  }
  if (window.TalGolNativeIME?.startVoiceRecognition) {
    window.TalGolNativeIME.startVoiceRecognition(lang);
    return true;
  }
  return false;
}

export function stopNativeAndroidVoice(): void {
  if (typeof window === 'undefined') return;
  try {
    window.TalGolIMEConnection?.stopVoiceRecognition?.();
    window.TalGolNativeIME?.stopVoiceRecognition?.();
  } catch {
    // ignore
  }
}
