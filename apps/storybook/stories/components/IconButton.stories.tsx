import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Icon } from '@box-ui/icons';
import {
  IconButton,
  type ButtonSize,
  type ControlAppearance,
  type ControlFamily,
  type ControlPosition,
  type ControlState,
  type StatusTone,
} from '@box-ui/react';

/**
 * The icon-only button, a component of its own in Figma (Icon Button/Priority,
 * Status, Static, Neutral — swapped with Swap): square, one icon, no label, so
 * no Full width, Sublabel or icon placement. Its variant properties and booleans
 * (Size, Loading, Focus) and the token modes it reads (Status, Appearance, State)
 * are args of this story.
 */
interface IconButtonArgs {
  type: ControlFamily;
  size: ButtonSize;
  label: string;
  loading: boolean;
  focus: boolean;
  status: StatusTone;
  appearance: ControlAppearance;
  state: ControlState;
  position: ControlPosition;
  onClick: () => void;
}

const VARIANTS = 'Variants';
const MODES = 'Modes';

const figma = (id: string) => `https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=${id}`;

const meta: Meta<IconButtonArgs> = {
  id: 'components-icon-button',
  title: 'Components/Icon Button',
  // Opens the addon panel (manager.tsx); token and icon pages keep it closed.
  tags: ['component'],
  parameters: {
    layout: 'centered',
    options: { showPanel: true, selectedPanel: 'storybook/controls/panel' },
    controls: { disable: false, sort: 'none', expanded: false },
    actions: { disable: false },
    interactions: { disable: false },
    docs: { codePanel: true },
    // One Figma set per Type, each in the Icon Button section of the Button page.
    design: [
      { name: 'Priority', type: 'figma', url: figma('11734-1616') },
      { name: 'Status', type: 'figma', url: figma('11734-1680') },
      { name: 'Static', type: 'figma', url: figma('11734-1744') },
      { name: 'Neutral', type: 'figma', url: figma('11734-1808') },
    ],
  },
  args: {
    type: 'accent',
    size: 'xxl',
    label: 'Действие',
    loading: false,
    focus: false,
    status: 'positive',
    appearance: 'solid',
    state: 'default',
    position: 'single',
    onClick: fn(),
  },
  argTypes: {
    type: {
      name: 'Type',
      description: 'В Figma — отдельный набор Icon Button/Priority, Status, Static или Neutral, меняется через Swap.',
      control: {
        type: 'inline-radio',
        labels: { accent: 'Priority', status: 'Status', static: 'Static', neutral: 'Neutral' },
      },
      options: ['accent', 'status', 'static', 'neutral'],
      table: { category: VARIANTS },
    },
    size: {
      name: 'Size',
      description: 'Свойство варианта в Figma: сторона квадрата.',
      control: {
        type: 'inline-radio',
        labels: {
          xxs: 'XXS (32)',
          xs: 'XS (36)',
          s: 'S (40)',
          m: 'M (44)',
          l: 'L (48)',
          xl: 'XL (56)',
          xxl: 'XXL (64)',
        },
      },
      options: ['xxs', 'xs', 's', 'm', 'l', 'xl', 'xxl'],
      table: { category: VARIANTS },
    },
    label: {
      name: 'aria-label',
      description: 'Доступное имя: подписи нет, его читает скринридер. Обязательно.',
      control: 'text',
      table: { category: VARIANTS },
    },
    loading: {
      name: 'Loading',
      description: 'Свойство компонента в Figma: спиннер вместо иконки.',
      control: 'boolean',
      table: { category: VARIANTS },
    },
    focus: {
      name: 'Focus',
      description: 'Свойство компонента в Figma: кольцо фокуса. В интерфейсе появляется само при фокусе с клавиатуры.',
      control: 'boolean',
      table: { category: VARIANTS },
    },
    status: {
      name: 'Status',
      description: 'Мода коллекции ❖ Status, для Type = Status.',
      control: {
        type: 'inline-radio',
        labels: { positive: 'Positive', warning: 'Warning', negative: 'Negative', information: 'Information' },
      },
      options: ['positive', 'warning', 'negative', 'information'],
      if: { arg: 'type', eq: 'status' },
      table: { category: MODES },
    },
    appearance: {
      name: 'Appearance',
      description: 'Мода коллекции ❖ Appearance.',
      control: { type: 'inline-radio', labels: { solid: 'Solid', soft: 'Soft', outline: 'Outline' } },
      options: ['solid', 'soft', 'outline'],
      table: { category: MODES },
    },
    // Not a control: the click is shown in the Actions tab.
    onClick: { table: { disable: true } },
    state: {
      name: 'State',
      description: 'Мода коллекции ❖ State.',
      control: {
        type: 'inline-radio',
        labels: { default: 'Default', hover: 'Hover', active: 'Active', disabled: 'Disabled' },
      },
      options: ['default', 'hover', 'active', 'disabled'],
      table: { category: MODES },
    },
    position: {
      name: 'Position',
      description: 'Мода коллекции ❖ Position: место в группе кнопок — скругление углов у края группы и внутри.',
      control: {
        type: 'inline-radio',
        labels: {
          single: 'Single',
          'row-first': 'Row First',
          'row-last': 'Row Last',
          'column-first': 'Column First',
          'column-last': 'Column Last',
          middle: 'Middle',
        },
      },
      options: ['single', 'row-first', 'row-last', 'column-first', 'column-last', 'middle'],
      table: { category: MODES },
    },
  },
};
export default meta;

export const Variants: StoryObj<IconButtonArgs> = {
  name: 'Icon Button',
  render: ({ type, size, label, loading, focus, status, appearance, state, position, onClick }) => (
    <IconButton
      family={type}
      size={size}
      status={status}
      appearance={appearance}
      state={state}
      position={position}
      disabled={state === 'disabled'}
      onClick={onClick}
      loading={loading}
      data-focus-visible={focus || undefined}
      aria-label={label}
      icon={<Icon name="default" />}
    />
  ),
  // Shown in the Interactions tab: the button is found by its accessible name
  // and a click reaches onClick — or, when Disabled or Loading, does not.
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: args.label });
    await userEvent.click(button);
    if (args.state === 'disabled' || args.loading) await expect(args.onClick).not.toHaveBeenCalled();
    else await expect(args.onClick).toHaveBeenCalledOnce();
    button.blur();
  },
};
