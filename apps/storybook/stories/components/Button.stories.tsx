import type { Meta, StoryObj } from '@storybook/react-vite';
import { Icon } from '@box-ui/icons';
import {
  Button,
  type ButtonSize,
  type ControlAppearance,
  type ControlFamily,
  type ControlState,
  type StatusTone,
} from '@box-ui/react';
import { Page } from '../_ui';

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
  status: StatusTone;
  appearance: ControlAppearance;
  state: ControlState;
}

const VARIANTS = 'Варианты компонента';
const MODES = 'Моды токенов';

const meta: Meta<ButtonArgs> = {
  id: 'components-button',
  title: 'Компоненты/Button',
  parameters: {
    controls: { disable: false, sort: 'none', expanded: false },
    options: { showPanel: true, selectedPanel: 'storybook/controls/panel' },
  },
  args: {
    type: 'accent',
    size: 'm',
    onlyIcon: false,
    label: 'Button',
    status: 'positive',
    appearance: 'solid',
    state: 'default',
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
  render: ({ type, size, onlyIcon, label, status, appearance, state }) => (
    <Page title="Button">
      {/* Hug, as in Figma: Page lays its children out on a stretching grid. */}
      <div style={{ display: 'flex' }}>
        <Button
          family={type}
          size={size}
          status={status}
          appearance={appearance}
          state={state}
          disabled={state === 'disabled'}
          iconOnly={onlyIcon}
          aria-label={onlyIcon ? label : undefined}
          startIcon={onlyIcon ? <Icon name="default" /> : undefined}
        >
          {label}
        </Button>
      </div>
    </Page>
  ),
};
