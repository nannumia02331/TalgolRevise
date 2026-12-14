import React, { useMemo, useState } from 'react';
import { Check, Delete, Globe, X } from 'lucide-react';
import {
  KeyboardKey,
  KeyboardTheme,
  PandoraAnimatedConfig,
  PandoraParticleEffect,
  TalGolState,
} from '../../types/keyboard';
import { getKeyShapeStylePatch } from '../../utils/keyShapes';
import { KeyIconRenderer } from '../KeyIconRenderer';
import { PandoraAnimatedOverlay } from '../PandoraAnimatedOverlay';
import { ThemeBackgroundLayer } from '../ThemeBackgroundLayer';
import { getThemeVariantKeyOverride, SchemeMotifStickerSvg } from '../ThemeVariantRenderers';
import {
  DewdropClipboardBubbleSvg,
  DewdropEmojiBubbleSvg,
  DewdropGifBubbleSvg,
  DewdropPaletteBubbleSvg,
  DewdropSettingsBubbleSvg,
  DewdropTalGolEmblemSvg,
} from '../SuggestionBarIcons';

interface CompactKeyboardPreviewModalProps {
  open: boolean;
  theme: KeyboardTheme | null;
  particleOverlay?: PandoraParticleEffect;
  alreadyApplied: boolean;
  state: TalGolState;
  activePreviewLayoutId: string;
  onApply: () => void;
  onClose: () => void;
}

