import { DesignLanguage, OrgConfig } from '../types';

export const DEFAULT_DESIGN_LANGUAGE: DesignLanguage = 'glass';

/**
 * Utility to parse Android/Flutter ARGB color strings (like "0xFFD4AF37")
 * and convert them to standard web hex strings ("#D4AF37").
 */
export const formatColor = (colorStr?: string): string => {
  if (!colorStr) return '';
  
  const cleanStr = colorStr.trim();
  
  if (cleanStr.startsWith('#')) return cleanStr;
  
  if (cleanStr.toUpperCase().startsWith('0X')) {
    if (cleanStr.length === 10) {
      return '#' + cleanStr.slice(4);
    }
    return '#' + cleanStr.slice(2);
  }
  
  if (/^[0-9A-F]{6}$/i.test(cleanStr)) {
    return '#' + cleanStr;
  }
  if (/^[0-9A-F]{8}$/i.test(cleanStr)) {
    return '#' + cleanStr.slice(2);
  }
  
  return cleanStr;
};

/**
 * Adapts a hex color for dark mode while preserving its hue/tint:
 * - 'bg': darkens light backgrounds (e.g. #FFFFFF -> #141414, #EBEDF0 -> #16191F)
 * - 'text': lightens dark text colors (e.g. #1A2332 -> #CBD5E1, #5A6779 -> #BCC6D4)
 */
export const adaptColorForDarkMode = (
  colorStr: string | undefined,
  role: 'bg' | 'text',
  isDarkMode: boolean
): string => {
  if (!colorStr) return '';
  const formatted = formatColor(colorStr);
  if (!isDarkMode) return formatted;

  const hexMatch = formatted.match(/^#([0-9A-F]{3}|[0-9A-F]{6})$/i);
  if (!hexMatch) return formatted;

  let hex = hexMatch[1];
  if (hex.length === 3) {
    hex = hex.split('').map((c) => c + c).join('');
  }

  const r = parseInt(hex.slice(0, 2), 16) / 255;
  const g = parseInt(hex.slice(2, 4), 16) / 255;
  const b = parseInt(hex.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }

  let newL = l;
  let newS = s;

  if (role === 'bg') {
    if (l <= 0.45) return formatted; // already dark
    newL = 0.08 + (1 - l) * 0.14;
    newS = Math.min(s, 0.35);
  } else {
    if (l >= 0.55) return formatted; // already light
    newL = 0.88 - l * 0.18;
    newS = Math.min(s, 0.45);
  }

  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };

  let outR: number, outG: number, outB: number;
  if (newS === 0) {
    outR = outG = outB = newL;
  } else {
    const q = newL < 0.5 ? newL * (1 + newS) : newL + newS - newL * newS;
    const p = 2 * newL - q;
    outR = hue2rgb(p, q, h + 1 / 3);
    outG = hue2rgb(p, q, h);
    outB = hue2rgb(p, q, h - 1 / 3);
  }

  const toHex = (x: number) => Math.round(x * 255).toString(16).padStart(2, '0');
  return `#${toHex(outR)}${toHex(outG)}${toHex(outB)}`;
};

/**
 * Injects dynamic CSS variables into the HTML document based on the organization's config.
 * Supports light and dark modes.
 */
