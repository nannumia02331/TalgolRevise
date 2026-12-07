import { KeyboardTheme } from '../types/keyboard';

function extractXmlColor(xml: string, candidates: string[]): string | null {
  for (const name of candidates) {
    const regex = new RegExp(`<color\\s+name=["'][^"']*${name}[^"']*["'][^>]*>([^<]+)<\\/color>`, 'i');
    const match = xml.match(regex);
    if (match?.[1]) {
      const val = match[1].trim();
      if (/^#[0-9a-fA-F]{6,8}$/.test(val)) {
        return val.length === 9 ? `#${val.slice(3)}` : val;
      }
    }
  }
  return null;
}

export function parseExternalPlayStoreTheme(
  rawContent: string,
  fileName: string
): KeyboardTheme | null {
  const baseName = fileName.replace(/\.(json|xml|apk|zip|txt)$/i, '').replace(/[_-]+/g, ' ').trim() || 'Play Store Theme';

  // 1. Try JSON theme format (Gboard / Kika / Facemoji / TalGol compatible JSON)
  try {
    const parsed = JSON.parse(rawContent) as Record<string, unknown>;
    if (parsed && typeof parsed === 'object') {
      if (parsed.keyStyle && parsed.defaultBackground) {
        const t = parsed as unknown as KeyboardTheme;
        return {
          ...t,
          id: `ps-import-${Date.now()}`,
          name: t.name || baseName,
          source: 'playstore',
          perKeyStyles: t.perKeyStyles ?? {},
        };
      }

      // Generic Play Store theme JSON key mapping
      const bg = String(
        parsed.keyboardBackground ||
          parsed.backgroundColor ||
          parsed.background_color ||
          parsed.bgColor ||
          '#0F172A'
      );
      const keyBg = String(
        parsed.keyBackground || parsed.keyColor || parsed.key_bg || '#1E293B'
      );
      const keyText = String(
        parsed.keyTextColor || parsed.textColor || parsed.key_text || '#F8FAFC'
      );
      const accent = String(parsed.accentColor || parsed.accent || '#0D9488');
      const radius = Number(parsed.cornerRadius ?? parsed.keyRadius ?? 9);

      return {
        id: `ps-import-${Date.now()}`,
        name: String(parsed.name || parsed.themeName || baseName),
        source: 'playstore',
        externalPackageId: parsed.packageName ? String(parsed.packageName) : undefined,
        isFavorite: false,
        defaultBackground: {
          type: 'solid',
          solidColor: bg,
          gradientFrom: bg,
          gradientTo: bg,
          gradientAngle: 180,
        },
        perLayoutBackgrounds: {},
        perKeyStyles: {},
        keyStyle: {
          backgroundColor: keyBg,
          textColor: keyText,
          cornerRadius: Number.isFinite(radius) ? radius : 9,
          fontSize: 16,
          shadowColor: '#020617',
          shadowRadius: 4,
          textShadowColor: '#000000',
          textShadowRadius: 0,
          glossy: Boolean(parsed.glossy),
          customCss: '',
        },
        specialKeyBgColor: accent,
        specialKeyTextColor: '#FFFFFF',
        accentColor: accent,
        suggestionBar: {
          backgroundColor: bg,
          textColor: keyText,
          animation: 'none',
          iconStyle: 'minimal',
          mediaType: 'none',
        },
      };
    }
  } catch {
    // Not JSON, check Android XML / APK manifest text below
  }

  // 2. Android colors.xml / theme XML resource parser
  if (rawContent.includes('<color') || rawContent.includes('<resources')) {
    const bg = extractXmlColor(rawContent, ['keyboard_bg', 'background', 'bg_color', 'primary_dark']) || '#111827';
    const keyBg = extractXmlColor(rawContent, ['key_bg', 'key_background', 'button_bg', 'surface']) || '#1F2937';
    const keyText = extractXmlColor(rawContent, ['key_text', 'text_color', 'foreground']) || '#F9FAFB';
    const accent = extractXmlColor(rawContent, ['accent', 'colorAccent', 'highlight']) || '#0D9488';

    return {
      id: `ps-xml-${Date.now()}`,
      name: baseName,
      source: 'playstore',
      externalPackageId: `external.xml.${baseName.toLowerCase().replace(/\s+/g, '.')}`,
      isFavorite: false,
      defaultBackground: {
        type: 'solid',
        solidColor: bg,
        gradientFrom: bg,
        gradientTo: bg,
        gradientAngle: 180,
      },
      perLayoutBackgrounds: {},
      perKeyStyles: {},
      keyStyle: {
        backgroundColor: keyBg,
        textColor: keyText,
        cornerRadius: 8,
        fontSize: 16,
        shadowColor: '#000000',
        shadowRadius: 4,
        textShadowColor: '#000000',
        textShadowRadius: 0,
        glossy: false,
        customCss: '',
      },
      specialKeyBgColor: accent,
      specialKeyTextColor: '#FFFFFF',
      accentColor: accent,
      suggestionBar: {
        backgroundColor: bg,
        textColor: keyText,
        animation: 'none',
        iconStyle: 'minimal',
        mediaType: 'none',
      },
    };
  }

  // 3. Binary/APK package fallback adapter based on package filename/bytes
  if (fileName.toLowerCase().endsWith('.apk') || fileName.toLowerCase().endsWith('.zip')) {
    let hash = 0;
    for (let i = 0; i < Math.min(rawContent.length, 400); i++) {
      hash = (hash * 31 + rawContent.charCodeAt(i)) % 360;
    }
    const hue = Math.abs(hash);
    return {
      id: `ps-apk-${Date.now()}`,
      name: `${baseName} (APK Bridge)`,
      source: 'playstore',
      externalPackageId: `apk.bridge.${baseName.toLowerCase().replace(/\s+/g, '.')}`,
      isFavorite: false,
      defaultBackground: {
        type: 'gradient',
        solidColor: `hsl(${hue}, 38%, 14%)`,
        gradientFrom: `hsl(${hue}, 42%, 16%)`,
        gradientTo: `hsl(${(hue + 35) % 360}, 45%, 10%)`,
        gradientAngle: 145,
      },
      perLayoutBackgrounds: {},
      perKeyStyles: {},
      keyStyle: {
        backgroundColor: `hsl(${hue}, 28%, 24%)`,
        textColor: '#F8FAFC',
        cornerRadius: 10,
        fontSize: 16,
        shadowColor: '#020617',
        shadowRadius: 4,
        textShadowColor: '#000000',
        textShadowRadius: 0,
        glossy: true,
        keyDepth3dPx: 3,
        keyDepthColor: `hsl(${hue}, 32%, 14%)`,
        customCss: '',
      },
      specialKeyBgColor: `hsl(${hue}, 65%, 42%)`,
      specialKeyTextColor: '#FFFFFF',
      accentColor: `hsl(${hue}, 72%, 52%)`,
      suggestionBar: {
        backgroundColor: `hsl(${hue}, 38%, 11%)`,
        textColor: '#F1F5F9',
        animation: 'shimmer',
        iconStyle: 'duotone',
        mediaType: 'none',
      },
    };
  }

  return null;
}
