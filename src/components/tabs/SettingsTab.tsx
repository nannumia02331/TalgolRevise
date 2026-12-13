import React, { useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  LayoutGrid,
  Plus,
  RotateCcw,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { ChangeToRule, KeyCombinationRule, LayoutCategory, TalGolState } from '../../types/keyboard';
import { ExtraRowsSettingsSection } from './ExtraRowsSettingsSection';
import { KeyboardGestureSection } from './KeyboardGestureSection';
import { SuggestionBarOrderAndEmojiSection } from './SuggestionBarOrderAndEmojiSection';
import { TransitionSettingsSection } from './TransitionSettingsSection';

interface SettingsTabProps {
  state: TalGolState;
  activePreviewLayoutId?: string;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
  onOpenIntroWizard: () => void;
  onResetAll: () => void;
}

type SettingsSectionId =
  | 'ime'
  | 'default_layouts'
  | 'typing_mode'
  | 'key_rules'
  | 'reset_studio';

export const SettingsTab: React.FC<SettingsTabProps> = ({
  state,
  activePreviewLayoutId,
  onUpdateState,
  onOpenIntroWizard,
  onResetAll,
}) => {
  const { settings, ruleSettings } = state;

  const [openSections, setOpenSections] = useState<Record<SettingsSectionId, boolean>>({
    ime: true,
    default_layouts: false,
    typing_mode: false,
    key_rules: false,
    reset_studio: false,
  });

  const toggleSection = (id: SettingsSectionId) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const [selectedLayoutId, setSelectedLayoutId] = useState<string>(
    activePreviewLayoutId || settings.defaultLayouts.main
  );
  const [inputTokens, setInputTokens] = useState<string[]>(['', '']);
  const [outputValue, setOutputValue] = useState('');
  const [changeFrom, setChangeFrom] = useState('');
  const [changeTo, setChangeTo] = useState('');

  const updateSettings = (patch: Partial<typeof settings>) => {
    onUpdateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch },
    }));
  };

  const updateRuleSettings = (patch: Partial<typeof ruleSettings>) => {
    onUpdateState((prev) => ({
      ...prev,
      ruleSettings: { ...prev.ruleSettings, ...patch },
    }));
  };

  const layoutRules = state.rules.filter((r) => r.layoutId === selectedLayoutId);
  const changeToRules = state.changeToRules ?? [];

  const handleAddRule = () => {
    const cleaned = inputTokens.map((t) => t).filter((t) => t.length > 0);
    if (cleaned.length < 2 || !outputValue) return;
    const newRule: KeyCombinationRule = {
      id: `rule-${Date.now()}`,
      layoutId: selectedLayoutId,
      inputs: cleaned,
      output: outputValue,
      enabled: true,
    };
    onUpdateState((prev) => ({
      ...prev,
      rules: [newRule, ...prev.rules],
    }));
    setInputTokens(['', '']);
    setOutputValue('');
  };

  const toggleRule = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      rules: prev.rules.map((r) => (r.id === id ? { ...r, enabled: !r.enabled } : r)),
    }));
  };

  const deleteRule = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      rules: prev.rules.filter((r) => r.id !== id),
    }));
  };

  const handleAddChangeToRule = () => {
    const f = changeFrom.trim();
    const t = changeTo.trim();
    if (!f || !t) return;
    const item: ChangeToRule = {
      id: `cto-${Date.now()}`,
      from: f,
      to: t,
      enabled: true,
    };
    onUpdateState((prev) => ({
      ...prev,
      changeToRules: [item, ...(prev.changeToRules ?? [])],
    }));
    setChangeFrom('');
    setChangeTo('');
  };

  const toggleChangeToRule = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      changeToRules: (prev.changeToRules ?? []).map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  };

  const deleteChangeToRule = (id: string) => {
    onUpdateState((prev) => ({
      ...prev,
      changeToRules: (prev.changeToRules ?? []).filter((r) => r.id !== id),
    }));
  };

  const categoryLabels: Array<{
    key: keyof typeof settings.defaultLayouts;
    syncKey?: keyof typeof settings.defaultLayouts;
    title: string;
    categoryFilter?: LayoutCategory;
    cardClass: string;
    labelClass: string;
    selectClass: string;
  }> = [
    {
      key: 'main',
      title: 'Default Bangla Layout',
      categoryFilter: 'custom',
      cardClass: 'bg-emerald-50/75 border-emerald-200',
      labelClass: 'text-emerald-900',
      selectClass: 'border-emerald-200 focus:border-emerald-500',
    },
    {
      key: 'english',
      title: 'Default English Layout',
      categoryFilter: 'custom',
      cardClass: 'bg-sky-50/75 border-sky-200',
      labelClass: 'text-sky-900',
      selectClass: 'border-sky-200 focus:border-sky-500',
    },
    {
      key: 'numpad',
      title: 'Default Numpad Layout',
      categoryFilter: 'numpad',
      cardClass: 'bg-amber-50/75 border-amber-200',
      labelClass: 'text-amber-900',
      selectClass: 'border-amber-200 focus:border-amber-500',
    },
    {
      key: 'numpad2',
      syncKey: 'numpadBengali',
      title: 'Default Numpad2 Layout',
      categoryFilter: 'numpad',
      cardClass: 'bg-orange-50/75 border-orange-200',
      labelClass: 'text-orange-900',
      selectClass: 'border-orange-200 focus:border-orange-500',
    },
    {
      key: 'symbol',
      title: 'Default Symbol Layout',
      categoryFilter: 'symbol',
      cardClass: 'bg-violet-50/75 border-violet-200',
      labelClass: 'text-violet-900',
      selectClass: 'border-violet-200 focus:border-violet-500',
    },
    {
      key: 'symbol2',
      title: 'Default Symbol2 Layout',
      categoryFilter: 'symbol',
      cardClass: 'bg-purple-50/75 border-purple-200',
      labelClass: 'text-purple-900',
      selectClass: 'border-purple-200 focus:border-purple-500',
    },
    {
      key: 'themeSwitcher',
      syncKey: 'layoutSwitcher',
      title: 'Default Theme Switcher Slot',
      categoryFilter: 'phone',
      cardClass: 'bg-pink-50/75 border-pink-200',
      labelClass: 'text-pink-900',
      selectClass: 'border-pink-200 focus:border-pink-500',
    },
    {
      key: 'calculator',
      title: 'Default Simple Calculator Layout',
      categoryFilter: 'calculator',
      cardClass: 'bg-teal-50/75 border-teal-200',
      labelClass: 'text-teal-900',
      selectClass: 'border-teal-200 focus:border-teal-500',
    },
    {
      key: 'edit',
      title: 'Default Edit Pad Layout',
      categoryFilter: 'edit',
      cardClass: 'bg-indigo-50/75 border-indigo-200',
      labelClass: 'text-indigo-900',
      selectClass: 'border-indigo-200 focus:border-indigo-500',
    },
    {
      key: 'edit2',
      title: 'Default Edit Pad2 Layout',
      categoryFilter: 'edit',
      cardClass: 'bg-cyan-50/75 border-cyan-200',
      labelClass: 'text-cyan-900',
      selectClass: 'border-cyan-200 focus:border-cyan-500',
    },
    {
      key: 'phone',
      title: 'Default Phone Layout',
      categoryFilter: 'phone',
      cardClass: 'bg-rose-50/75 border-rose-200',
      labelClass: 'text-rose-900',
      selectClass: 'border-rose-200 focus:border-rose-500',
    },
    {
      key: 'macro',
      title: 'Default Macro Layout',
      categoryFilter: 'custom',
      cardClass: 'bg-fuchsia-50/75 border-fuchsia-200',
      labelClass: 'text-fuchsia-900',
      selectClass: 'border-fuchsia-200 focus:border-fuchsia-500',
    },
  ];

  return (
    <div className="space-y-4 pb-12">
      {/* IME Setup Status Card */}
      <div className="bg-teal-50/45 border border-teal-200 rounded-2xl shadow-xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('ime')}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-teal-50/90 to-white hover:bg-teal-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                IME Setup &amp; Active Keyboard
              </h2>
              <span className="px-2 py-0.5 rounded-lg bg-teal-100 text-teal-800 text-[10px] font-bold">
                {settings.imeEnabledInAndroid && settings.imeSelectedAsActive
                  ? 'Active'
                  : settings.imeEnabledInAndroid
                  ? 'Enabled'
                  : 'Setup Needed'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-teal-200/80 text-teal-800 text-[11px] font-semibold shrink-0">
            <span>{openSections.ime ? 'Hide' : 'Show'}</span>
            {openSections.ime ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </button>

        {openSections.ime && (
          <div className="p-4 sm:p-6 border-t border-teal-100 bg-white/75 flex items-center justify-end">
            <button
              type="button"
              onClick={onOpenIntroWizard}
              className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 min-h-[40px]"
            >
              <Smartphone className="w-4 h-4" />
              Run IME Setup Wizard
            </button>
          </div>
        )}
      </div>

      {/* Default Layouts Assignment */}
      <div className="bg-indigo-50/45 border border-indigo-200 rounded-2xl shadow-xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('default_layouts')}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-indigo-50/90 to-white hover:bg-indigo-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <LayoutGrid className="w-5 h-5" />
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Default Category Layouts
            </h2>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-indigo-200/80 text-indigo-800 text-[11px] font-semibold shrink-0">
            <span>{openSections.default_layouts ? 'Hide' : 'Show'}</span>
            {openSections.default_layouts ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </div>
        </button>

        {openSections.default_layouts && (
          <div className="p-4 sm:p-6 border-t border-indigo-100 bg-white/75">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {categoryLabels.map(({ key, syncKey, title, categoryFilter, cardClass, labelClass, selectClass }) => {
                const matching = state.layouts.filter(
                  (l) => !categoryFilter || l.category === categoryFilter || l.category === 'custom'
                );
                const resolvedVal =
                  settings.defaultLayouts[key] ??
                  (syncKey ? settings.defaultLayouts[syncKey] : undefined) ??
                  matching[0]?.id ??
                  '';
                return (
                  <label key={key} className={`block rounded-xl border p-3.5 ${cardClass}`}>
                    <span className={`text-xs font-bold block mb-1.5 ${labelClass}`}>{title}</span>
                    <select
                      value={resolvedVal}
                      onChange={(e) => {
                        const nextDefaults = { ...settings.defaultLayouts, [key]: e.target.value };
                        if (syncKey) {
                          nextDefaults[syncKey] = e.target.value;
                        }
                        updateSettings({ defaultLayouts: nextDefaults });
                      }}
                      className={`w-full rounded-xl border bg-white px-3 py-2 text-sm text-slate-900 focus:outline-none ${selectClass}`}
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
        )}
      </div>

      {/* Input & Feedback Preferences */}
      <div className="bg-sky-50/45 border border-sky-200 rounded-2xl shadow-xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('typing_mode')}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-sky-50/90 to-white hover:bg-sky-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <h2 className="text-sm sm:text-base font-bold text-slate-900">
              Typing, Suggestion Bar &amp; Mode Settings
            </h2>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-sky-200/80 text-sky-800 text-[11px] font-semibold shrink-0">
            <span>{openSections.typing_mode ? 'Hide' : 'Show'}</span>
            {openSections.typing_mode ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </div>
        </button>

        {openSections.typing_mode && (
          <div className="p-4 sm:p-6 border-t border-sky-100 bg-white/75">
            <div className="divide-y divide-slate-100">
          {[
            {
              label: 'Show Suggestion Bar',
              checked: settings.showSuggestionBar,
              onChange: (v: boolean) => updateSettings({ showSuggestionBar: v }),
            },
            {
              label: 'Auto-Hide Suggestion Tools While Typing',
              checked: settings.hideToolsWhileTyping,
              onChange: (v: boolean) => updateSettings({ hideToolsWhileTyping: v }),
            },
            {
              label: 'Key Press Popup Preview',
              checked: settings.keyPopupPreview,
              onChange: (v: boolean) => updateSettings({ keyPopupPreview: v }),
            },
            {
              label: 'Key Hints Text Show',
              checked: settings.keyHintsVisible !== false,
              onChange: (v: boolean) => updateSettings({ keyHintsVisible: v }),
            },
            {
              label: 'Haptic Vibration Feedback',
              checked: settings.hapticFeedback,
              onChange: (v: boolean) => updateSettings({ hapticFeedback: v }),
            },
            {
              label: 'Floating Keyboard Mode',
              checked: settings.floatingMode,
              onChange: (v: boolean) => updateSettings({ floatingMode: v }),
            },
            {
              label: 'Guess Missing Letters',
              checked: settings.guessMissingLetters !== false,
              onChange: (v: boolean) => updateSettings({ guessMissingLetters: v }),
            },
            {
              label: 'Desk Bar Cursor Gesture',
              checked: Boolean(settings.deskBarCursorGestureEnabled),
              onChange: (v: boolean) => updateSettings({ deskBarCursorGestureEnabled: v }),
            },
            {
              label: 'Repeat Backspace',
              checked: ruleSettings.repeatBackspaceHold,
              onChange: (v: boolean) => updateRuleSettings({ repeatBackspaceHold: v }),
            },
            {
              label: 'Double tap Caps Lock',
              checked: ruleSettings.doubleTapShiftCapsLock,
              onChange: (v: boolean) => updateRuleSettings({ doubleTapShiftCapsLock: v }),
            },
          ].map((item) => (
            <div key={item.label} className="py-3 flex items-center justify-between gap-4">
              <div className="text-sm font-semibold text-slate-900">{item.label}</div>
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

          {/* Spacebar Swipe Settings */}
          <div className="py-3 space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <div className="text-sm font-semibold text-slate-900">
                Spacebar short Press Swipe
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = !(settings.spacebarSwipeEnabled ?? settings.spacebarCursorSwipe !== false);
                  updateSettings({ spacebarSwipeEnabled: next, spacebarCursorSwipe: next });
                }}
                className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                  (settings.spacebarSwipeEnabled ?? settings.spacebarCursorSwipe !== false)
                    ? 'bg-teal-600 justify-end'
                    : 'bg-slate-300 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
              </button>
            </div>
            {(settings.spacebarSwipeEnabled ?? settings.spacebarCursorSwipe !== false) && (
              <div className="flex flex-wrap items-center gap-2 pl-1">
                {(
                  [
                    { id: 'cursor', label: 'Cursor Swipe' },
                    { id: 'change_language', label: 'Change Language' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateSettings({ spacebarSwipeAction: opt.id })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      (settings.spacebarSwipeAction ?? 'cursor') === opt.id
                        ? 'border-teal-600 bg-teal-50 text-teal-800'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Spacebar Long Press Swipe Settings */}
          <div className="py-3 space-y-2.5">
            <div className="flex items-center justify-between gap-4">
              <div className="text-sm font-semibold text-slate-900">
                Spacebar Long Press Swipe
              </div>
              <button
                type="button"
                onClick={() =>
                  updateSettings({
                    spacebarLongPressSwipeEnabled: !(settings.spacebarLongPressSwipeEnabled !== false),
                  })
                }
                className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                  settings.spacebarLongPressSwipeEnabled !== false
                    ? 'bg-indigo-600 justify-end'
                    : 'bg-slate-300 justify-start'
                }`}
              >
                <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
              </button>
            </div>
            {settings.spacebarLongPressSwipeEnabled !== false && (
              <div className="flex flex-wrap items-center gap-2 pl-1">
                {(
                  [
                    { id: 'cursor', label: 'Cursor Swipe' },
                    { id: 'change_language', label: 'Change Language' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateSettings({ spacebarLongPressSwipeAction: opt.id })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                      (settings.spacebarLongPressSwipeAction ?? 'change_language') === opt.id
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-800'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Voice Input Default Language */}
          <div className="py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm font-semibold text-slate-900">Voice Input Language</div>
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
          <div className="py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="text-sm font-semibold text-slate-900">One-Handed Mode</div>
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
        )}
      </div>

      {/* Multi-Character Combination Rules Engine (Per-Layout) moved from Key Rules Tab */}
      <div className="bg-amber-50/45 border border-amber-200 rounded-2xl shadow-xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('key_rules')}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-amber-50/90 to-white hover:bg-amber-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm sm:text-base font-bold text-slate-900">
                Key Combination Rules (Per Layout)
              </h2>
              <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-amber-800 text-[10px] font-bold">
                {layoutRules.length + changeToRules.length} rules
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-amber-200/80 text-amber-800 text-[11px] font-semibold shrink-0">
            <span>{openSections.key_rules ? 'Hide' : 'Show'}</span>
            {openSections.key_rules ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </div>
        </button>

        {openSections.key_rules && (
          <div className="p-4 sm:p-6 border-t border-amber-100 bg-white/75 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs font-semibold text-slate-700">Target Layout</span>
              <select
                value={selectedLayoutId}
                onChange={(e) => setSelectedLayoutId(e.target.value)}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-900 focus:outline-none focus:border-teal-600"
              >
                {state.layouts.map((lay) => (
                  <option key={lay.id} value={lay.id}>
                    Layout: {lay.name}
                  </option>
                ))}
              </select>
            </div>

        {/* Rule Builder */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="text-xs font-semibold text-slate-700">
            Create New Sequence Rule for {state.layouts.find((l) => l.id === selectedLayoutId)?.name}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {inputTokens.map((tok, idx) => (
              <React.Fragment key={idx}>
                <div className="flex items-center gap-1">
                  <input
                    type="text"
                    value={tok}
                    onChange={(e) => {
                      const next = [...inputTokens];
                      next[idx] = e.target.value;
                      setInputTokens(next);
                    }}
                    placeholder={`Key ${idx + 1}`}
                    className="w-20 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-sm text-center font-semibold focus:outline-none focus:border-teal-600"
                  />
                  {inputTokens.length > 2 && (
                    <button
                      type="button"
                      onClick={() => setInputTokens(inputTokens.filter((_, i) => i !== idx))}
                      className="text-slate-400 hover:text-rose-600 text-xs px-1"
                      title="Remove key slot"
                    >
                      ×
                    </button>
                  )}
                </div>
                {idx < inputTokens.length - 1 && (
                  <span className="text-slate-400 font-bold">+</span>
                )}
              </React.Fragment>
            ))}

            <button
              type="button"
              onClick={() => setInputTokens([...inputTokens, ''])}
              className="px-2.5 py-2 rounded-xl border border-dashed border-slate-300 text-xs font-medium text-slate-600 hover:border-teal-600 hover:text-teal-700"
            >
              + Key
            </button>

            <ArrowRight className="w-4 h-4 text-slate-400 mx-1" />

            <input
              type="text"
              value={outputValue}
              onChange={(e) => setOutputValue(e.target.value)}
              placeholder="Output word / conjunct / sentence"
              className="flex-1 min-w-[180px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold focus:outline-none focus:border-teal-600"
            />

            <button
              type="button"
              onClick={handleAddRule}
              className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              Add Rule
            </button>
          </div>
        </div>

        {/* Rules List */}
        {layoutRules.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-slate-200 rounded-2xl text-xs text-slate-500">
            No combination rules configured for this layout yet. Add a 2+ key rule above.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
            {layoutRules.map((rule) => (
              <div
                key={rule.id}
                className="px-4 py-3 bg-white flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70"
              >
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  <span className="font-semibold text-slate-800 bg-slate-100 px-2.5 py-1 rounded-lg">
                    {rule.inputs.join(' + ')}
                  </span>
                  <span className="text-slate-400 font-bold">=</span>
                  <span className="font-bold text-teal-800 bg-teal-50 px-2.5 py-1 rounded-lg">
                    {rule.output}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleRule(rule.id)}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                      rule.enabled
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-500'
                    }`}
                  >
                    {rule.enabled ? 'Active' : 'Paused'}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteRule(rule.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                    title="Delete rule"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Change To Rule Section inside Key Combination Rules */}
        <div className="pt-4 border-t border-slate-100 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">
            Change To Rule
          </h3>

          <div className="bg-indigo-50/50 border border-indigo-200/80 rounded-2xl p-3.5 flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={changeFrom}
              onChange={(e) => setChangeFrom(e.target.value)}
              placeholder="From"
              className="flex-1 min-w-[140px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-600"
            />
            <ArrowRight className="w-4 h-4 text-indigo-500 shrink-0" />
            <input
              type="text"
              value={changeTo}
              onChange={(e) => setChangeTo(e.target.value)}
              placeholder="To"
              className="flex-1 min-w-[140px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold focus:outline-none focus:border-indigo-600"
            />
            <button
              type="button"
              onClick={handleAddChangeToRule}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Change Rule
            </button>
          </div>

          {changeToRules.length > 0 && (
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
              {changeToRules.map((cr) => (
                <div
                  key={cr.id}
                  className="px-4 py-2.5 bg-white flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold bg-slate-100 text-slate-800 px-2.5 py-1 rounded-lg">
                      {cr.from}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                    <span className="font-bold bg-indigo-50 text-indigo-800 px-2.5 py-1 rounded-lg">
                      {cr.to}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => toggleChangeToRule(cr.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold ${
                        cr.enabled ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {cr.enabled ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteChangeToRule(cr.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                      title="Delete Change To rule"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
          </div>
        )}
      </div>

      {/* Keyboard Show & Layout Switch Transitions + Transition Sounds */}
      <TransitionSettingsSection state={state} onUpdateState={onUpdateState} />

      {/* Suggestion Bar Icon Order & Emoji Font Engine */}
      <SuggestionBarOrderAndEmojiSection state={state} onUpdateState={onUpdateState} />

      {/* Extra Rows: Number Row & Text Editing Tools Row */}
      <ExtraRowsSettingsSection state={state} onUpdateState={onUpdateState} />

      {/* Keyboard Gesture (4-Direction Swipe Functions per Key) */}
      <KeyboardGestureSection state={state} onUpdateState={onUpdateState} />

      {/* Reset Studio Data */}
      <div className="bg-rose-50/45 border border-rose-200 rounded-2xl shadow-xs overflow-hidden transition-all">
        <button
          type="button"
          onClick={() => toggleSection('reset_studio')}
          className="w-full p-4 sm:p-5 flex items-center justify-between gap-3 text-left bg-gradient-to-r from-rose-50/90 to-white hover:bg-rose-50 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 to-red-600 text-white flex items-center justify-center shrink-0 shadow-sm">
              <RotateCcw className="w-5 h-5" />
            </div>
            <h3 className="text-sm sm:text-base font-bold text-slate-900">Reset TalGol Studio</h3>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/80 border border-rose-200/80 text-rose-800 text-[11px] font-semibold shrink-0">
            <span>{openSections.reset_studio ? 'Hide' : 'Show'}</span>
            {openSections.reset_studio ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </div>
        </button>

        {openSections.reset_studio && (
          <div className="p-4 sm:p-6 border-t border-rose-100 bg-white/75 flex items-center justify-between gap-4">
            <span className="text-xs font-medium text-slate-700">
              Restore default layouts, rules, themes &amp; sound settings
            </span>
            <button
              type="button"
              onClick={onResetAll}
              className="px-4 py-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 text-xs font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset All
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
