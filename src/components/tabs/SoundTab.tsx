import React, { useRef, useState } from 'react';
import { Play, Trash2, Upload, Volume2, VolumeX } from 'lucide-react';
import { BuiltInSoundProfile, CustomSoundAsset, KeyboardLayout, TalGolState } from '../../types/keyboard';
import { playBuiltInSound, playCustomAudioAsset } from '../../utils/soundEngine';
import { fileToDataUrl } from '../../utils/storage';

interface SoundTabProps {
  state: TalGolState;
  activePreviewLayoutId: string;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

const BUILTIN_PROFILES: Array<{ id: BuiltInSoundProfile; label: string }> = [
  { id: 'mechanical', label: 'Mechanical Click' },
  { id: 'membrane', label: 'Soft Membrane' },
  { id: 'typewriter', label: 'Classic Typewriter' },
  { id: 'water', label: 'Water Drop' },
  { id: 'pop', label: 'Soft Pop' },
  { id: 'silent', label: 'Silent' },
];

export const SoundTab: React.FC<SoundTabProps> = ({
  state,
  activePreviewLayoutId,
  onUpdateState,
}) => {
  const { sound } = state;
  const activeLayout: KeyboardLayout =
    state.layouts.find((l) => l.id === activePreviewLayoutId) || state.layouts[0];

  const [selectedKeyId, setSelectedKeyId] = useState<string>(
    activeLayout.rows[0]?.keys[0]?.id || ''
  );
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  const updateSound = (patch: Partial<typeof sound>) => {
    onUpdateState((prev) => ({
      ...prev,
      sound: { ...prev.sound, ...patch },
    }));
  };

  const handleUploadSoundFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const added: CustomSoundAsset[] = [];
    for (const file of Array.from(files)) {
      const dataUrl = await fileToDataUrl(file);
      added.push({
        id: `snd-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: file.name,
        mimeType: file.type || 'audio/mpeg',
        dataUrl,
      });
    }

    onUpdateState((prev) => ({
      ...prev,
      customSounds: [...prev.customSounds, ...added],
    }));
    e.target.value = '';
  };

  const assignSoundToKey = (keyId: string, soundId: string) => {
    const nextMap = { ...sound.perKeySoundIds };
    if (!soundId) {
      delete nextMap[keyId];
    } else {
      nextMap[keyId] = soundId;
    }
    updateSound({ perKeySoundIds: nextMap });
  };

  const testSoundById = (soundId: string) => {
    const vol = sound.volume / 100;
    const custom = state.customSounds.find((s) => s.id === soundId);
    if (custom) {
      playCustomAudioAsset(custom, vol);
      return;
    }
    if (BUILTIN_PROFILES.some((p) => p.id === soundId)) {
      playBuiltInSound(soundId as BuiltInSoundProfile, vol);
      return;
    }
    playBuiltInSound(sound.defaultProfile, vol);
  };

  const allKeys = activeLayout.rows.flatMap((r) => r.keys);
  const selectedKey = allKeys.find((k) => k.id === selectedKeyId) || allKeys[0];

  return (
    <div className="space-y-6">
      {/* Master Volume & Default Sound Profile */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-700 flex items-center justify-center">
              {sound.enabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900">Key Sound &amp; Volume Control</h2>
              <p className="text-xs text-slate-500">
                Adjust typing volume, built-in profiles, and upload MP3 / OGG audio per key
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => updateSound({ enabled: !sound.enabled })}
            className={`w-12 h-7 rounded-full p-1 transition-colors flex items-center shrink-0 ${
              sound.enabled ? 'bg-teal-600 justify-end' : 'bg-slate-300 justify-start'
            }`}
          >
            <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
          </button>
        </div>

        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-700">Master Sound Volume</span>
            <span className="font-mono-tabular font-bold text-teal-700">{sound.volume}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={sound.volume}
            onChange={(e) => updateSound({ volume: Number(e.target.value) })}
            className="w-full accent-teal-600"
          />
        </div>

        <div>
          <span className="text-xs font-semibold text-slate-700 block mb-2">
            Default Key Sound Profile
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {BUILTIN_PROFILES.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  updateSound({ defaultProfile: p.id });
                  playBuiltInSound(p.id, sound.volume / 100);
                }}
                className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold text-left flex items-center justify-between ${
                  sound.defaultProfile === p.id
                    ? 'border-teal-600 bg-teal-50 text-teal-800'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>{p.label}</span>
                <Play className="w-3 h-3 opacity-60" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Custom MP3 / OGG / WAV Audio Library */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">Custom Audio Files (MP3, OGG, WAV)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Upload audio clips and assign unique sounds to individual keys
            </p>
          </div>
          <button
            type="button"
            onClick={() => audioInputRef.current?.click()}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload MP3 / OGG
          </button>
          <input
            ref={audioInputRef}
            type="file"
            accept=".mp3,.ogg,.wav,audio/mpeg,audio/ogg,audio/wav"
            multiple
            onChange={handleUploadSoundFile}
            className="hidden"
          />
        </div>

        {state.customSounds.length === 0 ? (
          <div className="py-6 text-center border border-dashed border-slate-200 rounded-xl text-xs text-slate-500">
            No custom MP3 or OGG files uploaded yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
            {state.customSounds.map((asset) => (
              <div key={asset.id} className="px-4 py-2.5 flex items-center justify-between gap-3 bg-white">
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 truncate">{asset.name}</div>
                  <div className="text-[11px] text-slate-400">{asset.mimeType}</div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => playCustomAudioAsset(asset, sound.volume / 100)}
                    className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700"
                    title="Preview sound"
                  >
                    <Play className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateState((prev) => ({
                        ...prev,
                        customSounds: prev.customSounds.filter((s) => s.id !== asset.id),
                      }))
                    }
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600"
                    title="Remove file"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Per-Key Sound Assignment */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Assign Sound Per Key ({activeLayout.name})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Tap any key to give it a distinct MP3, OGG, or synthesized sound effect
          </p>
        </div>

        <div className="bg-slate-900 rounded-2xl p-3 space-y-1.5">
          {activeLayout.rows.map((row) => (
            <div key={row.id} className="flex gap-1">
              {row.keys.map((k) => {
                const active = selectedKey?.id === k.id;
                const hasCustom = Boolean(sound.perKeySoundIds[k.id]);
                return (
                  <button
                    key={k.id}
                    type="button"
                    onClick={() => {
                      setSelectedKeyId(k.id);
                      testSoundById(sound.perKeySoundIds[k.id] || '');
                    }}
                    style={{ flex: `${k.width ?? 1} 1 0%` }}
                    className={`h-9 rounded-lg text-xs font-semibold transition-all truncate px-1 ${
                      active
                        ? 'bg-teal-600 text-white ring-2 ring-teal-300'
                        : hasCustom
                        ? 'bg-amber-600/80 text-white'
                        : 'bg-slate-700 text-slate-200 hover:bg-slate-600'
                    }`}
                  >
                    {k.label || k.singlePress}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        {selectedKey && (
          <div className="flex flex-wrap items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl p-4">
            <div className="text-xs font-bold text-slate-900">
              Key &ldquo;{selectedKey.label}&rdquo;:
            </div>
            <select
              value={sound.perKeySoundIds[selectedKey.id] ?? ''}
              onChange={(e) => {
                assignSoundToKey(selectedKey.id, e.target.value);
                testSoundById(e.target.value);
              }}
              className="flex-1 min-w-[200px] rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold"
            >
              <option value="">Default ({sound.defaultProfile})</option>
              {BUILTIN_PROFILES.map((p) => (
                <option key={p.id} value={p.id}>
                  Preset: {p.label}
                </option>
              ))}
              {state.customSounds.map((cs) => (
                <option key={cs.id} value={cs.id}>
                  Audio File: {cs.name}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => testSoundById(sound.perKeySoundIds[selectedKey.id] || '')}
              className="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold flex items-center gap-1.5"
            >
              <Play className="w-3.5 h-3.5" />
              Test Key
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
