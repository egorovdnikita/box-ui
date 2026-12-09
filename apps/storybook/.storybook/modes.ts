/**
 * The switchable Figma collections, as one list both halves of Storybook read:
 * preview.tsx declares a global per entry and puts its attribute on `<html>`,
 * manager.tsx draws the "Моды" panel from it.
 *
 * Kept free of package imports — the manager bundle should not pull in the
 * token model or the icon catalogue just to label a few buttons.
 */

export interface ModeControl {
  /** Global name in Storybook. */
  id: string;
  label: string;
  /** The Figma collection, as the file names it. */
  collection: string;
  /** The attribute it is set with, or how it is applied. */
  attribute: string;
  /** Storybook toolbar icon of the page-wide modes. */
  icon?: string;
  /**
   * `main` drives every page and gets its own standard toolbar dropdown.
   * `controls` only reaches a control's own tokens: it has none, the global
   * stays at its default for the token tables, and each component story
   * switches these modes in its own Controls.
   */
  group: 'main' | 'controls';
  items: { value: string; title: string }[];
}

const items = (...pairs: [string, string][]) => pairs.map(([value, title]) => ({ value, title }));

export const MODE_CONTROLS: ModeControl[] = [
  {
    id: 'theme',
    icon: 'mirror',
    label: 'Тема',
    collection: 'System · Theme',
    attribute: 'data-theme',
    group: 'main',
    items: items(['light', 'Light'], ['dark', 'Dark']),
  },
  {
    id: 'accent',
    icon: 'wand',
    label: 'Акцент',
    collection: 'Brand · Color',
    attribute: 'data-accent',
    group: 'main',
    items: items(
      ['indigo', 'Indigo'],
      ['teal', 'Teal'],
      ['lime', 'Lime'],
      ['fuchsia', 'Fuchsia'],
      ['yellow', 'Yellow'],
      ['monochrome', 'Monochrome'],
    ),
  },
  {
    id: 'contrast',
    icon: 'contrast',
    label: 'Контраст',
    collection: 'Brand · Contrast',
    attribute: 'data-contrast',
    group: 'main',
    items: items(['default', 'Default'], ['contrast', 'Contrast']),
  },
  {
    id: 'radius',
    icon: 'circlehollow',
    label: 'Скругление',
    collection: 'Brand · Rounding',
    attribute: 'data-radius',
    group: 'main',
    items: items(['low', 'Low'], ['medium', 'Medium'], ['high', 'High'], ['full', 'Full']),
  },
  {
    id: 'font',
    icon: 'paragraph',
    label: 'Гарнитура',
    collection: 'Brand · Typography',
    attribute: 'data-font',
    group: 'main',
    items: items(
      ['inter', 'Inter'],
      ['inter-display', 'Inter Display'],
      ['inter-tight', 'Inter Tight'],
      ['inter-variable', 'Inter Variable'],
    ),
  },
  {
    id: 'device',
    icon: 'mobile',
    label: 'Устройство',
    collection: 'System · Responsive',
    attribute: 'data-device',
    group: 'main',
    items: items(['lg', 'LG 1440+'], ['md', 'MD 1024–1439'], ['sm', 'SM 768–1023'], ['xs', 'XS 360–767']),
  },
  {
    id: 'iconStyle',
    icon: 'star',
    label: 'Иконки',
    collection: 'Brand · Icon',
    attribute: 'IconStyleProvider',
    group: 'main',
    items: items(
      ['bold', 'Bold'],
      ['bold-duotone', 'Bold Duotone'],
      ['broken', 'Broken'],
      ['line-duotone', 'Line Duotone'],
      ['linear', 'Linear'],
      ['outline', 'Outline'],
    ),
  },
  {
    id: 'status',
    label: 'Статус',
    collection: 'System · Status',
    attribute: 'data-status',
    group: 'controls',
    items: items(
      ['positive', 'Positive'],
      ['warning', 'Warning'],
      ['negative', 'Negative'],
      ['information', 'Information'],
    ),
  },
  {
    id: 'appearance',
    label: 'Вид',
    collection: 'Controls · Appearance',
    attribute: 'data-appearance',
    group: 'controls',
    items: items(['solid', 'Solid'], ['soft', 'Soft'], ['outline', 'Outline'], ['ghost', 'Ghost']),
  },
  {
    id: 'state',
    label: 'Состояние',
    collection: 'Controls · State',
    attribute: 'data-state',
    group: 'controls',
    items: items(['default', 'Default'], ['hover', 'Hover'], ['active', 'Active'], ['disabled', 'Disabled']),
  },
  {
    id: 'position',
    label: 'Место в группе',
    collection: 'System · Position',
    attribute: 'data-position',
    group: 'controls',
    items: items(
      ['single', 'Single'],
      ['row-first', 'Row First'],
      ['row-last', 'Row Last'],
      ['column-first', 'Column First'],
      ['column-last', 'Column Last'],
      ['middle', 'Middle'],
    ),
  },
];

/** Start on the reader's system theme, so the page matches the Storybook around it. */
const systemTheme =
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

export const INITIAL_MODES: Record<string, string> = {
  theme: systemTheme,
  accent: 'indigo',
  contrast: 'default',
  radius: 'low',
  font: 'inter',
  device: 'lg',
  iconStyle: 'bold',
  status: 'positive',
  appearance: 'solid',
  state: 'default',
  position: 'single',
};
