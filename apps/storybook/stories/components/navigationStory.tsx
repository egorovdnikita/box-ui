import { Icon } from '@box-ui/icons';
import { field, variant } from './controls';
import type { NavigationSize, ControlState } from '@box-ui/react';

export type ItemDetails = {
  iconLeft: boolean;
  showSublabel: boolean;
  sublabel: string;
  indicator: 'None' | 'Badge' | 'Counter' | 'Dot';
  badge: string;
  counter: number;
};
export const itemDetails: ItemDetails = {
  iconLeft: false,
  showSublabel: false,
  sublabel: 'Sub Label',
  indicator: 'None',
  badge: 'Label',
  counter: 8,
};
export const itemTypes = {
  iconLeft: field('Icon Left', true),
  showSublabel: field('Show Sub Label', true),
  sublabel: { ...field('Sub Label'), if: { arg: 'showSublabel' } },
  indicator: variant('Indicator', { None: 'None', Badge: 'Badge', Counter: 'Counter', Dot: 'Dot' }),
  badge: { ...field('Badge Label'), if: { arg: 'indicator', eq: 'Badge' } },
  counter: {
    name: 'Counter Value',
    control: { type: 'number' as const, min: 0, step: 1 },
    if: { arg: 'indicator', eq: 'Counter' },
    table: { category: 'Variants' },
  },
};
export function details(args: ItemDetails) {
  return {
    startIcon: args.iconLeft ? <Icon name="default" size="3xs" /> : undefined,
    sublabel: args.showSublabel ? args.sublabel.trim() || 'Sub Label' : undefined,
    ...(args.indicator === 'Badge'
      ? { badge: args.badge.trim() || 'Label' }
      : args.indicator === 'Counter'
        ? { counter: args.counter }
        : args.indicator === 'Dot'
          ? { counter: 'dot' as const }
          : {}),
  };
}

export type Composition = {
  count: number;
  labels: string[];
  size: NavigationSize;
  focus: boolean;
  state: ControlState;
};
export const composition: Composition = {
  count: 3,
  labels: ['Label', 'Label', 'Label'],
  size: 'm',
  focus: false,
  state: 'default',
};
const numberControl = { type: 'number' as const, min: 1, max: 8, step: 1 };
export const compositionTypes = {
  count: {
    name: 'Items',
    control: numberControl,
    description: 'Количество элементов в примере.',
    table: { category: 'Variants' },
  },
  labels: {
    name: 'Labels',
    control: 'object' as const,
    description: 'Подписи по порядку. Пустая подпись заменяется на Label.',
    table: { category: 'Variants' },
  },
};
export const selectionTypes = {
  selected: {
    name: 'Selected',
    control: numberControl,
    description: 'Номер выбранного элемента, начиная с единицы.',
    table: { category: 'Variants' },
  },
  item: {
    name: 'Item',
    control: numberControl,
    description: 'Элемент, для которого настраиваются вторая строка, индикатор и состояние.',
    table: { category: 'Variants' },
  },
  ...itemTypes,
};
const position = (value: number, count: number) => Math.min(count, Math.max(1, Math.trunc(value) || 1)) - 1;
export function labelsFor({ labels, count }: Composition) {
  const length = position(count, 8) + 1;
  return Array.from({ length }, (_, i) => (typeof labels?.[i] === 'string' && labels[i].trim()) || 'Label');
}
export type SelectionArgs = Composition &
  ItemDetails & {
    selected: number;
    item: number;
    onAction: (value: string) => void;
  };
export function selection(args: SelectionArgs) {
  const labels = labelsFor(args);
  const target = position(args.item, labels.length);
  const desired = position(args.selected, labels.length);
  const items = labels.map((label, i) => ({
    label,
    value: 'item-' + (i + 1),
    ...(i === target
      ? { ...details(args), state: args.state }
      : { startIcon: args.iconLeft ? <Icon name="default" size="3xs" /> : undefined }),
    disabled: i === target && args.state === 'disabled',
  }));
  const current = items[desired].disabled ? items.findIndex((i) => !i.disabled) : desired;
  const enabled = items.map((_, i) => i).filter((i) => !items[i].disabled);
  return { items, current, enabled };
}
