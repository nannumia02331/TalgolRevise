import React from 'react';
import { Download, Package, RotateCcw, ShieldCheck, Smartphone } from 'lucide-react';
import { LayoutCategory, TalGolState } from '../../types/keyboard';
import { isRunningInsideAndroidApk } from '../../utils/androidBridge';
import { ExtraRowsSettingsSection } from './ExtraRowsSettingsSection';
import { KeyboardGestureSection } from './KeyboardGestureSection';
import { PaddingSettingsSection } from './PaddingSettingsSection';
import { SuggestionBarOrderAndEmojiSection } from './SuggestionBarOrderAndEmojiSection';
import { TransitionSettingsSection } from './TransitionSettingsSection';

interface SettingsTabProps {
  state: TalGolState;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
  onOpenIntroWizard: () => void;
  onResetAll: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  state,
  onUpdateState,
  onOpenIntroWizard,
  onResetAll,
}) => {
  const { settings } = state;

  const updateSettings = (patch: Partial<typeof settings>) => {
    onUpdateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const categoryLabels: Array<{
    key: keyof typeof settings.defaultLayouts;
    title: string;
    categoryFilter?: LayoutCategory;
  }> = [
    { key: 'main', title: 'Default Main Keyboard Layout', categoryFilter: 'custom' },
    { key: 'numpad', title: 'Default Numpad Layout', categoryFilter: 'numpad' },
    { key: 'symbol', title: 'Default Symbol Layout', categoryFilter: 'symbol' },
    { key: 'phone', title: 'Default Theme Switcher Slot', categoryFilter: 'phone' },
    { key: 'calculator', title: 'Default Simple Calculator Layout', categoryFilter: 'calculator' },
    { key: 'edit', title: 'Default Edit Pad Layout', categoryFilter: 'edit' },
  ];

  return (
    <div className="space-y-6">
      {/* IME Setup Status Card */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">IME Setup &amp; Active Keyboard</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Android Settings: {settings.imeEnabledInAndroid ? 'Enabled' : 'Disabled'} · Active IME:{' '}
                {settings.imeSelectedAsActive ? 'TalGol Keyboard' : 'Not Selected'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenIntroWizard}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Smartphone className="w-4 h-4" />
            Run IME Setup Wizard
          </button>
        </div>
      </div>

      {/* Default Layouts Assignment */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Default Category Layouts</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Select which saved layout opens by default for each keyboard mode
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {categoryLabels.map(({ key, title, categoryFilter }) => {
            const matching = state.layouts.filter(
              (l) => !categoryFilter || l.category === categoryFilter || l.category === 'custom'
            );
            return (
              <label key={key} className="block">
                <span className="text-xs font-medium text-slate-700 block mb-1.5">{title}</span>
                <select
                  value={settings.defaultLayouts[key]}
                  onChange={(e) =>
                    updateSettings({
                      defaultLayouts: { ...settings.defaultLayouts, [key]: e.target.value },
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-teal-600"
                >
                  {matching.map((lay) => (
                    <option key={lay.id} value={lay.id}>
                      {lay.name} ({lay.category})
                    </option>
                  ))}
                </select>
              </label>
            );
          })}
        </div>
      </div>

      {/* Input & Feedback Preferences */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <h2 className="text-base font-bold text-slate-900">Typing, Suggestion Bar &amp; Mode Settings</h2>

        <div className="divide-y divide-slate-100">
          {[
            {
              label: 'Show Suggestion Bar',
              desc: 'Display horizontally scrollable word suggestions and voice input bar',
              checked: settings.showSuggestionBar,
              onChange: (v: boolean) => updateSettings({ showSuggestionBar: v }),
            },
            {
              label: 'Auto-Hide Suggestion Tools While Typing',
              desc: 'Keep extra icons hidden while typing; tap the leftmost icon to reveal them',
              checked: settings.hideToolsWhileTyping,
              onChange: (v: boolean) => updateSettings({ hideToolsWhileTyping: v }),
            },
            {
              label: 'Key Press Popup Preview',
              desc: 'Show floating magnified character bubble above pressed key',
              checked: settings.keyPopupPreview,
              onChange: (v: boolean) => updateSettings({ keyPopupPreview: v }),
            },
            {
              label: 'Haptic Vibration Feedback',
              desc: 'Vibrate briefly when keys are tapped on touch devices',
              checked: settings.hapticFeedback,
              onChange: (v: boolean) => updateSettings({ hapticFeedback: v }),
            },
            {
              label: 'Floating Keyboard Mode',
              desc: 'Compact floating keyboard frame inside workspace',
              checked: settings.floatingMode,
              onChange: (v: boolean) => updateSettings({ floatingMode: v }),
            },
            {
              label: 'Guess Missing Letters (অক্ষর ছাড়াই শব্দ অনুমান)',
              desc: 'Vowel বা অক্ষর বাদ দিয়ে টাইপ করলেও সম্পূর্ণ শব্দ অনুমান করে (যেমন nsary→necessary, Thks→Thanks)',
              checked: settings.guessMissingLetters !== false,
              onChange: (v: boolean) => updateSettings({ guessMissingLetters: v }),
            },
            {
              label: 'Spacebar Cursor Swipe (ডানে-বামে সোয়াইপ)',
              desc: 'Spacebar-এ ডানে বা বামে swipe করে লেখার cursor ডানে-বামে সরান',
              checked: settings.spacebarCursorSwipe !== false,
              onChange: (v: boolean) => updateSettings({ spacebarCursorSwipe: v }),
            },
          ].map((item) => (
            <div key={item.label} className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-slate-900">{item.label}</div>
                <div className="text-xs text-slate-500">{item.desc}</div>
              </div>
              <button
                type="button"
                onClick={() => item.onChange(!item.checked)}
                className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                  item.checked ? 'bg-teal-600 justify-end' : 'bg-slate-300 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
              </button>
            </div>
          ))}

          {/* Voice Input Default Language */}
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-slate-900">Built-in Voice Input Language</div>
              <div className="text-xs text-slate-500">Default speech recognition language in suggestion bar</div>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => updateSettings({ voiceLang: 'bn-BD' })}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  settings.voiceLang === 'bn-BD' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                বাংলা (BN)
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ voiceLang: 'en-US' })}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  settings.voiceLang === 'en-US' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                English (US)
              </button>
            </div>
          </div>

          {/* One Handed Mode */}
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-slate-900">One-Handed Mode</div>
              <div className="text-xs text-slate-500">Align keyboard compactly to left or right thumb reach</div>
            </div>
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {(['off', 'left', 'right'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => updateSettings({ oneHandedMode: m })}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg capitalize transition-colors ${
                    settings.oneHandedMode === m ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Keyboard Show & Layout Switch Transitions + Transition Sounds */}
      <TransitionSettingsSection state={state} onUpdateState={onUpdateState} />

      {/* Keyboard Padding Controls (Top, Bottom, Left, Right) */}
      <PaddingSettingsSection state={state} onUpdateState={onUpdateState} />

      {/* Suggestion Bar Icon Order & Emoji Font Engine */}
      <SuggestionBarOrderAndEmojiSection state={state} onUpdateState={onUpdateState} />

      {/* Extra Rows: Number Row & Text Editing Tools Row */}
      <ExtraRowsSettingsSection state={state} onUpdateState={onUpdateState} />

      {/* Keyboard Gesture (4-Direction Swipe Functions per Key) */}
      <KeyboardGestureSection state={state} onUpdateState={onUpdateState} />

      {/* Android APK Package & Backup */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-800 flex items-center justify-center shrink-0">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Android APK Package &amp; Build</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                com.talgol.keyboard · v1.0.0 ·{' '}
                {isRunningInsideAndroidApk() ? 'Running inside Android APK' : 'Web Studio Preview'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'TalGol-Full-Backup.json';
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="px-4 py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-800 text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[40px]"
          >
            <Download className="w-4 h-4" />
            Export Full Studio Backup
          </button>
        </div>

        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600 space-y-1.5">
          <p className="font-semibold text-slate-800">APK তৈরির ধাপসমূহ (Android Studio / GitHub Actions):</p>
          <p>
            ১. প্রজেক্ট ফোল্ডারে{' '}
            <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-slate-900">
              npm run build:android
            </code>{' '}
            চালালে ওয়েব বান্ডেল{' '}
            <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-slate-900">
              android/app/src/main/assets/public
            </code>{' '}
            এ সিঙ্ক হবে।
          </p>
          <p>
            ২. এরপর <strong className="text-slate-800">Android Studio</strong> তে{' '}
            <code className="px-1.5 py-0.5 bg-white border border-slate-200 rounded text-slate-900">android/</code>{' '}
            ফোল্ডারটি ওপেন করে{' '}
            <strong className="text-slate-800">Build &gt; Build Bundle(s) / APK(s) &gt; Build APK(s)</strong>{' '}
            ক্লিক করুন অথবা GitHub-এ পুশ করলে অটোমেটিক APK তৈরি হবে।
          </p>
        </div>
      </div>

      {/* Reset Studio Data */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-slate-900">Reset TalGol Studio</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Restore all default layouts, combination rules, themes, and sound settings
          </p>
        </div>
        <button
          type="button"
          onClick={onResetAll}
          className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All
        </button>
      </div>
    </div>
  );
};
