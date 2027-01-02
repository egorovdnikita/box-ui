import type { ButtonSize, ControlFamily } from '@box-ui/react';
import { MODE_CONTROLS } from '../../.storybook/modes';

export function variant(name: string, labels: Record<string, string>) {
  return {
    name,
    options: Object.keys(labels),
    control: { type: 'inline-radio' as const, labels },
    table: { category: 'Variants' },
  };
}

export const buttonType = variant('Type', {
  accent: 'Priority',
  status: 'Status',
  static: 'Static',
  neutral: 'Neutral',
} satisfies Record<ControlFamily, string>);

// Порядок размеров повторяет колонки Button и Icon Button в Figma.
const sizeOrder: ButtonSize[] = ['xxl', 'xl', 'l', 'm', 's', 'xs', 'xxs'];

function size(values: ButtonSize[]) {
  return variant('Size', Object.fromEntries(values.map((value) => [value, value.toUpperCase()])));
}

export const buttonSize = size(sizeOrder);
export const choiceSize = size(sizeOrder.filter((value) => ['l', 'm', 's'].includes(value)));

// Состав и подписи мод берём из того же списка, что и тулбар Storybook.
export function mode(id: string) {
  const entry = MODE_CONTROLS.find((item) => item.id === id && item.group === 'controls');
  if (!entry) throw new Error(`В Controls нет компонентной моды «${id}»`);
  return {
    ...variant(
      entry.collection.replace(/^❖ /, ''),
      Object.fromEntries(entry.items.map(({ value, title }) => [value, title])),
    ),
    table: { category: 'Modes' },
  };
}

export const field = (name: string, toggle = false) => ({
  name,
  control: toggle ? ('boolean' as const) : ('text' as const),
  table: { category: 'Variants' },
});
