import type { Meta } from '@storybook/react-vite';
import { tokenStory } from './_story';

// `id` is pinned so translating the title does not change the story URLs.
const meta: Meta = { id: 'tokens-system', title: 'Tokens/System' };
export default meta;

// Stories follow the order of the Figma spec cards. Export names stay as they
// were so the story URLs do not change.

export const Color = tokenStory(
  'sys-color',
  'Color',
  'Базовая палитра семантических цветов — бренд, нейтральные и статусные оттенки, на которые ссылается слой Mode.',
);
export const Themes = tokenStory(
  'sys-theme',
  'Theme',
  'Семантический слой цвета с режимами Light и Dark: фоны, контент и состояния, привязанные к палитре через алиасы.',
);
// The sidebar reads the name statically; the export keeps the old URL.
Themes.storyName = 'Theme';
export const Appearance = tokenStory(
  'sys-appearance',
  'Appearance',
  'Семантические цвета контролов для вариантов Solid, Soft и Outline — с учётом текущей темы и бренда.',
);
export const State = tokenStory(
  'sys-state',
  'State',
  'Семантические токены для элементов управления — заливка, контент и обводка в состояниях default, hover, active и disabled.',
);
export const Status = tokenStory(
  'sys-status',
  'Status',
  'Семантические статусные цвета для позитивных, предупреждающих, негативных и информационных состояний.',
);
export const Responsive = tokenStory(
  'sys-responsive',
  'Responsive',
  // No page card in Figma, so no lead.
  '',
);
export const Position = tokenStory(
  'sys-position',
  'Position',
  'Скругления углов по месту элемента в группе: у края группы — скругление шага, внутри — без скругления. Один элемент — Single.',
);
