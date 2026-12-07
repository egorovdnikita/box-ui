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
 * (Type, Size, Only ❖) and the token modes it reads (Status, Appearance,
 * State) are all args of this story, not page-wide modes.
 */
interface ButtonArgs {
  type: ControlFamily;
  size: ButtonSize;
  onlyIcon: boolean;
  label: string;
  showSublabel: boolean;
  sublabel: string;
  status: StatusTone;
  appearance: ControlAppearance;
  state: ControlState;
  onClick: () => void;
}

const VARIANTS = 'Варианты компонента';
const MODES = 'Моды токенов';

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
      url: 'https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=11191-46083',
    },
  },
  args: {
    type: 'accent',
    size: 'm',
    onlyIcon: false,
    label: 'Button',
    showSublabel: false,
    sublabel: 'Sublabel',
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
    onlyIcon: {
      name: 'Only ❖',
      description: 'Свойство варианта в Figma: только иконка.',
      control: 'boolean',
      table: { category: VARIANTS },
    },
    label: {
      name: 'Label',
      description: 'Текст кнопки; при Only ❖ — её доступное имя (aria-label).',
      control: 'text',
      table: { category: VARIANTS },
    },
    showSublabel: {
      name: 'Sublabel',
      description: 'Свойство компонента в Figma: вторая строка подписи.',
      control: 'boolean',
      if: { arg: 'onlyIcon', truthy: false },
      table: { category: VARIANTS },
    },
    sublabel: {
      name: '↪︎ Text',
      description: 'Текст второй строки подписи.',
      control: 'text',
      if: { arg: 'showSublabel' },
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
  render: ({ type, size, onlyIcon, label, showSublabel, sublabel, status, appearance, state, onClick }) => (
    <Button
      family={type}
      size={size}
      status={status}
      appearance={appearance}
      state={state}
      disabled={state === 'disabled'}
      onClick={onClick}
      iconOnly={onlyIcon}
      sublabel={showSublabel ? sublabel : undefined}
      aria-label={onlyIcon ? label : undefined}
      startIcon={onlyIcon ? <Icon name="default" /> : undefined}
    >
      {label}
    </Button>
  ),
  // Shown in the Interactions tab: the button is found by its name and a click
  // reaches onClick — or, when State is Disabled, does not.
  play: async ({ args, canvas, userEvent }) => {
    const button = canvas.getByRole('button', { name: (name) => name.startsWith(args.label) });
    await userEvent.click(button);
    if (args.state === 'disabled') await expect(args.onClick).not.toHaveBeenCalled();
    else await expect(args.onClick).toHaveBeenCalledOnce();
    // Leave the canvas as it opened: without this the click left a focus ring.
    button.blur();
  },
};
