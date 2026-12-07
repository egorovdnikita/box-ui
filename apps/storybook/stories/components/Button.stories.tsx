import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Icon } from '@box-ui/icons';
import {
  Button,
  type ButtonSize,
  type ControlAppearance,
  type ControlFamily,
  type ControlState,
  type StatusTone,
} from '@box-ui/react';

/**
 * One button, switched the way the Figma component is: its variant properties
 * (Type, Size, Icon), its booleans (Loading, Focus) and the token modes it reads
 * (Status, Appearance, State) are all args of this story, not page-wide modes.
 */
type IconPlacement = 'none' | 'left' | 'right' | 'both' | 'only';

interface ButtonArgs {
  type: ControlFamily;
  size: ButtonSize;
  icon: IconPlacement;
  label: string;
  loading: boolean;
  focus: boolean;
  fullWidth: boolean;
  status: StatusTone;
  appearance: ControlAppearance;
  state: ControlState;
  onClick: () => void;
}

const VARIANTS = 'Варианты компонента';
const MODES = 'Моды токенов';
const CODE = 'Только в коде';

const meta: Meta<ButtonArgs> = {
  id: 'components-button',
  title: 'Компоненты/Button',
  // Opens the addon panel (manager.tsx); token and icon pages keep it closed.
  tags: ['component'],
  parameters: {
    // Doc pages hide the addon panel; a component story opens it with every tab
    // that has something to say: Controls, Actions, Interactions, Accessibility,
    // Design (the Figma component) and Code.
    layout: 'centered',
    options: { showPanel: true, selectedPanel: 'storybook/controls/panel' },
    controls: { disable: false, sort: 'none', expanded: true },
    actions: { disable: false },
    interactions: { disable: false },
    docs: { codePanel: true },
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=11596-7067',
    },
  },
  args: {
    type: 'accent',
    size: 'xxl',
    icon: 'none',
    label: 'Label',
    loading: false,
    focus: false,
    fullWidth: false,
    status: 'positive',
    appearance: 'solid',
    state: 'default',
    onClick: fn(),
  },
  argTypes: {
    type: {
      name: 'Type',
      description: 'Свойство варианта в Figma.',
      control: {
        type: 'inline-radio',
        labels: { accent: 'Priority', status: 'Status', static: 'Static', neutral: 'Neutral' },
      },
      options: ['accent', 'status', 'static', 'neutral'],
      table: { category: VARIANTS },
    },
    size: {
      name: 'Size',
      description: 'Свойство варианта в Figma.',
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
    icon: {
      name: 'Icon',
      description: 'Свойство варианта в Figma: где иконки. При Only — только иконка, Label становится aria-label.',
      control: {
        type: 'inline-radio',
        labels: { none: 'None', left: '❖ Left', right: 'Right ❖', both: '❖ Both ❖', only: 'Only' },
      },
      options: ['none', 'left', 'right', 'both', 'only'],
      table: { category: VARIANTS },
    },
    label: {
      name: 'Label',
      description: 'Текст кнопки; длинный обрезается многоточием. При Icon = Only — доступное имя (aria-label).',
      control: 'text',
      table: { category: VARIANTS },
    },
    loading: {
      name: 'Loading',
      description: 'Свойство компонента в Figma: спиннер вместо содержимого, ширина сохраняется.',
      control: 'boolean',
      table: { category: VARIANTS },
    },
    focus: {
      name: 'Focus',
      description: 'Свойство компонента в Figma: кольцо фокуса. В интерфейсе появляется само при фокусе с клавиатуры.',
      control: 'boolean',
      table: { category: VARIANTS },
    },
    fullWidth: {
      name: 'Full width',
      description: 'На всю ширину контейнера. В Figma — ширина экземпляра Fill container.',
      control: 'boolean',
      table: { category: CODE },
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
    onClick: {
      name: 'onClick',
      description: 'Нажатие — видно во вкладке Actions.',
      table: { category: 'События' },
    },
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
  },
};
export default meta;

export const Variants: StoryObj<ButtonArgs> = {
  name: 'Button',
  render: ({ type, size, icon, label, loading, focus, fullWidth, status, appearance, state, onClick }) => {
    const only = icon === 'only';
    const button = (
      <Button
        family={type}
        size={size}
        status={status}
        appearance={appearance}
        state={state}
        disabled={state === 'disabled'}
        onClick={onClick}
        iconOnly={only}
        loading={loading}
        fullWidth={fullWidth}
        data-focus-visible={focus || undefined}
        aria-label={only ? label : undefined}
        startIcon={only || icon === 'left' || icon === 'both' ? <Icon name="default" /> : undefined}
        endIcon={icon === 'right' || icon === 'both' ? <Icon name="default" /> : undefined}
      >
        {label}
      </Button>
    );
    return fullWidth ? <div style={{ width: 360 }}>{button}</div> : button;
  },
  // Shown in the Interactions tab: the button is found by its name and a click
  // reaches onClick — or, when State is Disabled or it is Loading, does not.
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: args.label });
    await userEvent.click(button);
    if (args.state === 'disabled' || args.loading) await expect(args.onClick).not.toHaveBeenCalled();
    else await expect(args.onClick).toHaveBeenCalledOnce();
    // Leave the canvas as it opened: without this the click left a focus ring.
    button.blur();
  },
};
