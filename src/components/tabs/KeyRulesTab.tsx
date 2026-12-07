import React, { useState } from 'react';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import { KeyCombinationRule, TalGolState } from '../../types/keyboard';

interface KeyRulesTabProps {
  state: TalGolState;
  activePreviewLayoutId: string;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

export const KeyRulesTab: React.FC<KeyRulesTabProps> = ({
  state,
  activePreviewLayoutId,
  onUpdateState,
}) => {
  const [selectedLayoutId, setSelectedLayoutId] = useState<string>(
    activePreviewLayoutId || state.settings.defaultLayouts.main
  );
  const [inputTokens, setInputTokens] = useState<string[]>(['', '']);
  const [outputValue, setOutputValue] = useState('');

  const { ruleSettings } = state;

  const updateRuleSettings = (patch: Partial<typeof ruleSettings>) => {
    onUpdateState((prev) => ({
      ...prev,
      ruleSettings: { ...prev.ruleSettings, ...patch },
    }));
  };

  const layoutRules = state.rules.filter((r) => r.layoutId === selectedLayoutId);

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

  return (
    <div className="space-y-6">
      {/* Delays, Double-Tap Shift Caps Lock, Repeat Backspace Hold */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-slate-900">Key Timing &amp; Modifier Rules</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Fine-tune double press delay, long press delay, Caps Lock gesture, and Backspace repeat hold
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Key Double Press Delay</span>
              <span className="font-mono-tabular font-bold text-teal-700">{ruleSettings.doublePressDelayMs} ms</span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={120}
                max={700}
                step={10}
                value={ruleSettings.doublePressDelayMs}
                onChange={(e) => updateRuleSettings({ doublePressDelayMs: Number(e.target.value) })}
                className="flex-1 accent-teal-600"
              />
              <input
                type="number"
                min={100}
                max={1000}
                value={ruleSettings.doublePressDelayMs}
                onChange={(e) => updateRuleSettings({ doublePressDelayMs: Number(e.target.value) })}
                className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-mono-tabular"
              />
            </div>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Long Press Delay</span>
              <span className="font-mono-tabular font-bold text-teal-700">{ruleSettings.longPressDelayMs} ms</span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={200}
                max={1000}
                step={20}
                value={ruleSettings.longPressDelayMs}
                onChange={(e) => updateRuleSettings({ longPressDelayMs: Number(e.target.value) })}
                className="flex-1 accent-teal-600"
              />
              <input
                type="number"
                min={150}
                max={1500}
                value={ruleSettings.longPressDelayMs}
                onChange={(e) => updateRuleSettings({ longPressDelayMs: Number(e.target.value) })}
                className="w-20 rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-mono-tabular"
              />
            </div>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-slate-900">Double-Tap Shift = Caps Lock On</div>
              <div className="text-xs text-slate-500">
                Pressing Shift twice quickly locks uppercase / Shift layer until tapped again
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                updateRuleSettings({ doubleTapShiftCapsLock: !ruleSettings.doubleTapShiftCapsLock })
              }
              className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                ruleSettings.doubleTapShiftCapsLock ? 'bg-teal-600 justify-end' : 'bg-slate-300 justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
            </button>
          </div>

          <div className="py-3.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-slate-900">Repeat Backspace Hold On / Off</div>
              <div className="text-xs text-slate-500">
                Holding down the Backspace key continuously deletes characters one after another
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                updateRuleSettings({ repeatBackspaceHold: !ruleSettings.repeatBackspaceHold })
              }
              className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
                ruleSettings.repeatBackspaceHold ? 'bg-teal-600 justify-end' : 'bg-slate-300 justify-start'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
            </button>
          </div>
        </div>
      </div>

      {/* Multi-Character Combination Rules Engine (Per-Layout) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Key Combination Rules (Per Layout)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Combine 2, 3, 4 or more sequential keys into conjuncts (যুক্তবর্ণ), words, or full sentences
            </p>
          </div>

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
      </div>
    </div>
  );
};
