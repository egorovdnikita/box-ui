import { useEffect, useMemo, type ReactNode } from 'react';
import { IconStyleProvider, type IconStyle } from '@box-ui/icons';
import type {
  BrandColorMode,
  BrandContrastMode,
  BrandRoundingMode,
  BrandTypeMode,
  SysAppearanceMode,
  SysResponsiveMode,
  SysStateMode,
  SysStatusMode,
  SysThemeMode,
} from '@box-ui/tokens';

/*
 * Mode names come from the Figma modes through the generated `@box-ui/tokens`
 * types, so a mode added or renamed in Figma reaches these props by itself.
 */
export type ThemeMode = SysThemeMode;
export type AccentMode = BrandColorMode;
/** ★ Contrast: `contrast` — светлая насыщенная версия акцента с тёмным текстом. */
export type ContrastMode = BrandContrastMode;
export type RadiusMode = BrandRoundingMode;
export type FontMode = BrandTypeMode;
/** Breakpoints of ❖ Responsive: LG 1440+ (default), MD 1024–1439, SM 768–1023, XS 360–767. */
export type DeviceMode = SysResponsiveMode;
export type StatusMode = SysStatusMode;
export type AppearanceMode = SysAppearanceMode;
export type StateMode = SysStateMode;

export interface BoxUISettings {
  theme?: ThemeMode;
  accent?: AccentMode;
  contrast?: ContrastMode;
  radius?: RadiusMode;
  font?: FontMode;
  device?: DeviceMode;
  /** Sentiment for the Status collection — what `status/*` tokens resolve to. */
  status?: StatusMode;
  /** Fill style for controls — what `control/*` and `state/*` tokens resolve to. */
  appearance?: AppearanceMode;
  /**
   * Forces a control state. Normally left unset: `controls.css` drives this
   * from :hover / :active / :disabled. Pin it to document every state at once.
   */
  state?: StateMode;
  iconStyle?: IconStyle;
}

export interface BoxUIProviderProps extends BoxUISettings {
  /**
   * Where the `data-*` attributes go. `root` writes them on `<html>` so the
   * whole document switches; `local` wraps the children in a `<div>` instead,
   * which lets two themes sit side by side on one page.
   */
  target?: 'root' | 'local';
  className?: string;
  children: ReactNode;
}

/** Figma collection -> the HTML attribute that selects its mode. */
export const MODE_ATTRIBUTES = {
  theme: 'data-theme',
  accent: 'data-accent',
  contrast: 'data-contrast',
  radius: 'data-radius',
  font: 'data-font',
  device: 'data-device',
  status: 'data-status',
  appearance: 'data-appearance',
  state: 'data-state',
  iconStyle: 'data-icon-style',
} as const;

type ModeKey = keyof typeof MODE_ATTRIBUTES;

function attributesFor(settings: BoxUISettings): Record<string, string> {
  const attrs: Record<string, string> = {};
  for (const [key, attribute] of Object.entries(MODE_ATTRIBUTES)) {
    const value = settings[key as ModeKey];
    if (value) attrs[attribute] = value;
  }
  return attrs;
}

/**
 * Applies box-ui modes. Every mode maps to one Figma variable collection:
 * theme -> ❖ Theme, accent -> ★ Color, contrast -> ★ Contrast, radius -> ★ Rounding,
 * font -> ★ Typography, device -> ❖ Responsive, status -> ❖ Status,
 * appearance -> ❖ Appearance, state -> ❖ State, iconStyle -> ★ Icon.
 */
export function BoxUIProvider({ target = 'local', className, children, ...settings }: BoxUIProviderProps) {
  const { theme, accent, contrast, radius, font, device, status, appearance, state, iconStyle } = settings;

  // Memoised on the mode primitives so the effect below can depend on `attrs`
  // itself. It used to depend on `JSON.stringify(attrs)`, which worked but was
  // opaque to both the reader and the exhaustive-deps check.
  const attrs = useMemo(
    () => attributesFor({ theme, accent, contrast, radius, font, device, status, appearance, state, iconStyle }),
    [theme, accent, contrast, radius, font, device, status, appearance, state, iconStyle],
  );

  useEffect(() => {
    if (target !== 'root' || typeof document === 'undefined') return;
    const root = document.documentElement;
    const previous = Object.fromEntries(Object.keys(attrs).map((a) => [a, root.getAttribute(a)]));
    for (const [attribute, value] of Object.entries(attrs)) root.setAttribute(attribute, value);
    return () => {
      for (const [attribute, value] of Object.entries(previous)) {
        if (value === null) root.removeAttribute(attribute);
        else root.setAttribute(attribute, value);
      }
    };
  }, [target, attrs]);

  const content = <IconStyleProvider style={iconStyle ?? 'bold'}>{children}</IconStyleProvider>;

  if (target === 'root') return content;
  return (
    <div className={className} {...attrs}>
      {content}
    </div>
  );
}
