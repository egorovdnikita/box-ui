/** The six `Style` variants of the `Icon` collection in Foundation – Core. */
export type IconStyle = 'bold' | 'bold-duotone' | 'broken' | 'line-duotone' | 'linear' | 'outline';

export const ICON_STYLES: IconStyle[] = ['bold', 'bold-duotone', 'broken', 'line-duotone', 'linear', 'outline'];

/** Human labels, exactly as the modes are named in Figma. */
export const ICON_STYLE_LABELS: Record<IconStyle, string> = {
  bold: 'Bold',
  'bold-duotone': 'Bold Duotone',
  broken: 'Broken',
  'line-duotone': 'Line Duotone',
  linear: 'Linear',
  outline: 'Outline',
};

/**
 * Icon sizes are `size/base/*` from the Responsive collection, so they follow
 * `[data-device]` just like every other size token. A plain number is
 * accepted as an escape hatch and rendered as px.
 */
export type IconSizeToken = 'min' | '3xs' | '2xs' | 'xs' | 's' | 'm' | 'l' | 'xl' | '2xl' | '3xl' | 'max';
export type IconSize = IconSizeToken | number;

export const ICON_SIZES: IconSizeToken[] = ['min', '3xs', '2xs', 'xs', 's', 'm', 'l', 'xl', '2xl', '3xl', 'max'];

/** Desktop px value of each size token — for documentation only; the CSS variable is authoritative. */
export const ICON_SIZE_PX: Record<IconSizeToken, number> = {
  min: 16,
  '3xs': 20,
  '2xs': 24,
  xs: 28,
  s: 32,
  m: 36,
  l: 40,
  xl: 44,
  '2xl': 48,
  '3xl': 56,
  max: 64,
};

export type IconSet = Record<string, string>;