export const applyTheme = (
  themes?: OrgConfig['themes'],
  isDarkMode: boolean = false,
  themePreset?: string,
  designLanguage: DesignLanguage = DEFAULT_DESIGN_LANGUAGE,
  backgroundPattern: string = 'none'
): void => {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-design', designLanguage);
    document.documentElement.setAttribute('data-bg-pattern', backgroundPattern || 'none');
    if (themePreset) {
      document.documentElement.setAttribute('data-theme-preset', themePreset);
    } else {
      document.documentElement.removeAttribute('data-theme-preset');
    }
  }

  const activePalette = isDarkMode ? themes?.dark : themes?.light;
  if (!activePalette) return;

  const styleElement = document.getElementById('dynamic-theme-vars');
  if (!styleElement) return;

  const primary = formatColor(activePalette.primary || '#D4AF37');
  const secondary = formatColor(activePalette.secondary || '#1A2332');
  const accent = formatColor(activePalette.accent || '#ECC951');
  const background = formatColor(activePalette.background || (isDarkMode ? '#1A2332' : '#FAF8F3'));
  const surface = formatColor(activePalette.surface || (isDarkMode ? '#242F3F' : '#FFFFFF'));
  const surfaceVariant = formatColor(activePalette.surfaceVariant || (isDarkMode ? '#2D3847' : '#F5F0E8'));
  const textPrimary = formatColor(activePalette.textPrimary || (isDarkMode ? '#FAF8F3' : '#1A2332'));
  const textSecondary = formatColor(activePalette.textSecondary || (isDarkMode ? '#D4C9B0' : '#5A6779'));
  const textHint = formatColor(activePalette.textHint || '#9CA3AF');
  const textOnPrimary = formatColor(activePalette.textOnPrimary || '#FFFFFF');
  const divider = formatColor(activePalette.divider || (isDarkMode ? '#3D4A5C' : '#E5DCC8'));
  const inputBackground = formatColor(activePalette.inputBackground || (isDarkMode ? '#242F3F' : '#FAF8F3'));
  const inputBorder = formatColor(activePalette.inputBorder || (isDarkMode ? '#3D4A5C' : '#D4C9B0'));
  
  const success = formatColor(activePalette.success || '#4CAF50');
  const error = formatColor(activePalette.error || '#E53935');
  const warning = formatColor(activePalette.warning || '#FFFFB300');
  const info = formatColor(activePalette.info || '#2196F3');
  const herbGreen = formatColor(activePalette.herbGreen || '#8FA883');
  const icon = formatColor(activePalette.icon || primary);
  const buttonPrimary = formatColor(activePalette.buttonPrimary || primary);
  const buttonSecondary = formatColor(activePalette.buttonSecondary || secondary);
  const buttonText = formatColor(activePalette.buttonText || '#FFFFFF');
  const inputFocus = formatColor(activePalette.inputFocus || primary);

  // Dedicated Website Colors (Header, Footer, Hero Overlay)
  const website = themes?.website;
  const headerBackground = formatColor(website?.headerBackground || (isDarkMode ? '#1A2332' : '#FFFFFF'));
  const footerBackground = formatColor(website?.footerBackground || (isDarkMode ? '#1A2332' : '#1A2332'));
  const footerText = formatColor(website?.footerText || '#FAF8F3');
  const heroOverlay = website?.heroOverlay ? formatColor(website.heroOverlay) : 'rgba(0, 0, 0, 0.5)';

  const cssText = `
    :root {
      --color-primary: ${primary};
      --color-secondary: ${secondary};
      --color-accent: ${accent};
      --color-background: ${background};
      --color-surface: ${surface};
      --color-surface-variant: ${surfaceVariant};
      --color-text-primary: ${textPrimary};
      --color-text-secondary: ${textSecondary};
      --color-text-hint: ${textHint};
      --color-text-on-primary: ${textOnPrimary};
      --color-button-primary: ${buttonPrimary};
      --color-button-secondary: ${buttonSecondary};
      --color-button-text: ${buttonText};
      --color-divider: ${divider};
      --color-icon: ${icon};
      --color-input-background: ${inputBackground};
      --color-input-border: ${inputBorder};
      --color-input-focus: ${inputFocus};
      --color-success: ${success};
      --color-error: ${error};
      --color-warning: ${warning};
      --color-info: ${info};
      --color-herb-green: ${herbGreen};
      --color-header-bg: ${headerBackground};
      --color-footer-bg: ${footerBackground};
      --color-footer-text: ${footerText};
      --color-hero-overlay: ${heroOverlay};
      --color-glass-bg: ${isDarkMode ? 'rgba(36, 47, 63, 0.75)' : 'rgba(255, 255, 255, 0.75)'};
      --color-glass-border: ${isDarkMode ? 'rgba(61, 74, 92, 0.4)' : 'rgba(229, 220, 200, 0.4)'};
      --color-glass-shadow: ${isDarkMode ? 'rgba(0, 0, 0, 0.3)' : 'rgba(26, 35, 50, 0.05)'};
    }
  `;

  styleElement.textContent = cssText;
};
