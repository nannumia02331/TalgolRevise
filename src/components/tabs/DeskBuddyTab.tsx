import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  Glasses,
  Music,
  Palette,
  Play,
  Plus,
  RefreshCw,
  Shirt,
  Sliders,
  Smile,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  DEFAULT_SUGGESTION_BAR_CONFIG,
} from '../../data/defaultData';
import {
  DeskBuddyAccessory,
  DeskBuddyAction,
  DeskBuddyAnimationPreset,
  DeskBuddyGlassesStyle,
  DeskBuddyId,
  DeskBuddyOutfit,
  DeskBuddyPlacement,
  DeskBuddyPosition,
  DeskBuddySlotConfig,
  SuggestionBarConfig,
  TalGolState,
} from '../../types/keyboard';
import {
  BuddyFunctionalReaction,
  BuddyIdleSubState,
  DESK_BUDDY_CATALOG,
  DESK_BUDDY_EXTRA_ACTIVITIES,
  DeskBuddyRenderer,
} from '../DeskBuddyRenderer';

interface DeskBuddyTabProps {
  state: TalGolState;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

const OUTFIT_OPTIONS: Array<{ id: DeskBuddyOutfit; label: string }> = [
  { id: 'none', label: 'ডিফল্ট পোশাক' },
  { id: 'hoodie', label: 'হুডি (Hoodie)' },
  { id: 'sweater', label: 'সোয়েটার' },
  { id: 'cape', label: 'সুপার কেপ' },
  { id: 'scarf', label: 'উষ্ণ মাফলার' },
  { id: 'bowtie', label: 'বো-টাই (Bowtie)' },
  { id: 'vest', label: 'স্টাইলিশ ভেস্ট' },
  { id: 'kimono', label: 'কিমোনো' },
];

const HAT_OPTIONS: Array<{ id: DeskBuddyAccessory; label: string }> = [
  { id: 'none', label: 'কোনো টুপি নয়' },
  { id: 'cap', label: 'স্পোর্টস ক্যাপ' },
  { id: 'crown', label: 'সোনার মুকুট' },
  { id: 'wizard_hat', label: 'জাদুকরী টুপি' },
  { id: 'santa_hat', label: 'সান্তা হ্যাট' },
  { id: 'beret', label: 'ফরাসি বেরেট' },
  { id: 'bunny_ears', label: 'খরগোশ কান' },
  { id: 'halo', label: 'স্বর্গীয় বলয় (Halo)' },
];

const GLASSES_OPTIONS: Array<{ id: DeskBuddyGlassesStyle; label: string }> = [
  { id: 'cool_shades', label: 'কুল সানগ্লাস (Cool Shades)' },
  { id: 'reading_glasses', label: 'রাউন্ড রিডিং গ্লাস' },
  { id: 'star_glasses', label: 'স্টার সানগ্লাস' },
];

export const DeskBuddyTab: React.FC<DeskBuddyTabProps> = ({ state, onUpdateState }) => {
  const sugCfg: SuggestionBarConfig = {
    ...DEFAULT_SUGGESTION_BAR_CONFIG,
    ...(state.effect.suggestionBarConfig ?? {}),
  };

  const buddyEnabled = sugCfg.buddyEnabled !== false;
  const currentSlots: DeskBuddySlotConfig[] =
    sugCfg.buddySlots && sugCfg.buddySlots.length > 0
      ? sugCfg.buddySlots
      : [
          {
            id: (sugCfg.buddy as DeskBuddyId) || 'talgol_photo_boy',
            enabled: true,
            outfit: sugCfg.buddyOutfit || 'none',
            outfitColor: sugCfg.buddyOutfitColor || '#DC2626',
            primaryColor: sugCfg.buddyColor || '#38BDF8',
            hatEnabled: sugCfg.buddyHatEnabled || false,
            hat: sugCfg.buddyAccessory || 'cap',
            hatColor: sugCfg.buddyHatColor || '#F59E0B',
            glassesEnabled: sugCfg.buddyGlassesEnabled || false,
            glassesStyle: sugCfg.buddyGlassesStyle || 'cool_shades',
            glassesColor: sugCfg.buddyGlassesColor || '#0F172A',
            extraAccessory: sugCfg.buddyExtraAccessory || 'none',
            animationPreset: sugCfg.buddyAnimationPreset || 'auto_smart',
          },
        ];

  const [activeSlotIdx, setActiveSlotIdx] = useState<number>(0);
  const [testTyping, setTestTyping] = useState<boolean>(false);
  const [testZone, setTestZone] = useState<'left' | 'center' | 'right'>('center');
  const [testReaction, setTestReaction] = useState<BuddyFunctionalReaction>('none');
  const [testIdle, setTestIdle] = useState<BuddyIdleSubState>('calm');
  const [previewActivity, setPreviewActivity] = useState<DeskBuddyAction>('idle');
  const [activitySearch, setActivitySearch] = useState<string>('');

  const selectedSlot = currentSlots[Math.min(activeSlotIdx, currentSlots.length - 1)] ?? currentSlots[0];

  const updateSugCfg = (patch: Partial<SuggestionBarConfig>) => {
    onUpdateState((prev) => ({
      ...prev,
      effect: {
        ...prev.effect,
        suggestionBarConfig: {
          ...DEFAULT_SUGGESTION_BAR_CONFIG,
          ...(prev.effect.suggestionBarConfig ?? {}),
          ...patch,
        },
      },
    }));
  };

  const updateSlots = (newSlots: DeskBuddySlotConfig[]) => {
    updateSugCfg({
      buddySlots: newSlots,
      buddyCount: Math.min(3, Math.max(1, newSlots.length)) as 1 | 2 | 3,
      buddy: newSlots[0]?.id ?? 'talgol_photo_boy',
    });
  };

  const handleUpdateActiveSlot = (patch: Partial<DeskBuddySlotConfig>) => {
    const updated = currentSlots.map((slot, idx) =>
      idx === activeSlotIdx ? { ...slot, ...patch } : slot
    );
    updateSlots(updated);
  };

  const handleAddSlot = () => {
    if (currentSlots.length >= 3) return;
    const availableBuddies: DeskBuddyId[] = [
      'talgol_photo_boy',
      'talgol_3d_boy',
    ];
    const usedIds = currentSlots.map((s) => s.id);
    const nextId = availableBuddies.find((id) => !usedIds.includes(id)) || 'talgol_3d_boy';
    const catalogItem = DESK_BUDDY_CATALOG.find((c) => c.id === nextId);

    const newSlot: DeskBuddySlotConfig = {
      id: nextId,
      enabled: true,
      outfit: 'none',
      outfitColor: catalogItem?.defaultOutfitColor || '#DC2626',
      primaryColor: catalogItem?.defaultPrimaryColor || '#38BDF8',
      hatEnabled: false,
      hat: 'cap',
      hatColor: '#F59E0B',
      glassesEnabled: Boolean(catalogItem?.defaultHasSunglasses),
      glassesStyle: 'cool_shades',
      glassesColor: '#0F172A',
      extraAccessory: 'none',
      animationPreset: 'auto_smart',
    };
    const nextList = [...currentSlots, newSlot];
    updateSlots(nextList);
    setActiveSlotIdx(nextList.length - 1);
  };

  const handleRemoveSlot = (index: number) => {
    if (currentSlots.length <= 1) return;
    const nextList = currentSlots.filter((_, idx) => idx !== index);
    updateSlots(nextList);
    if (activeSlotIdx >= nextList.length) {
      setActiveSlotIdx(nextList.length - 1);
    }
  };

  const handleToggleSlotEnabled = (index: number) => {
    const nextList = currentSlots.map((s, idx) =>
      idx === index ? { ...s, enabled: !(s.enabled !== false) } : s
    );
    updateSlots(nextList);
  };

  // Extra activities multi-selection
  const selectedActivities: DeskBuddyAction[] = sugCfg.buddySelectedActivities ?? [
    'magic',
    'scatter_flowers',
    'sing_song',
    'dance',
    'heart_hands',
    'mouth_bubbles',
    'butterflies',
    'rainbow',
    'confetti',
    'laugh',
    'offer_rose',
    'welcome_wave',
  ];

  const handleToggleActivity = (actId: DeskBuddyAction) => {
    const isPresent = selectedActivities.includes(actId);
    const updated = isPresent
      ? selectedActivities.filter((id) => id !== actId)
      : [...selectedActivities, actId];
    updateSugCfg({ buddySelectedActivities: updated });
  };

  const handleSelectAllActivities = () => {
    updateSugCfg({
      buddySelectedActivities: DESK_BUDDY_EXTRA_ACTIVITIES.map((a) => a.id),
    });
  };

  const handleClearActivities = () => {
    updateSugCfg({
      buddySelectedActivities: [],
    });
  };

  const handleTriggerTestReaction = (r: BuddyFunctionalReaction) => {
    setTestReaction(r);
    setPreviewActivity('idle');
    window.setTimeout(() => setTestReaction('none'), 1200);
  };

  const handleTriggerPreviewActivity = (act: DeskBuddyAction) => {
    setPreviewActivity(act);
    setTestReaction('none');
    window.setTimeout(() => setPreviewActivity('idle'), 3500);
  };

  const filteredActivities = DESK_BUDDY_EXTRA_ACTIVITIES.filter((item) =>
    activitySearch.trim()
      ? item.bnLabel.toLowerCase().includes(activitySearch.toLowerCase()) ||
        item.id.toLowerCase().includes(activitySearch.toLowerCase())
      : true
  );

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Header & Master Enable Switch */}
      <div className="bg-cyan-50/45 border border-cyan-200 rounded-3xl p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white flex items-center justify-center shrink-0 shadow-md">
              <Smile className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-slate-900">Desk Buddy Studio</h1>
                <span className="px-2 py-0.5 rounded-lg bg-cyan-100 text-cyan-800 text-[10px] font-extrabold uppercase tracking-wider">
                  Live Typer 3D
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 self-end sm:self-center">
            <span className="text-xs font-bold text-slate-700">
              {buddyEnabled ? 'ডেস্ক বাডি সক্রিয়' : 'ডেস্ক বাডি বন্ধ'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={buddyEnabled}
              onClick={() => updateSugCfg({ buddyEnabled: !buddyEnabled })}
              className={`relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition-colors focus:outline-none ${
                buddyEnabled ? 'bg-cyan-500' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-6 w-6 transform rounded-full bg-white shadow-md transition-transform ${
                  buddyEnabled ? 'translate-x-7' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>
      </div>

      {/* 2. Interactive 3-Buddy Slots Bar */}
      <div className="bg-sky-50/45 border border-sky-200 rounded-3xl p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-500" />
              <span>Buddy Slots (Max 3)</span>
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                updateSugCfg({
                  buddyEnabled: true,
                  buddyCount: 2,
                  buddy: 'talgol_photo_boy',
                  buddySlots: [
                    {
                      id: 'talgol_photo_boy',
                      enabled: true,
                      outfit: 'none',
                      outfitColor: '#DC2626',
                      primaryColor: '#38BDF8',
                      hatEnabled: false,
                      hat: 'cap',
                      hatColor: '#F59E0B',
                      glassesEnabled: false,
                      glassesStyle: 'cool_shades',
                      glassesColor: '#0F172A',
                      extraAccessory: 'none',
                      animationPreset: 'auto_smart',
                    },
                    {
                      id: 'talgol_3d_boy',
                      enabled: true,
                      outfit: 'none',
                      outfitColor: '#F8FAFC',
                      primaryColor: '#06B6D4',
                      hatEnabled: false,
                      hat: 'cap',
                      hatColor: '#F59E0B',
                      glassesEnabled: false,
                      glassesStyle: 'cool_shades',
                      glassesColor: '#0F172A',
                      extraAccessory: 'none',
                      animationPreset: 'auto_smart',
                    },
                  ],
                });
                setActiveSlotIdx(0);
              }}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-slate-800 hover:brightness-110 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
            >
              <span>🔴 লাল + ⚪ সাদা ডুয়ো</span>
            </button>

            {currentSlots.length < 3 && (
              <button
                type="button"
                onClick={handleAddSlot}
                className="px-3.5 py-1.5 rounded-xl bg-cyan-600 hover:bg-cyan-700 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all active:scale-95"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Buddy Slot ({currentSlots.length}/3)</span>
              </button>
            )}
          </div>
        </div>

        {/* Slot Selection Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {currentSlots.map((slot, index) => {
            const catalogItem = DESK_BUDDY_CATALOG.find((c) => c.id === slot.id);
            const isSelected = activeSlotIdx === index;
            const isSlotOn = slot.enabled !== false;

            return (
              <div
                key={`slot-${index}`}
                onClick={() => setActiveSlotIdx(index)}
                className={`relative rounded-2xl p-3 border-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'border-cyan-500 bg-cyan-50/40 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1">
                    <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] flex items-center justify-center font-bold">
                      {index + 1}
                    </span>
                    <span>Slot {index + 1}</span>
                  </span>

                  <div className="flex items-center gap-1.5">
                    {/* Per-Slot On/Off Switch */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleToggleSlotEnabled(index);
                      }}
                      className={`px-2 py-0.5 rounded-lg text-[10px] font-bold transition-colors ${
                        isSlotOn
                          ? 'bg-emerald-500 text-white'
                          : 'bg-slate-200 text-slate-600 hover:bg-slate-300'
                      }`}
                      title={isSlotOn ? 'Slot Active' : 'Slot Off'}
                    >
                      {isSlotOn ? 'ON' : 'OFF'}
                    </button>

