import React, { useState } from 'react';
import {
  BatteryCharging,
  Check,
  Coins,
  Lock,
  Palette,
  ShoppingBag,
  Sparkles,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DEFAULT_SUGGESTION_BAR_CONFIG } from '../../data/defaultData';
import {
  DeskBuddyAccessory,
  DeskBuddyAction,
  DeskBuddyAnimationPreset,
  DeskBuddyExtraAccessory,
  DeskBuddyId,
  DeskBuddyMood,
  DeskBuddyOutfit,
  DeskBuddyPosition,
  DeskBuddySlotConfig,
  SuggestionBarConfig,
  TalGolState,
} from '../../types/keyboard';
import { playBuddyReactionSound } from '../../utils/soundEngine';
import {
  BUDDY_META,
  BuddyActionTrigger,
  DeskBuddyWidget,
  FEATURED_24_BUDDY_IDS,
} from '../DeskBuddyWidget';

interface DeskBuddyTabProps {
  state: TalGolState;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

const OUTFIT_OPTIONS: Array<{ id: DeskBuddyOutfit; label: string }> = [
  { id: 'none', label: 'No Outfit' },
  { id: 'hoodie', label: 'Hoodie' },
  { id: 'sweater', label: 'Cozy Sweater' },
  { id: 'cape', label: 'Hero Cape' },
  { id: 'scarf', label: 'Scarf' },
  { id: 'bowtie', label: 'Bowtie' },
  { id: 'vest', label: 'Vest' },
  { id: 'kimono', label: 'Kimono' },
];

const HAT_OPTIONS: Array<{ id: DeskBuddyAccessory; label: string }> = [
  { id: 'none', label: 'No Hat' },
  { id: 'crown', label: 'Golden Crown' },
  { id: 'cap', label: 'Sporty Cap' },
  { id: 'santa_hat', label: 'Santa Hat' },
  { id: 'wizard_hat', label: 'Wizard Hat' },
  { id: 'beret', label: 'Artist Beret' },
  { id: 'bunny_ears', label: 'Bunny Ears' },
  { id: 'halo', label: 'Angel Halo' },
];

const EXTRA_ACCESSORIES: Array<{ id: DeskBuddyExtraAccessory; label: string }> = [
  { id: 'none', label: 'None' },
  { id: 'reading_glasses', label: 'Reading Glasses (চশমা)' },
  { id: 'cool_shades', label: 'Cool Shades' },
  { id: 'star_glasses', label: 'Star Glasses' },
  { id: 'headphones', label: 'Headphones' },
  { id: 'magic_wand', label: 'Magic Wand' },
  { id: 'coffee_mug', label: 'Coffee Mug' },
  { id: 'flower_clip', label: 'Flower Clip' },
];

const ANIMATION_PRESETS: Array<{ id: DeskBuddyAnimationPreset; label: string }> = [
  { id: 'auto_smart', label: 'Auto Smart (সব আচরণ)' },
  { id: 'idle_float', label: 'Soft Float' },
  { id: 'happy_dance', label: 'Happy Dance' },
  { id: 'wing_flap', label: 'Wing Flap' },
  { id: 'tail_wag', label: 'Tail Wag' },
  { id: 'zero_g', label: 'Zero-G Astronaut' },
  { id: 'magic_stars', label: 'Magic Stars' },
  { id: 'music_bob', label: 'Music Head-Bob' },
  { id: 'walk_patrol', label: 'Tiny Footsteps' },
  { id: 'goofy_bounce', label: 'Goofy Bounce' },
  { id: 'calm_sit', label: 'Calm Sit' },
  { id: 'reading_glasses', label: 'Reading Mode (চশমা)' },
];

const COLOR_SWATCHES = [
  '#38BDF8',
  '#EC4899',
  '#8B5CF6',
  '#10B981',
  '#F59E0B',
  '#EF4444',
  '#14B8A6',
  '#1E293B',
];

const TYPER_BUDDY_IDS: Array<Exclude<DeskBuddyId, 'none'>> = [
  'gamer_boy',
  'coder_girl',
  'bongo_cat',
];

export const DeskBuddyTab: React.FC<DeskBuddyTabProps> = ({ state, onUpdateState }) => {
  const sugCfg: SuggestionBarConfig = {
    ...DEFAULT_SUGGESTION_BAR_CONFIG,
    ...(state.effect.suggestionBarConfig ?? {}),
  };

  const buddyCount: 1 | 2 | 3 = sugCfg.buddyCount ?? 1;
  const defaultSlots: DeskBuddySlotConfig[] = sugCfg.buddySlots?.length
    ? sugCfg.buddySlots
    : DEFAULT_SUGGESTION_BAR_CONFIG.buddySlots!;

  const slots: DeskBuddySlotConfig[] = [0, 1, 2].map((idx) => ({
    id:
      idx === 0
        ? sugCfg.buddy
        : defaultSlots[idx]?.id ?? (idx === 1 ? 'white_kitten' : 'mini_astronaut'),
    enabled: defaultSlots[idx]?.enabled ?? true,
    outfit:
      idx === 0
        ? sugCfg.buddyOutfit ?? defaultSlots[0]?.outfit ?? 'none'
        : defaultSlots[idx]?.outfit ?? 'none',
    primaryColor:
      idx === 0
        ? sugCfg.buddyColor ?? defaultSlots[0]?.primaryColor ?? '#38BDF8'
        : defaultSlots[idx]?.primaryColor ?? '#EC4899',
    hat:
      idx === 0
        ? sugCfg.buddyAccessory ?? defaultSlots[0]?.hat ?? 'none'
        : defaultSlots[idx]?.hat ?? 'none',
    extraAccessory:
      idx === 0
        ? sugCfg.buddyExtraAccessory ?? defaultSlots[0]?.extraAccessory ?? 'none'
        : defaultSlots[idx]?.extraAccessory ?? 'none',
    animationPreset:
      idx === 0
        ? sugCfg.buddyAnimationPreset ?? defaultSlots[0]?.animationPreset ?? 'auto_smart'
        : defaultSlots[idx]?.animationPreset ?? 'auto_smart',
  }));

  const [editingSlotIdx, setEditingSlotIdx] = useState<0 | 1 | 2>(0);
  const [storeFilter, setStoreFilter] = useState<'all24' | 'unlocked' | 'typers'>('all24');
  const [previewMood, setPreviewMood] = useState<DeskBuddyMood>('calm');
  const [previewTrigger, setPreviewTrigger] = useState<BuddyActionTrigger>({ type: 'none', id: 0 });
  const [notice, setNotice] = useState<string | null>(null);

  const unlockedSet = new Set(
    sugCfg.buddyUnlockedIds ?? DEFAULT_SUGGESTION_BAR_CONFIG.buddyUnlockedIds ?? []
  );
  const coins = sugCfg.buddyStoreCoins ?? 1200;
  const activeSlot = slots[editingSlotIdx] ?? slots[0];

  const flash = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice((c) => (c === msg ? null : c)), 2200);
  };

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

  const updateSlot = (slotIdx: 0 | 1 | 2, patch: Partial<DeskBuddySlotConfig>) => {
    const nextSlots = [...slots];
    nextSlots[slotIdx] = { ...nextSlots[slotIdx], ...patch };
    const topPatch: Partial<SuggestionBarConfig> = { buddySlots: nextSlots };
    if (slotIdx === 0) {
      if (patch.id !== undefined) topPatch.buddy = patch.id;
      if (patch.hat !== undefined) topPatch.buddyAccessory = patch.hat;
      if (patch.outfit !== undefined) topPatch.buddyOutfit = patch.outfit;
      if (patch.primaryColor !== undefined) topPatch.buddyColor = patch.primaryColor;
      if (patch.extraAccessory !== undefined) topPatch.buddyExtraAccessory = patch.extraAccessory;
      if (patch.animationPreset !== undefined) topPatch.buddyAnimationPreset = patch.animationPreset;
    }
    updateSugCfg(topPatch);
  };

  const equipOrUnlockBuddy = (bId: Exclude<DeskBuddyId, 'none'>) => {
    const meta = BUDDY_META[bId];
    if (!unlockedSet.has(bId)) {
      const nextUnlocked = Array.from(new Set([...unlockedSet, bId]));
      const nextCoins = Math.max(0, coins - meta.storePrice);
      const nextSlots = [...slots];
      nextSlots[editingSlotIdx] = { ...nextSlots[editingSlotIdx], id: bId };
      const topPatch: Partial<SuggestionBarConfig> = {
        buddyUnlockedIds: nextUnlocked,
        buddyStoreCoins: nextCoins + 50,
        buddySlots: nextSlots,
      };
      if (editingSlotIdx === 0) topPatch.buddy = bId;
      updateSugCfg(topPatch);
      flash(`Unlocked & Equipped "${meta.bnName}"!`);
      return;
    }
    updateSlot(editingSlotIdx, { id: bId });
    flash(`Slot ${editingSlotIdx + 1}: ${meta.bnName} সেট করা হয়েছে`);
  };

  const unlockAllStore = () => {
    const allIds = [...FEATURED_24_BUDDY_IDS, ...TYPER_BUDDY_IDS];
    updateSugCfg({
      buddyUnlockedIds: Array.from(new Set([...unlockedSet, ...allIds])),
    });
    flash('সব ২৪+ বাডি আনলক করা হয়েছে!');
  };

  const triggerReactionPreview = (
    type: BuddyActionTrigger['type'],
    mood: DeskBuddyMood,
    soundKind?: 'tap' | 'jump' | 'surprised' | 'magic' | 'bye',
    action?: DeskBuddyAction
  ) => {
    setPreviewMood(mood);
    setPreviewTrigger({
      type,
      id: Date.now() + Math.random(),
      xPct: Math.round(18 + Math.random() * 64),
      yPct: 45,
      action,
    });
    if (soundKind) {
      playBuddyReactionSound(soundKind, state.sound, sugCfg.buddySilentMode);
    }
    window.setTimeout(() => setPreviewMood('calm'), 2000);
  };

  const storeList: Array<Exclude<DeskBuddyId, 'none'>> =
    storeFilter === 'typers'
      ? TYPER_BUDDY_IDS
      : storeFilter === 'unlocked'
      ? [...FEATURED_24_BUDDY_IDS, ...TYPER_BUDDY_IDS].filter((id) => unlockedSet.has(id))
      : FEATURED_24_BUDDY_IDS;

  return (
    <div className="space-y-6">
      {/* Live Multi-Buddy Interactive Stage */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold text-teal-700">Desk Buddy Studio</p>
            <h1 className="text-xl font-bold text-slate-900 mt-0.5 text-balance">
              24 Animated Companions, Store &amp; Smart Reactions
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              একসাথে ১–৩টি বাডি রাখুন, পোশাক-টুপি-চশমা পরান এবং টাইপিং অনুযায়ী তাদের আচরণ নিয়ন্ত্রণ করুন
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-bold text-amber-800 flex items-center gap-1.5 font-mono-tabular">
              <Coins className="w-3.5 h-3.5 text-amber-500" />
              <span>{coins}</span>
            </div>
            {sugCfg.buddy !== 'none' ? (
              <button
                type="button"
                onClick={() => updateSugCfg({ buddy: 'none' })}
                className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold"
              >
                Hide Buddies
              </button>
            ) : (
              <button
                type="button"
                onClick={() => updateSugCfg({ buddy: slots[0].id === 'none' ? 'fluffy_chick' : slots[0].id })}
                className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
              >
                Enable Buddies
              </button>
            )}
          </div>
        </div>

        {/* Interactive Stage Preview */}
        <div className="relative rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 p-4 border border-slate-700 overflow-hidden">
          <div className="flex items-center justify-between text-[11px] text-slate-300 mb-3">
            <span>
              Live Desk Buddy Preview ({buddyCount} Active · Position: {sugCfg.buddyPosition})
            </span>
            {notice && (
              <span className="text-teal-300 font-semibold flex items-center gap-1">
                <Check className="w-3 h-3" /> {notice}
              </span>
            )}
          </div>

          <div
            className={`min-h-[82px] rounded-xl bg-slate-950/60 border border-white/10 px-4 flex items-end gap-3 ${
              sugCfg.buddyPosition === 'left'
                ? 'justify-start'
                : sugCfg.buddyPosition === 'center'
                ? 'justify-center'
                : 'justify-end'
            }`}
            style={{
              paddingBottom: `${Math.min(26, sugCfg.buddyOffsetAboveOutlinePx ?? 4)}px`,
            }}
          >
            {sugCfg.buddy === 'none' ||
            slots.slice(0, buddyCount).every((s) => s.id === 'none' || s.enabled === false) ? (
              <div className="w-full text-center py-4 text-xs text-slate-400">
                সব বাডি বর্তমানে অফ আছে। নিচ থেকে অন (ON) বা সিলেক্ট করুন।
              </div>
            ) : (
              slots.slice(0, buddyCount).map((slot, sIdx) => {
                if (slot.id === 'none' || slot.enabled === false) return null;
                return (
                  <div
                    key={`stage-slot-${sIdx}`}
                    onClick={() => setEditingSlotIdx(sIdx as 0 | 1 | 2)}
                    className={`relative rounded-xl p-0.5 transition-all ${
                      editingSlotIdx === sIdx ? 'ring-1 ring-teal-400/70' : ''
                    }`}
                  >
                    <DeskBuddyWidget
                      buddy={slot.id}
                      accessory={slot.hat}
                      outfit={slot.outfit}
                      primaryColor={slot.primaryColor}
                      extraAccessory={slot.extraAccessory}
                      animationPreset={slot.animationPreset}
                      mood={previewMood}
                      moodReactive={sugCfg.buddyMoodReactive}
                      tapReactions={sugCfg.buddyTapReactions}
                      dynamicMotion={sugCfg.buddyDynamicMotion !== false}
                      interactionLevel={sugCfg.buddyInteractionLevel ?? 70}
                      batterySaver={Boolean(sugCfg.buddyBatterySaver)}
                      outsideAlpha={sugCfg.buddyOutsideAlpha ?? 28}
                      scale={sugCfg.buddySizeScale}
                      trigger={previewTrigger}
                      onBuddySound={(kind) =>
                        playBuddyReactionSound(kind, state.sound, sugCfg.buddySilentMode)
                      }
                    />
                  </div>
                );
              })
            )}
          </div>

          {/* Typing Action & 38 Rich Antics -> Buddy Reaction Tester */}
          <div className="mt-3 space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {[
                { label: 'Fly (উড়াউড়ি)', type: 'fly' as const, mood: 'happy' as const, sound: 'tap' as const },
                { label: 'Somersault (ডিগবাজি)', type: 'somersault' as const, mood: 'happy' as const, sound: 'jump' as const },
                { label: 'Pull Curtain (পর্দা টানা)', type: 'curtain_pull' as const, mood: 'excited' as const },
                { label: 'Ink Paint (কালি দিয়ে রং)', type: 'ink_paint' as const, mood: 'happy' as const, sound: 'magic' as const },
                { label: 'Start Typing (Wake Up)', type: 'wake_up' as const, mood: 'wake_up' as const, sound: 'tap' as const },
                { label: 'Backspace (Surprised)', type: 'backspace' as const, mood: 'surprised' as const, sound: 'surprised' as const },
                { label: 'Space (Continuous Tap)', type: 'space' as const, mood: 'happy' as const },
                { label: 'Close KB (Goodbye)', type: 'goodbye' as const, mood: 'goodbye' as const, sound: 'bye' as const },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={() => triggerReactionPreview(btn.type, btn.mood, btn.sound)}
                  className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-teal-500/35 text-slate-100 text-[11px] font-medium transition-colors"
                >
                  {btn.label}
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-white/10">
              <div className="text-[10px] font-semibold text-teal-200/90 mb-1.5">
                মজার মজার আচরণ (ম্যাজিক, ফুল, গান, নাচ, অনুভূতি ও আবহাওয়া টেস্ট করুন):
              </div>
              <div className="flex flex-wrap gap-1">
                {(
                  [
                    { id: 'magic', label: '🪄 ম্যাজিক' },
                    { id: 'scatter_flowers', label: '🌸 ফুল ছড়ানো' },
                    { id: 'water_plants', label: '🌱 গাছে পানি' },
                    { id: 'sing_mic', label: '🎤 গান গাওয়া' },
                    { id: 'play_guitar', label: '🎸 গিটার' },
                    { id: 'play_drums', label: '🥁 ড্রামস' },
                    { id: 'dance', label: '💃 নাচ' },
                    { id: 'whistle', label: '🎶 শিস' },
                    { id: 'dj_wave', label: '🎧 ডিজে' },
                    { id: 'sleep_snore', label: '💤 ঘুম' },
                    { id: 'laugh', label: '😂 হাসি' },
                    { id: 'cry', label: '😢 কান্না' },
                    { id: 'angry', label: '💢 রাগ' },
                    { id: 'shy', label: '☺️ লজ্জা' },
                    { id: 'yawn', label: '🥱 হাই তোলা' },
                    { id: 'sneeze', label: '🤧 হাঁচি' },
                    { id: 'eye_roll', label: '🙄 চোখ ঘোরানো' },
                    { id: 'facepalm', label: '🤦 ফেসপাম' },
                    { id: 'think', label: '🤔 চিন্তা' },
                    { id: 'clap', label: '👏 হাততালি' },
                    { id: 'heart_hands', label: '🫶 হার্ট হ্যান্ডস' },
                    { id: 'butterflies', label: '🦋 প্রজাপতি' },
                    { id: 'rainbow', label: '🌈 রংধনু' },
                    { id: 'confetti', label: '🎉 কনফেত্তি' },
                    { id: 'blow_bubbles', label: '🫧 বাবলস' },
                    { id: 'rain_dance', label: '☔ বৃষ্টিতে নাচ' },
                    { id: 'snowfall', label: '❄️ তুষারপাত' },
                    { id: 'shed_leaves', label: '🍂 পাতা ঝরা' },
                    { id: 'offer_rose', label: '🌹 গোলাপ দেওয়া' },
                    { id: 'welcome_wave', label: '👋 স্বাগতম' },
                    { id: 'read_book', label: '📖 বই পড়া' },
                    { id: 'camera_pose', label: '📸 ক্যামেরা পোজ' },
                    { id: 'gift_box', label: '🎁 উপহার' },
                    { id: 'cook_pot', label: '🍲 রান্না' },
                  ] as Array<{ id: DeskBuddyAction; label: string }>
                ).map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    onClick={() =>
                      triggerReactionPreview(
                        'rich_action',
                        act.id === 'laugh'
                          ? 'laughing'
                          : act.id === 'sleep_snore'
                          ? 'sleepy'
                          : 'happy',
                        act.id === 'magic' ? 'magic' : 'tap',
                        act.id
                      )
                    }
                    className="px-2 py-0.5 rounded bg-slate-800/80 hover:bg-teal-500/40 border border-white/10 text-slate-100 text-[10px] font-medium transition-colors"
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Multiple Buddies (1-3) + Active Slot Selector */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-teal-600" />
            <h2 className="text-sm font-bold text-slate-900">
              Multiple Buddies (একসাথে ১–৩টি বাডি রাখুন)
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
            {([1, 2, 3] as const).map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => {
                  updateSugCfg({ buddyCount: cnt });
                  if (editingSlotIdx >= cnt) setEditingSlotIdx(0);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                  buddyCount === cnt
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cnt} {cnt === 1 ? 'Buddy' : 'Buddies'}
              </button>
            ))}
          </div>
        </div>

        {/* Choose which slot to customize + individual ON/OFF toggles */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {([0, 1, 2] as const).map((sIdx) => {
            const slotInCount = sIdx < buddyCount;
            const slot = slots[sIdx];
            const isSlotOn = slot.enabled !== false;
            const info = slot.id !== 'none' ? BUDDY_META[slot.id] : null;
            const isEditing = editingSlotIdx === sIdx;
            return (
              <div
                key={sIdx}
                role="button"
                tabIndex={slotInCount ? 0 : -1}
                onClick={() => {
                  if (slotInCount) setEditingSlotIdx(sIdx);
                }}
                onKeyDown={(e) => {
                  if (slotInCount && (e.key === 'Enter' || e.key === ' ')) {
                    e.preventDefault();
                    setEditingSlotIdx(sIdx);
                  }
                }}
                className={`p-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                  !slotInCount
                    ? 'opacity-45 bg-slate-50 border-slate-200 cursor-not-allowed'
                    : isEditing
                    ? 'border-teal-600 ring-2 ring-teal-500/20 bg-teal-50/50 cursor-pointer'
                    : 'border-slate-200 hover:border-slate-300 bg-white cursor-pointer'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div
                    className={`w-10 h-9 rounded-lg bg-slate-900 flex items-center justify-center shrink-0 transition-opacity ${
                      isSlotOn ? 'opacity-100' : 'opacity-35'
                    }`}
                  >
                    {info && (
                      <DeskBuddyWidget
                        buddy={slot.id}
                        accessory={slot.hat}
                        outfit={slot.outfit}
                        primaryColor={slot.primaryColor}
                        extraAccessory={slot.extraAccessory}
                        mood="calm"
                        moodReactive={false}
                        tapReactions={false}
                        scale={0.82}
                        compact
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="text-[11px] font-bold text-teal-700">
                      Slot {sIdx + 1} {isEditing ? '· Editing' : ''}
                    </div>
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {info ? info.bnName : 'Empty'}
                    </div>
                  </div>
                </div>

                {slotInCount && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateSlot(sIdx, { enabled: !isSlotOn });
                      flash(`Slot ${sIdx + 1}: ${!isSlotOn ? 'ON' : 'OFF'}`);
                    }}
                    aria-label={`Toggle Buddy Slot ${sIdx + 1}`}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold shrink-0 border transition-colors ${
                      isSlotOn
                        ? 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-slate-200 border-slate-300 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    {isSlotOn ? 'ON' : 'OFF'}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Buddy Store (24 High-Quality Companions + Classic Typers) */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ShoppingBag className="w-4 h-4 text-pink-600" />
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Buddy Store — ২৪টি হাই-কোয়ালিটি বাডি ও কিবোর্ড টাইপার
              </h2>
              <p className="text-xs text-slate-500">
                Slot {editingSlotIdx + 1}-এর জন্য যেকোনো বাডি সংগ্রহ ও সিলেক্ট করুন
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl">
              {(
                [
                  { id: 'all24', label: '24 Buddies' },
                  { id: 'typers', label: 'Key Typers (হাত নাড়ে)' },
                  { id: 'unlocked', label: `Owned (${unlockedSet.size})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStoreFilter(f.id)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    storeFilter === f.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={unlockAllStore}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold whitespace-nowrap"
            >
              Unlock All 24
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {storeList.map((bId) => {
            const info = BUDDY_META[bId];
            const isUnlocked = unlockedSet.has(bId);
            const isEquipped = activeSlot.id === bId;
            return (
              <button
                key={bId}
                type="button"
                onClick={() => equipOrUnlockBuddy(bId)}
                className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between gap-2.5 ${
                  isEquipped
                    ? 'border-teal-600 ring-2 ring-teal-500/20 bg-teal-50/50'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="flex items-start gap-3">
                  {/* Side-by-side reference photo + articulated animated sprite */}
                  <div className="relative w-14 h-14 rounded-xl bg-slate-900/95 flex items-center justify-center shrink-0 overflow-hidden">
                    {info.previewImage ? (
                      <>
                        <img
                          src={info.previewImage}
                          alt={info.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover opacity-25 absolute inset-0"
                        />
                        <div className="relative z-10">
                          <DeskBuddyWidget
                            buddy={bId}
                            accessory={isEquipped ? activeSlot.hat : 'none'}
                            outfit={isEquipped ? activeSlot.outfit : 'none'}
                            primaryColor={isEquipped ? activeSlot.primaryColor : '#38BDF8'}
                            extraAccessory={isEquipped ? activeSlot.extraAccessory : 'none'}
                            mood="calm"
                            moodReactive={false}
                            tapReactions={false}
                            scale={0.95}
                            compact
                          />
                        </div>
                      </>
                    ) : (
                      <DeskBuddyWidget
                        buddy={bId}
                        accessory={isEquipped ? activeSlot.hat : 'none'}
                        mood="calm"
                        moodReactive={false}
                        tapReactions={false}
                        scale={0.95}
                        compact
                      />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <h3 className="text-xs font-bold text-slate-900 truncate">
                        {info.bnName}
                      </h3>
                      {isEquipped ? (
                        <span className="text-[10px] font-bold text-teal-700 shrink-0">
                          Active
                        </span>
                      ) : !isUnlocked ? (
                        <span className="text-[10px] font-bold text-amber-700 flex items-center gap-0.5 shrink-0">
                          <Lock className="w-2.5 h-2.5" /> {info.storePrice}
                        </span>
                      ) : (
                        <span className="text-[10px] font-medium text-slate-400 shrink-0">
                          Owned
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5 leading-snug">
                      {info.subtitle}
                    </p>
                    <p className="text-[10px] font-medium text-teal-700 mt-1">
                      {info.quirk}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Buddy Customization: Outfit, Color, Hat, Accessories & Animation Selector */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-indigo-600" />
          <h2 className="text-base font-bold text-slate-900">
            Buddy Customization — পোশাক, রং, টুপি, চশমা ও অ্যানিমেশন (Slot {editingSlotIdx + 1})
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <label>
            <span className="text-xs font-semibold text-slate-700 block mb-1.5">
              Buddy Outfit (পোশাক)
            </span>
            <select
              value={activeSlot.outfit}
              onChange={(e) => updateSlot(editingSlotIdx, { outfit: e.target.value as DeskBuddyOutfit })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
            >
              {OUTFIT_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="text-xs font-semibold text-slate-700 block mb-1.5">
              Hat / Headgear (টুপি / মুকুট)
            </span>
            <select
              value={activeSlot.hat}
              onChange={(e) => updateSlot(editingSlotIdx, { hat: e.target.value as DeskBuddyAccessory })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
            >
              {HAT_OPTIONS.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="text-xs font-semibold text-slate-700 block mb-1.5">
              Accessories &amp; Glasses (চশমা / আনুষঙ্গিক)
            </span>
            <select
              value={activeSlot.extraAccessory}
              onChange={(e) =>
                updateSlot(editingSlotIdx, {
                  extraAccessory: e.target.value as DeskBuddyExtraAccessory,
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
            >
              {EXTRA_ACCESSORIES.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.label}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span className="text-xs font-semibold text-slate-700 block mb-1.5">
              Animation Selector (অ্যানিমেশন পছন্দ)
            </span>
            <select
              value={activeSlot.animationPreset}
              onChange={(e) =>
                updateSlot(editingSlotIdx, {
                  animationPreset: e.target.value as DeskBuddyAnimationPreset,
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium"
            >
              {ANIMATION_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
          </label>

          <div className="sm:col-span-2">
            <span className="text-xs font-semibold text-slate-700 block mb-1.5">
              Outfit &amp; Accessory Color (রং পরিবর্তন)
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {COLOR_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => updateSlot(editingSlotIdx, { primaryColor: hex })}
                  style={{ backgroundColor: hex }}
                  className={`w-7 h-7 rounded-full border-2 transition-transform ${
                    activeSlot.primaryColor.toLowerCase() === hex.toLowerCase()
                      ? 'border-slate-900 scale-110'
                      : 'border-white shadow-sm'
                  }`}
                  title={hex}
                />
              ))}
              <input
                type="color"
                value={activeSlot.primaryColor}
                onChange={(e) => updateSlot(editingSlotIdx, { primaryColor: e.target.value })}
                className="w-9 h-8 rounded-lg border border-slate-200 cursor-pointer"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Placement, Position, Sliders & Behavior Modes */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-teal-600" />
          <h2 className="text-base font-bold text-slate-900">
            Position, Size, Gap, Outside Alpha &amp; Power Modes
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Buddy Position */}
          <div>
            <span className="text-xs font-semibold text-slate-700 block mb-1.5">
              Buddy Position (অবস্থান)
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'left', label: 'Left' },
                  { id: 'center', label: 'Center' },
                  { id: 'right', label: 'Right' },
                  { id: 'dynamic_random', label: 'Random Move' },
                ] as Array<{ id: DeskBuddyPosition; label: string }>
              ).map((pos) => (
                <button
                  key={pos.id}
                  type="button"
                  onClick={() => updateSugCfg({ buddyPosition: pos.id })}
                  className={`px-2.5 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                    sugCfg.buddyPosition === pos.id
                      ? 'border-teal-600 bg-teal-50 text-teal-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {pos.label}
                </button>
              ))}
            </div>
          </div>

          {/* Placement above/inside bar */}
          <div>
            <span className="text-xs font-semibold text-slate-700 block mb-1.5">
              Buddy Placement (কোথায় থাকবে)
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: 'above' as const, label: 'Above Keyboard Border' },
                { id: 'beside' as const, label: 'Inside Suggestion Bar' },
              ].map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  onClick={() => updateSugCfg({ buddyPlacement: pl.id })}
                  className={`px-3 py-2 rounded-xl border text-xs font-semibold transition-colors ${
                    sugCfg.buddyPlacement === pl.id
                      ? 'border-teal-600 bg-teal-50 text-teal-800'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                  }`}
                >
                  {pl.label}
                </button>
              ))}
            </div>
          </div>

          {/* Buddy Size */}
          <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 block">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-800">Buddy Size (ছোট-বড়)</span>
              <span className="font-mono-tabular font-bold text-teal-700">
                {sugCfg.buddySizeScale.toFixed(2)}x
              </span>
            </div>
            <input
              type="range"
              min={0.6}
              max={1.6}
              step={0.05}
              value={sugCfg.buddySizeScale}
              onChange={(e) => updateSugCfg({ buddySizeScale: Number(e.target.value) })}
              className="w-full accent-teal-600"
            />
          </label>

          {/* Interaction Level */}
          <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 block">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-800">Interaction Level (কত ঘন ঘন অ্যানিমেশন)</span>
              <span className="font-mono-tabular font-bold text-teal-700">
                {sugCfg.buddyInteractionLevel ?? 70}%
              </span>
            </div>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={sugCfg.buddyInteractionLevel ?? 70}
              onChange={(e) => updateSugCfg({ buddyInteractionLevel: Number(e.target.value) })}
              className="w-full accent-teal-600"
            />
          </label>

          {/* Buddy Gap */}
          <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 block">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-800">Buddy Gap (কিবোর্ড বর্ডার থেকে উচ্চতা)</span>
              <span className="font-mono-tabular font-bold text-teal-700">
                {sugCfg.buddyOffsetAboveOutlinePx ?? 4} px
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={48}
              step={1}
              value={sugCfg.buddyOffsetAboveOutlinePx ?? 4}
              onChange={(e) =>
                updateSugCfg({ buddyOffsetAboveOutlinePx: Number(e.target.value) })
              }
              className="w-full accent-teal-600"
            />
          </label>

          {/* Buddy Outside Alpha / Transparency */}
          <label className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 block">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="font-semibold text-slate-800">Buddy Outside (বাইরের অংশের স্বচ্ছতা / Alpha)</span>
              <span className="font-mono-tabular font-bold text-teal-700">
                {sugCfg.buddyOutsideAlpha ?? 28}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={2}
              value={sugCfg.buddyOutsideAlpha ?? 28}
              onChange={(e) => updateSugCfg({ buddyOutsideAlpha: Number(e.target.value) })}
              className="w-full accent-teal-600"
            />
          </label>
        </div>

        {/* Modes: Silent Mode, Battery Saver, Mood Reactive, Tap Reactions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => updateSugCfg({ buddySilentMode: !sugCfg.buddySilentMode })}
            className={`px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
              sugCfg.buddySilentMode
                ? 'border-teal-600 bg-teal-50 text-teal-900'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {sugCfg.buddySilentMode ? (
                <VolumeX className="w-4 h-4 text-teal-700 shrink-0" />
              ) : (
                <Volume2 className="w-4 h-4 text-slate-500 shrink-0" />
              )}
              <div>
                <div className="text-xs font-bold">Silent Mode</div>
                <div className="text-[11px] opacity-75">
                  অ্যানিমেশন চালু থাকবে, কিন্তু বাডির শব্দ থাকবে না
                </div>
              </div>
            </div>
            <span className="text-xs font-bold shrink-0">
              {sugCfg.buddySilentMode ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => updateSugCfg({ buddyBatterySaver: !sugCfg.buddyBatterySaver })}
            className={`px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-colors ${
              sugCfg.buddyBatterySaver
                ? 'border-emerald-600 bg-emerald-50 text-emerald-900'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <BatteryCharging className="w-4 h-4 text-emerald-600 shrink-0" />
              <div>
                <div className="text-xs font-bold">Battery Saver</div>
                <div className="text-[11px] opacity-75">
                  টাইপ না করলে বাড়তি idle অ্যানিমেশন বন্ধ থাকবে
                </div>
              </div>
            </div>
            <span className="text-xs font-bold shrink-0">
              {sugCfg.buddyBatterySaver ? 'ON' : 'OFF'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => updateSugCfg({ buddyMoodReactive: !sugCfg.buddyMoodReactive })}
            className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
              sugCfg.buddyMoodReactive
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <span>Smart Typing Reactions (গতি/ইমোজি/ব্যাকস্পেস)</span>
            <span>{sugCfg.buddyMoodReactive ? 'ON' : 'OFF'}</span>
          </button>

          <button
            type="button"
            onClick={() => updateSugCfg({ buddyTapReactions: !sugCfg.buddyTapReactions })}
            className={`px-4 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
              sugCfg.buddyTapReactions
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <span>Direct Tap Reaction (ট্যাপ করলে আনন্দ ও বার্তা)</span>
            <span>{sugCfg.buddyTapReactions ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
