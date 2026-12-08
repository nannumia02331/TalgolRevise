import React, { useEffect, useState } from 'react';
import { Check, ChevronRight, Settings2, Smartphone } from 'lucide-react';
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

  useEffect(() => {
    const syncNativeStatus = () => {
      const status = checkNativeImeStatus();
      if (status) {
        if (status.enabled && !imeEnabled) onEnableIme();
        if (status.selected && !imeSelected) onSelectIme();
      }
    };
    window.addEventListener('focus', syncNativeStatus);
    return () => window.removeEventListener('focus', syncNativeStatus);
  }, [imeEnabled, imeSelected, onEnableIme, onSelectIme]);

  const handleStep1Click = () => {
    if (openNativeInputSettings()) {
      return;
    }
    setShowAndroidSettingsSheet(true);
  };

  const handleStep2Click = () => {
    if (!imeEnabled) return;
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

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Identity Column */}
        <div className="lg:col-span-5 bg-slate-900 text-white rounded-3xl p-8 flex flex-col justify-between relative overflow-hidden">
          <div className="relative z-10">
            <img
              src="/assets/aistudio/TalGol_Keyboard_icon_f85245ba.png"
              alt="TalGol Keyboard App Icon"
              className="w-16 h-16 rounded-2xl object-cover mb-6 shadow-lg border border-white/15"
            />
            <h1 className="text-3xl font-bold tracking-tight text-balance">
              TalGol Keyboard
            </h1>
            <p className="mt-3 text-slate-300 text-sm leading-relaxed">
              Complete Bengali &amp; English IME studio. Build custom multi-tap layouts, sequence combination rules, live themes, per-key audio, and voice input in one place.
            </p>
          </div>

          <div className="relative z-10 mt-8 pt-6 border-t border-slate-800 space-y-3 text-xs text-slate-300">
            <div className="flex items-center justify-between">
              <span>Step 1 · System IME</span>
              <span className={imeEnabled ? 'text-teal-400 font-semibold' : 'text-slate-400'}>
                {imeEnabled ? 'Enabled' : 'Pending'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span>Step 2 · Active Input</span>
              <span className={imeSelected ? 'text-teal-400 font-semibold' : 'text-slate-400'}>
                {imeSelected ? 'TalGol Active' : 'Not Selected'}
              </span>
            </div>
          </div>
        </div>

        {/* Right IME Setup Wizard */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-teal-700 tracking-wide">
              IME Setup &amp; Keyboard Select
            </p>
            <h2 className="text-2xl font-bold text-slate-900 mt-1 text-balance">
              Activate TalGol Keyboard in two quick steps
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Enable TalGol in your system input settings, then select it as your active keyboard to open the configuration studio.
            </p>

            <div className="mt-7 space-y-4">
              {/* Step 1 */}
              <button
                type="button"
                onClick={handleStep1Click}
                className={`w-full text-left p-5 rounded-2xl border transition-all flex items-center gap-4 min-h-[76px] ${
                  imeEnabled
                    ? 'border-teal-600 bg-teal-50/60'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm ${
                    imeEnabled ? 'bg-teal-600 text-white' : 'bg-slate-900 text-white'
                  }`}
                >
                  {imeEnabled ? <Check className="w-5 h-5" /> : '1'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-900 text-base">
                    1. Enable TalGol in Android Settings
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {imeEnabled
                      ? 'TalGol IME service is enabled in Language & Input'
                      : 'Open On-screen keyboard settings and toggle TalGol on'}
                  </div>
                </div>
                <Settings2 className="w-5 h-5 text-slate-400 shrink-0" />
              </button>

              {/* Step 2 */}
              <button
                type="button"
                onClick={handleStep2Click}
                disabled={!imeEnabled}
                className={`w-full text-left p-5 rounded-2xl border transition-all flex items-center gap-4 min-h-[76px] ${
                  !imeEnabled
                    ? 'border-slate-200 bg-slate-50 opacity-60 cursor-not-allowed'
                    : imeSelected
                    ? 'border-teal-600 bg-teal-50/60'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 font-bold text-sm ${
                    imeSelected
                      ? 'bg-teal-600 text-white'
                      : imeEnabled
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-300 text-slate-600'
                  }`}
                >
                  {imeSelected ? <Check className="w-5 h-5" /> : '2'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-900 text-base">
                    2. Select TalGol as Active Keyboard
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {imeSelected
                      ? 'TalGol Keyboard is currently selected as your default IME'
                      : imeEnabled
                      ? 'Open input method picker and choose TalGol Keyboard'
                      : 'Complete Step 1 first to unlock keyboard selection'}
                  </div>
                </div>
                <Smartphone className="w-5 h-5 text-slate-400 shrink-0" />
              </button>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={onContinue}
              className="text-xs font-medium text-slate-500 hover:text-slate-900 py-2 px-3 rounded-lg transition-colors"
            >
              Skip to Studio
            </button>

            <button
              type="button"
              onClick={onContinue}
              disabled={!bothReady}
              className={`px-6 py-3 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all min-h-[44px] ${
                bothReady
                  ? 'bg-teal-600 text-white hover:bg-teal-700'
                  : 'bg-slate-200 text-slate-500 cursor-not-allowed'
              }`}
            >
              <span>Open TalGol Home</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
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