                    {currentSlots.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveSlot(index);
                        }}
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors"
                        title="Remove slot"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Slot Card Body with Mini Render */}
                <div className="flex items-center gap-3">
                  <div className="w-14 h-14 rounded-xl bg-slate-900/5 flex items-center justify-center shrink-0 border border-slate-200/80 overflow-hidden">
                    <DeskBuddyRenderer
                      buddyId={slot.id}
                      sizePx={42}
                      primaryColor={slot.primaryColor}
                      outfit={slot.outfit}
                      outfitColor={slot.outfitColor}
                      hatEnabled={slot.hatEnabled}
                      hat={slot.hat}
                      hatColor={slot.hatColor}
                      glassesEnabled={slot.glassesEnabled}
                      glassesStyle={slot.glassesStyle}
                      glassesColor={slot.glassesColor}
                      isTyping={testTyping}
                      typingSpeedCps={3.5}
                      typingZone="center"
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-bold text-slate-900 truncate">
                      {catalogItem?.bnTitle ?? 'Desk Buddy'}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate mt-0.5">
                      {catalogItem?.badge}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* 3. Live Card Showcase & Interactive Simulator for the Selected Slot */}
        <div className="rounded-2xl border border-cyan-200 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 p-5 text-white shadow-lg space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-bold text-cyan-300">
                Slot {activeSlotIdx + 1} লাইভ ইন্টারঅ্যাক্টিভ প্রিভিউ
              </span>
              <span className="text-[11px] text-slate-400">
                ({DESK_BUDDY_CATALOG.find((c) => c.id === selectedSlot.id)?.bnTitle})
              </span>
            </div>

            {/* Quick Testing Toggles */}
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => setTestTyping((p) => !p)}
                className={`px-2.5 py-1 rounded-lg font-bold border transition-all ${
                  testTyping
                    ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                    : 'border-white/20 text-slate-400 hover:text-white'
                }`}
              >
                {testTyping ? '⌨️ টাইপিং সিমুলেশন চালু' : '⏸️ টাইপিং বন্ধ (Idle)'}
              </button>

              <button
                type="button"
                onClick={() => {
                  setTestZone((prev) =>
                    prev === 'left' ? 'center' : prev === 'center' ? 'right' : 'left'
                  );
                }}
                className="px-2.5 py-1 rounded-lg font-bold border border-white/20 text-slate-300 hover:text-white"
              >
                হাত/দৃষ্টি: {testZone === 'left' ? 'বামে' : testZone === 'right' ? 'ডানে' : 'মাঝে'}
              </button>
            </div>
          </div>

          {/* Centered Large Visual Rendering Stage */}
          <div className="relative min-h-[140px] flex flex-col items-center justify-center p-4">
            <div className="relative">
              <DeskBuddyRenderer
                buddyId={selectedSlot.id}
                sizePx={100}
                widthPx={Math.max(
                  130,
                  Math.round(
                    100 *
                      ((sugCfg.buddyWidthPx ?? 92) /
                        Math.max(28, sugCfg.buddyHeightPx ?? 48))
                  )
                )}
                primaryColor={selectedSlot.primaryColor}
                outfit={selectedSlot.outfit}
                outfitColor={selectedSlot.outfitColor}
                hatEnabled={selectedSlot.hatEnabled}
                hat={selectedSlot.hat}
                hatColor={selectedSlot.hatColor}
                glassesEnabled={selectedSlot.glassesEnabled}
                glassesStyle={selectedSlot.glassesStyle}
                glassesColor={selectedSlot.glassesColor}
                isTyping={testTyping}
                typingSpeedCps={testTyping ? 4 : 0}
                typingZone={testZone}
                idleSubState={testIdle}
                functionalReaction={testReaction}
                activeActivity={previewActivity}
                animationSpeed={sugCfg.buddyAnimationSpeed ?? 1}
              />
            </div>
          </div>

          {/* Simulator Controls: Test Key Reactions & Idle states */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-white/10 text-xs">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-slate-400 mr-1">কী ফিডব্যাক টেস্ট:</span>
              {(
                [
                  { id: 'enter', label: 'Enter ↵' },
                  { id: 'space', label: 'Space ⎵' },
                  { id: 'backspace', label: 'Backspace ⌫' },
                  { id: 'shift', label: 'Shift ⇧' },
                  { id: 'numpad', label: '123' },
                  { id: 'edit', label: 'Edit ✎' },
                  { id: 'symbol', label: '★ Symbol' },
                ] as const
              ).map((btn) => (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => handleTriggerTestReaction(btn.id)}
                  className="px-2 py-1 rounded-md bg-white/10 hover:bg-white/20 text-slate-200 text-[11px] font-semibold active:scale-95 transition-transform"
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <span className="text-[11px] text-slate-400 mr-1">Idle অবস্থা:</span>
              {(['calm', 'coffee', 'music'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setTestTyping(false);
                    setTestIdle(mode);
                  }}
                  className={`px-2 py-1 rounded-md text-[11px] font-semibold ${
                    !testTyping && testIdle === mode
                      ? 'bg-cyan-500 text-slate-950 font-bold'
                      : 'bg-white/10 hover:bg-white/20 text-slate-300'
                  }`}
                >
                  {mode === 'coffee' ? '☕ কফি' : mode === 'music' ? '🎧 গান' : '😌 শান্ত'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Choose Character for Active Slot */}
        <div className="space-y-3 pt-2">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-600 block">
            বাডি পরিবর্তন করুন (Slot {activeSlotIdx + 1} এর জন্য)
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {DESK_BUDDY_CATALOG.map((cat) => {
              const active = selectedSlot.id === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() =>
                    handleUpdateActiveSlot({
                      id: cat.id,
                      outfitColor: cat.defaultOutfitColor,
                      primaryColor: cat.defaultPrimaryColor,
                      glassesEnabled: Boolean(cat.defaultHasSunglasses),
                    })
                  }
                  className={`p-3.5 rounded-2xl border text-left transition-all relative flex flex-col justify-between ${
                    active
                      ? 'border-cyan-500 bg-cyan-50/50 shadow-sm ring-1 ring-cyan-400'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-2">
                      <span className="px-2 py-0.5 rounded-lg bg-slate-900 text-white text-[9px] font-bold">
                        {cat.badge}
                      </span>
                      {active && (
                        <span className="w-5 h-5 rounded-full bg-cyan-500 text-white flex items-center justify-center text-[10px] font-bold">
                          ✓
                        </span>
                      )}
                    </div>
                    <div className="text-xs font-bold text-slate-900">{cat.bnTitle}</div>
                  </div>

                  <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-center">
                    <DeskBuddyRenderer
                      buddyId={cat.id}
                      sizePx={48}
                      primaryColor={cat.defaultPrimaryColor}
                      outfitColor={cat.defaultOutfitColor}
                      isTyping={false}
                      typingSpeedCps={3}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* 5. Customization Controls for Active Slot (Outfit, Hat, Glasses & Colors) */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
            <Shirt className="w-4 h-4 text-cyan-600" />
            <span>Slot {activeSlotIdx + 1} পোশাক, টুপি ও সানগ্লাস কাস্টমাইজেশন</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Outfit */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
              <span className="text-[11px] font-bold text-slate-700 block">পোশাকের ধরন</span>
              <select
                value={selectedSlot.outfit}
                onChange={(e) =>
                  handleUpdateActiveSlot({ outfit: e.target.value as DeskBuddyOutfit })
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium"
              >
                {OUTFIT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <label className="flex items-center justify-between text-xs text-slate-600 pt-1">
                <span>পোশাকের কালার</span>
                <input
                  type="color"
                  value={selectedSlot.outfitColor || '#7C3AED'}
                  onChange={(e) => handleUpdateActiveSlot({ outfitColor: e.target.value })}
                  className="w-8 h-6 rounded border border-slate-200 cursor-pointer"
                />
              </label>
            </div>

            {/* Hat */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700">টুপি (Hat)</span>
                <button
                  type="button"
                  onClick={() =>
                    handleUpdateActiveSlot({ hatEnabled: !selectedSlot.hatEnabled })
                  }
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                    selectedSlot.hatEnabled ? 'bg-cyan-600 text-white' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {selectedSlot.hatEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <select
                disabled={!selectedSlot.hatEnabled}
                value={selectedSlot.hat}
                onChange={(e) =>
                  handleUpdateActiveSlot({ hat: e.target.value as DeskBuddyAccessory })
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium disabled:opacity-50"
              >
                {HAT_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <label className="flex items-center justify-between text-xs text-slate-600 pt-1">
                <span>টুপির কালার</span>
                <input
                  type="color"
                  disabled={!selectedSlot.hatEnabled}
                  value={selectedSlot.hatColor || '#F59E0B'}
                  onChange={(e) => handleUpdateActiveSlot({ hatColor: e.target.value })}
                  className="w-8 h-6 rounded border border-slate-200 cursor-pointer disabled:opacity-50"
                />
              </label>
            </div>

            {/* Glasses */}
            <div className="bg-white rounded-xl border border-slate-200 p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700">চশমা / সানগ্লাস</span>
                <button
                  type="button"
                  onClick={() =>
                    handleUpdateActiveSlot({ glassesEnabled: !selectedSlot.glassesEnabled })
                  }
                  className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                    selectedSlot.glassesEnabled
                      ? 'bg-cyan-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {selectedSlot.glassesEnabled ? 'ON' : 'OFF'}
                </button>
              </div>
              <select
                disabled={!selectedSlot.glassesEnabled}
                value={selectedSlot.glassesStyle || 'cool_shades'}
                onChange={(e) =>
                  handleUpdateActiveSlot({
                    glassesStyle: e.target.value as DeskBuddyGlassesStyle,
                  })
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium disabled:opacity-50"
              >
                {GLASSES_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <label className="flex items-center justify-between text-xs text-slate-600 pt-1">
                <span>চশমার কালার</span>
                <input
                  type="color"
                  disabled={!selectedSlot.glassesEnabled}
                  value={selectedSlot.glassesColor || '#0F172A'}
                  onChange={(e) => handleUpdateActiveSlot({ glassesColor: e.target.value })}
                  className="w-8 h-6 rounded border border-slate-200 cursor-pointer disabled:opacity-50"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* 6. Buddy Extra Activity Section (37 Activities, Interval, Random duration) */}
      <div className="bg-indigo-50/45 border border-indigo-200 rounded-3xl p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <span>🎭 Buddy Extra Activity Section</span>
              <span className="px-2 py-0.5 rounded-lg bg-indigo-100 text-indigo-700 text-[10px] font-bold">
                {selectedActivities.length} টি সিলেক্টেড
              </span>
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700">Extra Activity</span>
            <button
              type="button"
              role="switch"
              aria-checked={sugCfg.buddyExtraActivitiesEnabled !== false}
              onClick={() =>
                updateSugCfg({
                  buddyExtraActivitiesEnabled: !(sugCfg.buddyExtraActivitiesEnabled !== false),
                })
              }
              className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full transition-colors ${
                sugCfg.buddyExtraActivitiesEnabled !== false ? 'bg-indigo-600' : 'bg-slate-300'
              }`}
            >
              <span
                className={`inline-block h-5.5 w-5.5 transform rounded-full bg-white shadow transition-transform ${
                  sugCfg.buddyExtraActivitiesEnabled !== false ? 'translate-x-6.5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Interval & Random Duration Settings */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 bg-slate-50/80 rounded-2xl border border-slate-200 p-4">
          <label className="space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <span>কতক্ষণ পর পর Extra Activity করবে</span>
              <span className="font-mono-tabular text-indigo-700 font-bold">
                {sugCfg.buddyActivityIntervalSec ?? 14} সেকেন্ড পর
              </span>
            </div>
            <input
              type="range"
              min={5}
              max={60}
              step={1}
              value={sugCfg.buddyActivityIntervalSec ?? 14}
              onChange={(e) =>
                updateSugCfg({ buddyActivityIntervalSec: Number(e.target.value) })
              }
              className="w-full accent-indigo-600"
            />
          </label>

          <div className="flex items-center justify-between gap-3 bg-white rounded-xl border border-slate-200 px-4 py-2.5">
            <div className="text-xs font-bold text-slate-800">Random Duration</div>
            <button
              type="button"
              onClick={() =>
                updateSugCfg({
                  buddyRandomActivityDuration: !(sugCfg.buddyRandomActivityDuration !== false),
                })
              }
              className={`px-3 py-1 rounded-lg text-xs font-bold border transition-colors ${
                sugCfg.buddyRandomActivityDuration !== false
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              {sugCfg.buddyRandomActivityDuration !== false ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* 37 Distinct Activities Grid with Search & Select All */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="relative flex-1 max-w-xs">
              <input
                type="text"
                placeholder="অ্যাক্টিভিটি সার্চ করুন..."
                value={activitySearch}
                onChange={(e) => setActivitySearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-1.5 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSelectAllActivities}
                className="px-3 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold transition-colors"
              >
                সবগুলো সিলেক্ট করুন (৩৭)
              </button>
              <button
                type="button"
                onClick={handleClearActivities}
                className="px-3 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold transition-colors"
              >
                ক্লিয়ার
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-[380px] overflow-y-auto pr-1">
            {filteredActivities.map((act) => {
              const isChecked = selectedActivities.includes(act.id);
              return (
                <div
                  key={act.id}
                  className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border transition-all ${
                    isChecked
                      ? 'border-indigo-400 bg-indigo-50/50 shadow-xs'
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <label className="flex items-center gap-2 flex-1 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleToggleActivity(act.id)}
                      className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                    />
                    <span className="text-sm shrink-0">{act.emoji}</span>
                    <span className="text-xs font-medium text-slate-800 leading-snug">
                      {act.bnLabel}
                    </span>
                  </label>

                  {/* Test Now Preview button */}
                  <button
                    type="button"
                    onClick={() => handleTriggerPreviewActivity(act.id)}
                    className="p-1 rounded-lg hover:bg-indigo-100 text-indigo-600 text-[10px] font-bold shrink-0 transition-colors"
                    title="Test activity now"
                  >
                    <Play className="w-3 h-3" />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* 7. Buddy Settings Section (Sliders, Gap, Height, Placement, Positions) */}
      <div className="bg-teal-50/45 border border-teal-200 rounded-3xl p-5 sm:p-6 space-y-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0 shadow-sm">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">Buddy Settings Section</h2>
          </div>
        </div>

        {/* Sound Effects Toggle */}
        <div className="flex items-center justify-between gap-3 bg-slate-50 rounded-2xl border border-slate-200 p-4">
          <div className="flex items-center gap-3">
            {sugCfg.buddySoundEnabled !== false ? (
              <Volume2 className="w-5 h-5 text-cyan-600" />
            ) : (
              <VolumeX className="w-5 h-5 text-slate-400" />
            )}
            <div className="text-xs font-bold text-slate-800">Sound Effects (সাউন্ড ইফেক্ট)</div>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={sugCfg.buddySoundEnabled !== false}
            onClick={() => {
              const nextVal = !(sugCfg.buddySoundEnabled !== false);
              updateSugCfg({
                buddySoundEnabled: nextVal,
                buddySilentMode: !nextVal,
              });
            }}
            className={`relative inline-flex h-7 w-13 shrink-0 items-center rounded-full transition-colors ${
              sugCfg.buddySoundEnabled !== false ? 'bg-cyan-600' : 'bg-slate-300'
            }`}
          >
            <span
              className={`inline-block h-5.5 w-5.5 transform rounded-full bg-white shadow transition-transform ${
                sugCfg.buddySoundEnabled !== false ? 'translate-x-6.5' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Sliders Grid: Speed, Size, Top-Bottom Gap, Desk Bar Height */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Animation Speed */}
          <label className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <span>Animation Speed</span>
              <span className="font-mono-tabular text-cyan-700 font-bold">
                {(sugCfg.buddyAnimationSpeed ?? 1).toFixed(2)}x
              </span>
            </div>
            <input
              type="range"
              min={0.5}
              max={2.5}
              step={0.1}
              value={sugCfg.buddyAnimationSpeed ?? 1}
              onChange={(e) =>
                updateSugCfg({ buddyAnimationSpeed: Number(e.target.value) })
              }
              className="w-full accent-cyan-600"
            />
          </label>

          {/* Buddy Size Scale */}
          <label className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <span>Buddy Size (বাডির স্কেল)</span>
              <span className="font-mono-tabular text-cyan-700 font-bold">
                {(sugCfg.buddySizeScale ?? 1).toFixed(2)}x
              </span>
            </div>
            <input
              type="range"
              min={0.6}
              max={1.8}
              step={0.05}
              value={sugCfg.buddySizeScale ?? 1}
              onChange={(e) =>
                updateSugCfg({ buddySizeScale: Number(e.target.value) })
              }
              className="w-full accent-cyan-600"
            />
          </label>

          {/* Top/Bottom Gap Control */}
          <label className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <span>ডেস্ক বার ও বাডির Top/Bottom Gap</span>
              <span className="font-mono-tabular text-cyan-700 font-bold">
                {sugCfg.buddyOffsetAboveOutlinePx ?? 0} px
              </span>
            </div>
            <input
              type="range"
              min={-8}
              max={24}
              step={1}
              value={sugCfg.buddyOffsetAboveOutlinePx ?? 0}
              onChange={(e) =>
                updateSugCfg({ buddyOffsetAboveOutlinePx: Number(e.target.value) })
              }
              className="w-full accent-cyan-600"
            />
          </label>

          {/* Buddy Width Slider */}
          <label className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <span>Buddy Width (বাডির প্রস্থ)</span>
              <span className="font-mono-tabular text-cyan-700 font-bold">
                {sugCfg.buddyWidthPx ?? 92} px
              </span>
            </div>
            <input
              type="range"
              min={56}
              max={200}
              step={2}
              value={sugCfg.buddyWidthPx ?? 92}
              onChange={(e) =>
                updateSugCfg({ buddyWidthPx: Number(e.target.value) })
              }
              className="w-full accent-cyan-600"
            />
          </label>

          {/* Buddy Height Slider */}
          <label className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
              <span>Buddy Height (বাডির উচ্চতা)</span>
              <span className="font-mono-tabular text-cyan-700 font-bold">
                {sugCfg.buddyHeightPx ?? 48} px
              </span>
            </div>
            <input
              type="range"
              min={28}
              max={110}
              step={2}
              value={sugCfg.buddyHeightPx ?? 48}
              onChange={(e) =>
                updateSugCfg({ buddyHeightPx: Number(e.target.value) })
              }
              className="w-full accent-cyan-600"
            />
          </label>
        </div>

        {/* Position & Placement Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          {/* Position Selector */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-800 block">
              বাডির অবস্থান (Position)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  { id: 'left', label: 'বামে (Left)' },
                  { id: 'center', label: 'মাঝে (Center)' },
                  { id: 'right', label: 'ডানে (Right)' },
                  { id: 'dynamic_random', label: '🎲 টাইপিংয়ে মুভ' },
                ] as Array<{ id: DeskBuddyPosition; label: string }>
              ).map((pos) => {
                const active = sugCfg.buddyPosition === pos.id;
                return (
                  <button
                    key={pos.id}
                    type="button"
                    onClick={() => updateSugCfg({ buddyPosition: pos.id })}
                    className={`py-2 px-2.5 rounded-xl border text-xs font-bold text-center transition-all ${
                      active
                        ? 'border-cyan-600 bg-cyan-50 text-cyan-800 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {pos.label}
                  </button>
                );
              })}
            </div>

            {sugCfg.buddyPosition === 'dynamic_random' && (
              <label className="block pt-2">
                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-700">
                  <span>পজিশন পরিবর্তনের সময়সীমা</span>
                  <span className="font-mono-tabular text-cyan-700 font-bold">
                    {sugCfg.buddyPositionChangeSec ?? 6} সেকেন্ড পর
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={20}
                  step={1}
                  value={sugCfg.buddyPositionChangeSec ?? 6}
                  onChange={(e) =>
                    updateSugCfg({ buddyPositionChangeSec: Number(e.target.value) })
                  }
                  className="w-full accent-cyan-600 mt-1"
                />
              </label>
            )}
          </div>

          {/* Placement Selector */}
          <div className="space-y-2">
            <span className="text-xs font-bold text-slate-800 block">
              বাডির প্লেসমেন্ট (Placement)
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  {
                    id: 'above',
                    label: 'Above Keyboard Border',
                    desc: 'কিবোর্ড আউটলাইনের ঠিক উপরে নিজস্ব ডেস্কে',
                  },
                  {
                    id: 'beside',
                    label: 'Inside Suggestion Bar',
                    desc: 'সাজেশন বারের মধ্যে সুন্দরভাবে বসে থাকবে',
                  },
                ] as Array<{ id: DeskBuddyPlacement; label: string; desc: string }>
              ).map((plc) => {
                const active = sugCfg.buddyPlacement === plc.id;
                return (
                  <button
                    key={plc.id}
                    type="button"
                    onClick={() => updateSugCfg({ buddyPlacement: plc.id })}
                    className={`p-3 rounded-xl border text-left transition-all ${
                      active
                        ? 'border-cyan-600 bg-cyan-50 text-cyan-900 shadow-xs'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                  <div className="text-xs font-bold">{plc.label}</div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
