import React from 'react';
import {
  Effect3DType,
  EffectSettings,
  PopupEffectType,
  PressAnimationType,
  PressEffectType,
  TalGolState,
} from '../../types/keyboard';

interface EffectTabProps {
  state: TalGolState;
  onUpdateState: (updater: (prev: TalGolState) => TalGolState) => void;
}

export const EffectTab: React.FC<EffectTabProps> = ({ state, onUpdateState }) => {
  const { effect } = state;

  const updateEffect = (patch: Partial<EffectSettings>) => {
    onUpdateState((prev) => ({
      ...prev,
      effect: { ...prev.effect, ...patch },
    }));
  };

  return (
    <div className="space-y-6">
      {/* 1. Key Press Animations */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Key Press Animations</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Physical motion curve applied to keys when tapped
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {(
            [
              { id: 'bounce', title: 'Crisp Bounce', desc: 'Fast tactile press' },
              { id: 'spring_pop', title: 'Spring Pop', desc: 'Elastic overshoot' },
              { id: 'jelly', title: 'Jelly Squish', desc: 'Soft fluid wobble' },
              { id: 'press_sink', title: 'Mechanical Sink', desc: 'Deep travel click' },
              { id: 'flip_x', title: '3D Flip X', desc: 'Forward tilt snap' },
              { id: 'pulse_zoom', title: 'Pulse Zoom', desc: 'Quick scale flash' },
              { id: 'none', title: 'Static', desc: 'No motion' },
            ] as Array<{ id: PressAnimationType; title: string; desc: string }>
          ).map((item) => {
            const active = (effect.pressAnimation ?? 'bounce') === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => updateEffect({ pressAnimation: item.id })}
                className={`text-left p-3 rounded-xl border transition-all ${
                  active
                    ? 'border-teal-600 bg-teal-50/60'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="text-xs font-bold text-slate-900">{item.title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Touch & Particle Effects */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div>
          <h2 className="text-base font-bold text-slate-900">Touch &amp; Particle Effects</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Visual touch bursts, shockwaves, and sparks radiating on tap
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {(
            [
              { id: 'ripple', title: 'Water Ripple', desc: 'Expanding radial ring' },
              { id: 'glow', title: 'Glow Flash', desc: 'Full keycap luminescence' },
              { id: 'shockwave_ring', title: 'Shockwave Ring', desc: 'Crisp double pulse halo' },
              { id: 'spark', title: 'Spark Burst', desc: '4-way energy sparks' },
              { id: 'confetti_burst', title: 'Color Particles', desc: 'Multi-hue micro burst' },
              { id: 'ink', title: 'Ink Splash', desc: 'High-contrast ink wave' },
              { id: 'laser_cross', title: 'Crosshair Flash', desc: 'Intersecting light lines' },
              { id: 'bounce', title: 'Tactile Shadow', desc: 'Subtle depth flash' },
              { id: 'none', title: 'None', desc: 'Disabled' },
            ] as Array<{ id: PressEffectType; title: string; desc: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => updateEffect({ pressEffect: item.id })}
              className={`text-left p-3.5 rounded-xl border transition-all ${
                effect.pressEffect === item.id
                  ? 'border-teal-600 bg-teal-50/60'
                  : 'border-slate-200 hover:border-slate-300 bg-white'
              }`}
            >
              <div className="text-sm font-bold text-slate-900">{item.title}</div>
              <div className="text-xs text-slate-500 mt-0.5">{item.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* 3. 3D Keyboard & Keycap Effects */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div>
          <h2 className="text-base font-bold text-slate-900">3D Keycap &amp; Perspective Effects</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Add hardware keycap depth, perspective tilt, isometric blocks, or floating elevation
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {(
            [
              { id: 'none', title: 'Flat 2D', desc: 'Clean planar keys' },
              { id: 'tactile_keycap', title: '3D Tactile Keycap', desc: 'Physical raised bottom lip' },
              { id: 'tilt_perspective', title: '3D Perspective Tilt', desc: 'Tilted keyboard plane' },
              { id: 'floating_elevate', title: '3D Floating Lift', desc: 'Keys rise & cast deep shadow' },
              { id: 'isometric_block', title: 'Isometric 3D Block', desc: 'Sculpted side-wall extrusion' },
              { id: 'flip_card', title: '3D Card Flip', desc: 'Rotational depth snap' },
            ] as Array<{ id: Effect3DType; title: string; desc: string }>
          ).map((item) => {
            const active = (effect.effect3d ?? 'tactile_keycap') === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => updateEffect({ effect3d: item.id })}
                className={`text-left p-3.5 rounded-xl border transition-all ${
                  active
                    ? 'border-teal-600 bg-teal-50/60'
                    : 'border-slate-200 hover:border-slate-300 bg-white'
                }`}
              >
                <div className="text-xs font-bold text-slate-900">{item.title}</div>
                <div className="text-[11px] text-slate-500 mt-0.5">{item.desc}</div>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              3D Keycap Depth ({effect.depth3dPx ?? 4} px)
            </span>
            <input
              type="range"
              min={1}
              max={12}
              value={effect.depth3dPx ?? 4}
              onChange={(e) => updateEffect({ depth3dPx: Number(e.target.value) })}
              className="w-full accent-teal-600"
            />
          </label>
          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              3D Perspective Distance ({effect.perspective3dPx ?? 750} px)
            </span>
            <input
              type="range"
              min={350}
              max={1400}
              step={50}
              value={effect.perspective3dPx ?? 750}
              onChange={(e) => updateEffect({ perspective3dPx: Number(e.target.value) })}
              className="w-full accent-teal-600"
            />
          </label>
        </div>
      </div>

      {/* 4. Key Popup Style, Touch Trail & Voice Wave */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <h2 className="text-base font-bold text-slate-900">
          Popup Styles, Touch Trail &amp; Voice Animation
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">Popup Style</span>
            <select
              value={effect.popupEffect}
              onChange={(e) => updateEffect({ popupEffect: e.target.value as PopupEffectType })}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              <option value="bubble">Floating Bubble</option>
              <option value="slide_up">Slide Up Badge</option>
              <option value="teardrop_3d">3D Teardrop Cap</option>
              <option value="glass_pill">Frosted Glass Card</option>
              <option value="neon_card">Glowing Rim Card</option>
              <option value="none">Disabled</option>
            </select>
          </label>
          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">Popup Color</span>
            <input
              type="color"
              value={effect.popupColor}
              onChange={(e) => updateEffect({ popupColor: e.target.value })}
              className="w-full h-10 rounded-xl border border-slate-200 cursor-pointer"
            />
          </label>
          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              Popup Scale ({effect.popupScale.toFixed(2)}x)
            </span>
            <input
              type="range"
              min={1}
              max={1.6}
              step={0.05}
              value={effect.popupScale}
              onChange={(e) => updateEffect({ popupScale: Number(e.target.value) })}
              className="w-full accent-teal-600 mt-2"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 items-center">
          <button
            type="button"
            onClick={() => updateEffect({ swipeTrailEnabled: !effect.swipeTrailEnabled })}
            className={`px-3.5 py-2.5 rounded-xl border text-xs font-semibold flex items-center justify-between ${
              effect.swipeTrailEnabled
                ? 'border-teal-600 bg-teal-50 text-teal-800'
                : 'border-slate-200 bg-white text-slate-700'
            }`}
          >
            <span>Touch Trail</span>
            <span>{effect.swipeTrailEnabled ? 'ON' : 'OFF'}</span>
          </button>

          <label>
            <span className="text-[11px] text-slate-600 block mb-1">Trail Style</span>
            <select
              value={effect.swipeTrailStyle ?? 'glow_line'}
              onChange={(e) =>
                updateEffect({
                  swipeTrailStyle: e.target.value as EffectSettings['swipeTrailStyle'],
                })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
            >
              <option value="glow_line">Glow Line</option>
              <option value="spark_dots">Spark Dots</option>
              <option value="ribbon">Smooth Ribbon</option>
            </select>
          </label>

          <label>
            <span className="text-[11px] text-slate-600 block mb-1">Trail Color</span>
            <input
              type="color"
              value={effect.swipeTrailColor}
              onChange={(e) => updateEffect({ swipeTrailColor: e.target.value })}
              className="w-full h-9 rounded-xl border border-slate-200 cursor-pointer"
            />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              Effect Duration ({effect.animationDurationMs} ms)
            </span>
            <input
              type="range"
              min={80}
              max={420}
              step={10}
              value={effect.animationDurationMs}
              onChange={(e) => updateEffect({ animationDurationMs: Number(e.target.value) })}
              className="w-full accent-teal-600"
            />
          </label>

          <label>
            <span className="text-xs font-medium text-slate-700 block mb-1">
              Suggestion Bar Voice Wave Style
            </span>
            <select
              value={effect.voiceWaveStyle}
              onChange={(e) =>
                updateEffect({ voiceWaveStyle: e.target.value as EffectSettings['voiceWaveStyle'] })
              }
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm"
            >
              <option value="bars">Equalizer Bars</option>
              <option value="pulse">Pulse Glow</option>
              <option value="ribbon">Wave Ribbon</option>
            </select>
          </label>
        </div>
      </div>
    </div>
  );
};