export const CompactKeyboardPreviewModal: React.FC<CompactKeyboardPreviewModalProps> = ({
  open,
  theme,
  particleOverlay = 'none',
  alreadyApplied,
  state,
  activePreviewLayoutId,
  onApply,
  onClose,
}) => {
  const [shiftActive, setShiftActive] = useState(false);
  const [lastTappedKeyId, setLastTappedKeyId] = useState<string | null>(null);
  const [popupLabel, setPopupLabel] = useState<string | null>(null);
  const [typingNonce, setTypingNonce] = useState(0);
  const [selectedTestLayoutId, setSelectedTestLayoutId] = useState(activePreviewLayoutId);

  const testLayout = useMemo(() => {
    return (
      state.layouts.find((l) => l.id === selectedTestLayoutId) ||
      state.layouts.find((l) => l.id === activePreviewLayoutId) ||
      state.layouts.find((l) => l.id === state.settings.defaultLayouts.main) ||
      state.layouts[0]
    );
  }, [state.layouts, selectedTestLayoutId, activePreviewLayoutId, state.settings.defaultLayouts.main]);

  if (!open || !theme) return null;

  const animConfig: PandoraAnimatedConfig = {
    enabled: particleOverlay !== 'none',
    presetId: theme.id,
    particleOverlay,
    intensity: 82,
    speed: 1.1,
    reactiveBoost: true,
    keyShimmerWave: particleOverlay !== 'none',
    borderPulse: particleOverlay !== 'none',
    autoCycleEnabled: false,
    autoCycleSeconds: 20,
  };

  const depth3d = theme.keyStyle.keyDepth3dPx ?? 0;

  const handleTestKeyTap = (key: KeyboardKey) => {
    setLastTappedKeyId(key.id);
    setTypingNonce((n) => n + 1);
    window.setTimeout(() => {
      setLastTappedKeyId((cur) => (cur === key.id ? null : cur));
    }, 180);

    if (key.role === 'shift') {
      setShiftActive((s) => !s);
      return;
    }
    if (key.role === 'lang') {
      const idx = state.layouts.findIndex((l) => l.id === testLayout.id);
      const next = state.layouts[(idx + 1) % state.layouts.length];
      if (next) setSelectedTestLayoutId(next.id);
      return;
    }

    const out = shiftActive ? key.shiftOutput || key.label : key.singlePress || key.label;
    if (out && key.role !== 'space' && key.role !== 'backspace' && key.role !== 'enter') {
      setPopupLabel(out);
      window.setTimeout(() => {
        setPopupLabel((cur) => (cur === out ? null : cur));
      }, 320);
    }
    if (shiftActive) setShiftActive(false);
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-label={`Keyboard preview for ${theme.name}`}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl flex flex-col items-center gap-3.5"
      >
        {/* Keyboard Only */}
        <div className="w-full relative rounded-2xl overflow-hidden border border-white/25 shadow-[0_24px_60px_rgba(0,0,0,0.6)] select-none">
          <ThemeBackgroundLayer config={theme.defaultBackground} />
          <PandoraAnimatedOverlay config={animConfig} typingBoostNonce={typingNonce} />

          {popupLabel && (
            <div
              className="absolute top-2 left-1/2 -translate-x-1/2 z-30 px-3.5 py-1 rounded-xl font-bold text-base shadow-xl border border-white/40 pointer-events-none"
              style={{
                backgroundColor: theme.accentColor,
                color: '#0F172A',
              }}
            >
              {popupLabel}
            </div>
          )}

          {/* Suggestion Bar (or Dual Glass Bar for Nature Dewdrop Glass) */}
          {theme.themeVariant === 'nature_dewdrop_glass' ||
          theme.recommendedEffect?.keyboardTopShape === 'toolbar_above_suggestion' ? (
            <div className="relative z-10 px-2 pt-2 space-y-1.5">
              <div
                className="h-9 px-2.5 rounded-full flex items-center justify-between border border-white/85 shadow-md"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(255,255,255,0.75) 0%, rgba(186,230,253,0.62) 100%)',
                  backdropFilter: 'blur(12px)',
                }}
              >
                <div className="flex items-center gap-2">
                  <DewdropTalGolEmblemSvg className="w-6 h-6" />
                  <div className="leading-none">
                    <div className="text-xs font-black italic text-blue-700">
                      Tal<span className="text-orange-500 not-italic">Gol</span>
                    </div>
                    <div className="text-[8px] font-bold text-slate-900">Keyboard</div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <DewdropEmojiBubbleSvg className="w-6 h-6" />
                  <DewdropGifBubbleSvg className="w-6 h-6" />
                  <DewdropClipboardBubbleSvg className="w-6 h-6" />
                  <DewdropPaletteBubbleSvg className="w-6 h-6" />
                  <DewdropSettingsBubbleSvg className="w-6 h-6" />
                </div>
              </div>
              <div
                className="h-8 px-2.5 rounded-full flex items-center justify-between text-xs font-bold border border-white/85 shadow-sm"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(224,242,254,0.92) 0%, rgba(125,211,252,0.78) 100%)',
                  color: '#0F172A',
                }}
              >
                <span className="w-5 h-5 rounded-full bg-sky-500/85 text-white flex items-center justify-center text-[10px]">
                  &gt;
                </span>
                <span>বাংলা &nbsp;|&nbsp; ভালো &nbsp;|&nbsp; সুন্দর &nbsp;|&nbsp; সবাই</span>
                <span className="w-5 h-5 rounded-full bg-sky-500/85 text-white flex items-center justify-center text-[10px]">
                  v
                </span>
              </div>
            </div>
          ) : (
            <div
              className="relative z-10 h-9 px-3 flex items-center justify-between gap-2 text-xs font-medium border-b border-white/10"
              style={{
                backgroundColor: theme.suggestionBar.backgroundColor,
                color: theme.suggestionBar.textColor,
              }}
            >
              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
                {['বাংলা', 'TalGol', 'ধন্যবাদ', 'সুন্দর'].map((word) => (
                  <span key={word} className="px-2 py-0.5 whitespace-nowrap shrink-0">
                    {word}
                  </span>
                ))}
              </div>
              <Delete className="w-3.5 h-3.5 opacity-80 shrink-0" />
            </div>
          )}

          {/* Interactive Keys Grid */}
          <div
            className="relative z-10 p-2 space-y-1.5"
            style={{
              paddingLeft: `${state.size.borderKeyGapLeftPx ?? 6}px`,
              paddingRight: `${state.size.borderKeyGapRightPx ?? 6}px`,
              paddingTop: `${state.size.borderKeyGapTopPx ?? 8}px`,
              paddingBottom: `${state.size.borderKeyGapBottomPx ?? 10}px`,
            }}
          >
            {testLayout.rows.map((row, rIdx) => (
              <div
                key={row.id}
                className="flex items-center w-full"
                style={{ gap: `${row.horizontalGap ?? state.size.horizontalGapPx}px` }}
              >
                {row.keys.map((key, kIdx) => {
                  const isSpecial = key.role && key.role !== 'char';
                  const isEnter = key.role === 'enter';
                  const isPressed = lastTappedKeyId === key.id;
                  const shapePatch = getKeyShapeStylePatch(
                    theme.keyShape,
                    theme.keyStyle,
                    theme.accentColor,
                    key,
                    isPressed
                  );
                  const variant = getThemeVariantKeyOverride(
                    theme,
                    key,
                    rIdx,
                    kIdx,
                    row.keys.length,
                    false,
                    false
                  );

                  const bg = isEnter
                    ? theme.accentColor
                    : isSpecial
                    ? theme.specialKeyBgColor
                    : theme.keyStyle.backgroundColor;
                  const fg = isEnter
                    ? '#FFFFFF'
                    : isSpecial
                    ? theme.specialKeyTextColor
                    : theme.keyStyle.textColor;

                  const useGrad = !isEnter && !isSpecial && theme.keyStyle.useGradient;
                  const backgroundCss = useGrad
                    ? `linear-gradient(${theme.keyStyle.gradientAngle ?? 150}deg, ${
                        theme.keyStyle.gradientFrom || bg
                      }, ${theme.keyStyle.gradientTo || bg})`
                    : undefined;

                  return (
                    <button
                      key={key.id}
                      type="button"
                      onClick={() => handleTestKeyTap(key)}
                      style={{
                        flex: `${key.width ?? 1} 1 0%`,
                        height: `${Math.max(40, state.size.rowHeightPx)}px`,
                        backgroundColor: backgroundCss ? undefined : bg,
                        backgroundImage: backgroundCss,
                        color: fg,
                        borderRadius: shapePatch.borderRadius,
                        clipPath: shapePatch.clipPath,
                        border: theme.keyStyle.borderWidth
                          ? `${theme.keyStyle.borderWidth}px solid ${
                              theme.keyStyle.borderColor || 'rgba(255,255,255,0.22)'
                            }`
                          : undefined,
                        backdropFilter: theme.keyStyle.backdropBlurPx
                          ? `blur(${theme.keyStyle.backdropBlurPx}px)`
                          : undefined,
                        boxShadow: depth3d
                          ? `0 ${depth3d}px 0 ${theme.keyStyle.keyDepthColor || '#0F172A'}, 0 4px ${
                              theme.keyStyle.shadowRadius
                            }px ${theme.keyStyle.shadowColor}`
                          : `0 2px ${theme.keyStyle.shadowRadius}px ${theme.keyStyle.shadowColor}`,
                        transform: isPressed ? 'scale(0.94) translateY(2px)' : undefined,
                        ...(variant?.stylePatch ?? {}),
                      }}
                      className="relative flex items-center justify-center px-1 text-sm font-semibold transition-transform active:scale-95 overflow-hidden select-none"
                    >
                      {variant?.stickerVariant && variant?.stickerRole ? (
                        <SchemeMotifStickerSvg
                          variant={variant.stickerVariant}
                          role={variant.stickerRole}
                          className={variant.stickerRole === 'space' ? 'w-14 h-5' : 'w-6 h-6'}
                        />
                      ) : variant?.isNeonSpacebar ? (
                        <span className="w-10 h-[2px] rounded-full bg-white/40 block" />
                      ) : (
                        <>
                          {(key.iconName || key.iconData || key.iconStyleId) &&
                            key.iconScale === 'full_cover' && (
                              <span className="absolute inset-0 z-[5] w-full h-full flex items-center justify-center pointer-events-none overflow-hidden">
                                <KeyIconRenderer
                                  iconFormat={key.iconFormat}
                                  iconStyleId={key.iconStyleId}
                                  iconName={key.iconName}
                                  iconData={key.iconData}
                                  iconScale={key.iconScale}
                                  iconOffsetX={key.iconOffsetX}
                                  iconOffsetY={key.iconOffsetY}
                                  iconAlpha={key.iconAlpha}
                                  className="w-full h-full"
                                />
                              </span>
                            )}
                          <span className="relative z-10 flex items-center justify-center gap-1 truncate">
                            {(key.iconName || key.iconData || key.iconStyleId) &&
                              key.iconScale !== 'full_cover' && (
                                <KeyIconRenderer
                                  iconFormat={key.iconFormat}
                                  iconStyleId={key.iconStyleId}
                                  iconName={key.iconName}
                                  iconData={key.iconData}
                                  iconScale={key.iconScale}
                                  iconOffsetX={key.iconOffsetX}
                                  iconOffsetY={key.iconOffsetY}
                                  iconAlpha={key.iconAlpha}
                                  className="w-4 h-4 shrink-0"
                                />
                              )}
                            {key.role === 'lang' && !key.iconName && !key.iconData ? (
                              <Globe className="w-4 h-4" />
                            ) : (
                              <span className="truncate">
                                {shiftActive && (key.shiftLabel || key.shiftOutput)
                                  ? key.shiftLabel || key.shiftOutput
                                  : key.label}
                              </span>
                            )}
                          </span>
                        </>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Apply Button Directly Below Keyboard */}
        <div className="flex items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onApply}
            className="min-h-[44px] px-7 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm inline-flex items-center gap-2 shadow-xl transition-colors"
          >
            <Check className="w-4 h-4" />
            {alreadyApplied ? 'Applied' : 'Apply'}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close preview"
            className="min-h-[44px] px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-sm inline-flex items-center gap-1.5 border border-white/20 transition-colors"
          >
            <X className="w-4 h-4" />
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
