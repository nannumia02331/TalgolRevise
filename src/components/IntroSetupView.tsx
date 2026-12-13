import React, { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import {
  checkNativeImeStatus,
  openNativeImePicker,
  openNativeInputSettings,
} from '../utils/androidBridge';

interface IntroSetupViewProps {
  imeEnabled: boolean;
  imeSelected: boolean;
  onEnableIme: () => void;
  onSelectIme: () => void;
  onContinue: () => void;
}

export const IntroSetupView: React.FC<IntroSetupViewProps> = ({
  imeEnabled,
  imeSelected,
  onEnableIme,
  onSelectIme,
  onContinue,
}) => {
  const [showAndroidSettingsSheet, setShowAndroidSettingsSheet] = useState(false);
  const [showInputPickerSheet, setShowInputPickerSheet] = useState(false);
  const [unlockHint, setUnlockHint] = useState<string | null>(null);

  useEffect(() => {
    const syncNativeStatus = () => {
      const status = checkNativeImeStatus();
      if (status) {
        if (status.enabled && !imeEnabled) onEnableIme();
        if (status.selected && !imeSelected) onSelectIme();
      }
    };
    window.addEventListener('focus', syncNativeStatus);
    document.addEventListener('visibilitychange', syncNativeStatus);
    return () => {
      window.removeEventListener('focus', syncNativeStatus);
      document.removeEventListener('visibilitychange', syncNativeStatus);
    };
  }, [imeEnabled, imeSelected, onEnableIme, onSelectIme]);

  useEffect(() => {
    if (!unlockHint) return;
    const t = window.setTimeout(() => setUnlockHint(null), 2600);
    return () => window.clearTimeout(t);
  }, [unlockHint]);

  const handleStep1Click = () => {
    if (openNativeInputSettings()) {
      return;
    }
    setShowAndroidSettingsSheet(true);
  };

  const handleStep2Click = () => {
    if (!imeEnabled) {
      setUnlockHint('প্রথমে ধাপ ১ থেকে TalGol Keyboard Enable করুন।');
      return;
    }
    if (openNativeImePicker()) {
      window.setTimeout(() => {
        const status = checkNativeImeStatus();
        if (status?.selected) onSelectIme();
      }, 600);
      return;
    }
    setShowInputPickerSheet(true);
  };

  const bothReady = imeEnabled && imeSelected;

  const handleOpenHomeClick = () => {
    if (!bothReady) {
      setUnlockHint('Step 1 ও Step 2 সম্পন্ন করুন অথবা "Skip to Studio" চাপুন।');
      return;
    }
    onContinue();
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center p-0 sm:p-4 relative overflow-hidden"
      style={{
        background:
          'linear-gradient(160deg, #0284C7 0%, #3B82F6 35%, #7C3AED 70%, #EC4899 100%)',
      }}
    >
      {/* Visual Setup Canvas locked cleanly to the user-provided opening image */}
      <div className="relative w-full max-w-[440px] min-h-screen sm:min-h-0 sm:rounded-3xl overflow-hidden shadow-2xl border-0 sm:border sm:border-white/25 flex items-center justify-center bg-[#0284C7]">
        <div className="relative w-full">
          <img
            src="/assets/images/opening_setup_bg.png"
            alt="TalGol Keyboard IME Setup & Keyboard Select"
            className="w-full h-auto block select-none"
            draggable={false}
          />

          {/* Step 1 Tap Hotspot: Enable TalGol in Android Settings */}
          <button
            type="button"
            onClick={handleStep1Click}
            aria-label="1. Enable TalGol in Android Settings"
            className={`absolute left-[3.5%] right-[3.5%] top-[41.8%] h-[17.2%] rounded-[22px] transition-all active:scale-[0.985] focus:outline-none ${
              imeEnabled
                ? 'ring-3 ring-emerald-400 bg-emerald-400/10'
                : 'hover:bg-white/10 focus-visible:ring-2 focus-visible:ring-white'
            }`}
          >
            <span className="sr-only">1. Enable TalGol in Android Settings</span>
            {imeEnabled ? (
              <span className="absolute top-2.5 right-3.5 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-2xl bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-600 text-white text-xs font-black shadow-[0_4px_0_#065F46,0_8px_16px_rgba(5,150,105,0.45)] border border-emerald-300/80 animate-talgol-3d-cta select-none tracking-wide">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>Enabled</span>
              </span>
            ) : (
              <span className="absolute top-2.5 right-3.5 inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-gradient-to-b from-blue-400 to-blue-600 text-white text-[11px] font-extrabold shadow-[0_3px_0_#1E3A8A,0_6px_12px_rgba(37,99,235,0.35)] border border-blue-300/70 animate-talgol-3d-cta select-none">
                <span>Enable</span>
                <span>👉</span>
              </span>
            )}
          </button>

          {/* Step 2 Tap Hotspot: Select TalGol as Active Keyboard */}
          <button
            type="button"
            onClick={handleStep2Click}
            aria-label="2. Select TalGol as Active Keyboard"
            className={`absolute left-[3.5%] right-[3.5%] top-[59.8%] h-[18.2%] rounded-[22px] transition-all active:scale-[0.985] focus:outline-none ${
              imeSelected
                ? 'ring-3 ring-emerald-400 bg-emerald-400/10'
                : imeEnabled
                ? 'ring-2 ring-cyan-300/70 hover:bg-white/10'
                : 'hover:bg-slate-900/10'
            }`}
          >
            <span className="sr-only">2. Select TalGol as Active Keyboard</span>
            {imeSelected ? (
              <span className="absolute top-2.5 right-3.5 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-2xl bg-gradient-to-b from-emerald-400 via-emerald-500 to-emerald-600 text-white text-xs font-black shadow-[0_4px_0_#065F46,0_8px_16px_rgba(5,150,105,0.45)] border border-emerald-300/80 animate-talgol-3d-cta select-none tracking-wide">
                <Check className="w-3.5 h-3.5 stroke-[3]" />
                <span>Active</span>
              </span>
            ) : imeEnabled ? (
              <span className="absolute top-2.5 right-3.5 inline-flex items-center gap-1 px-3 py-1 rounded-xl bg-gradient-to-b from-cyan-400 to-blue-600 text-white text-[11px] font-extrabold shadow-[0_3px_0_#0E7490,0_6px_12px_rgba(6,182,212,0.35)] border border-cyan-200/80 animate-talgol-3d-cta select-none">
                <span>Select</span>
                <span>👉</span>
              </span>
            ) : null}
          </button>

          {/* Skip to Studio Tap Hotspot */}
          <button
            type="button"
            onClick={onContinue}
            aria-label="Skip to Studio"
            className="absolute left-[11%] w-[41.5%] top-[79.4%] h-[4.5%] rounded-full hover:bg-white/15 active:scale-95 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <span className="sr-only">Skip to Studio</span>
          </button>

          {/* Open TalGol Home Tap Hotspot */}
          <button
            type="button"
            onClick={handleOpenHomeClick}
            aria-label="Open TalGol Home"
            className={`absolute left-[5.5%] right-[5.5%] top-[85.4%] h-[8.4%] rounded-full transition-all active:scale-[0.98] focus:outline-none ${
              bothReady
                ? 'ring-3 ring-emerald-300 shadow-[0_0_24px_rgba(16,185,129,0.55)] hover:bg-white/10'
                : 'hover:bg-white/10'
            }`}
          >
            <span className="sr-only">Open TalGol Home</span>
          </button>

          {unlockHint && (
            <div className="pointer-events-none absolute bottom-[14%] left-4 right-4 z-20 flex justify-center">
              <div className="rounded-xl bg-slate-950/90 text-white text-xs font-medium px-3.5 py-2 shadow-xl border border-white/15 text-center">
                {unlockHint}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Simulated Android Settings Sheet for Step 1 */}
      {showAndroidSettingsSheet && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl border border-slate-200 p-6 shadow-xl">
            <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />
            <h3 className="text-lg font-bold text-slate-900">
              Android Manage On-Screen Keyboards
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Settings · System · Languages &amp; Input · On-screen keyboard
            </p>

            <div className="mt-5 divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
              <div className="p-4 flex items-center justify-between bg-slate-50">
                <div>
                  <div className="text-sm font-semibold text-slate-900">TalGol Keyboard</div>
                  <div className="text-xs text-slate-500">Bengali &amp; English Custom IME</div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onEnableIme();
                    setShowAndroidSettingsSheet(false);
                  }}
                  className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center ${
                    imeEnabled ? 'bg-teal-600 justify-end' : 'bg-slate-300 justify-start'
                  }`}
                  aria-label="Toggle TalGol Keyboard"
                >
                  <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
                </button>
              </div>
              <div className="p-4 flex items-center justify-between opacity-60">
                <div>
                  <div className="text-sm font-medium text-slate-700">System Default Keyboard</div>
                  <div className="text-xs text-slate-500">Multilingual input</div>
                </div>
                <div className="w-12 h-7 rounded-full bg-teal-600/50 p-1 flex items-center justify-end">
                  <span className="w-5 h-5 rounded-full bg-white block" />
                </div>
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAndroidSettingsSheet(false)}
                className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!imeEnabled) onEnableIme();
                  setShowAndroidSettingsSheet(false);
                }}
                className="px-4 py-2 text-xs font-semibold bg-slate-900 text-white rounded-lg hover:bg-slate-800"
              >
                Enable &amp; Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Simulated Android Input Method Picker for Step 2 */}
      {showInputPickerSheet && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-end sm:items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl border border-slate-200 p-6 shadow-xl">
            <div className="w-10 h-1 bg-slate-200 rounded-full mx-auto mb-4 sm:hidden" />
            <h3 className="text-lg font-bold text-slate-900">Choose Input Method</h3>
            <p className="text-xs text-slate-500 mt-1">
              Select which keyboard handles your text input
            </p>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  onSelectIme();
                  setShowInputPickerSheet(false);
                }}
                className={`w-full p-4 rounded-2xl border text-left flex items-center justify-between transition-colors ${
                  imeSelected
                    ? 'border-teal-600 bg-teal-50/70'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900">TalGol Keyboard</div>
                  <div className="text-xs text-slate-500">TalGol বাংলা / English QWERTY</div>
                </div>
                <span
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                    imeSelected ? 'border-teal-600' : 'border-slate-300'
                  }`}
                >
                  {imeSelected && <span className="w-2.5 h-2.5 rounded-full bg-teal-600" />}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setShowInputPickerSheet(false)}
                className="w-full p-4 rounded-2xl border border-slate-200 text-left flex items-center justify-between hover:bg-slate-50"
              >
                <div>
                  <div className="text-sm font-medium text-slate-700">System Default Keyboard</div>
                  <div className="text-xs text-slate-500">Standard system IME</div>
                </div>
                <span className="w-5 h-5 rounded-full border-2 border-slate-300" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
