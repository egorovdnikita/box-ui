import type { Meta } from '@storybook/react-vite';
import { tokenStory } from './_story';

// `id` is pinned so translating the title does not change the story URLs.
const meta: Meta = { id: 'tokens-brand', title: 'Tokens/Brand' };
export default meta;

// Stories follow the order of the Figma spec cards.

export const Color = tokenStory(
  'brand-color',
  'Color',
  'Базовая палитра семантических цветов — бренд, нейтральные и статусные оттенки, на которые ссылается слой Mode.',
);
export const Contrast = tokenStory(
  'brand-contrast',
  'Contrast',
  'Обе версии каждого фирменного цвета: обычная с белым текстом и контрастная — светлая насыщенная с тёмным текстом. Мода выбирает версию, ★ Color берёт отсюда свой цвет.',
);
export const Rounding = tokenStory(
  'brand-rounding',
  'Rounding',
  'Токены закруглений, не применять напрямую в компонентах — только через семантические токены.',
);
export const Typography = tokenStory(
  'brand-type',
  'Typography',
  'Гарнитура задаёт насыщенность заголовков и основного текста, а также трекинг каждого стиля. В компонентах используйте токены из Responsive.',
);
export const Icon = tokenStory(
  'brand-icon',
  'Icon',
  'Стиль иконок бренда. Одна переменная, шесть мод: мода коллекции выбирает начертание всего набора иконок.',
);
