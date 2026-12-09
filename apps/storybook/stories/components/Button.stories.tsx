import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Icon } from '@box-ui/icons';
import {
  Button,
  type ButtonSize,
  type ControlAppearance,
  type ControlFamily,
  type ControlPosition,
  type ControlState,
  type StatusTone,
} from '@box-ui/react';

/**
 * One button, switched the way the Figma component is: its set (Type — a separate
 * Figma set per type, swapped with Swap), its variant properties (Size, Full Width),
 * its booleans and texts (Icon Left, Icon Right, Label, Sublabel, Loading, Focus) and the token modes it reads
 * (Status, Appearance, State) are all args of this story, not page-wide modes.
 * The icon-only button is its own component — Components/Icon Button.
 */
interface ButtonArgs {
  type: ControlFamily;
  size: ButtonSize;
  iconLeft: boolean;
  iconRight: boolean;
  fullWidth: boolean;
  textJustify: 'left' | 'center' | 'right';
  textWrap: boolean;
  label: string;
  sublabel: boolean;
  sublabelText: string;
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

const meta: Meta<ButtonArgs> = {
  id: 'components-button',
  title: 'Components/Button',
  // Opens the addon panel (manager.tsx); token and icon pages keep it closed.
  tags: ['component'],
  parameters: {
    // Doc pages hide the addon panel; a component story opens it with every tab
    // that has something to say: Controls, Actions, Interactions, Accessibility,
    // Design (the Figma component) and Code.
    layout: 'centered',
    options: { showPanel: true, selectedPanel: 'storybook/controls/panel' },
    // Compact: name and control only, no empty Default column.
    controls: { disable: false, sort: 'none', expanded: false },
    actions: { disable: false },
    interactions: { disable: false },
    docs: { codePanel: true },
    // White on Indigo 500 is 4.46:1 against axe's 4.5:1 — the owner's decision
    // on brand fills (docs/AUDIT_LOG.md, «Сознательно не трогаем»). Shown in the
    // Accessibility tab, not failing the test.
    a11y: { test: 'todo' },
    // One Figma set per Type, each in its own section of the Button page.
    design: [
      {
        name: 'Priority',
        type: 'figma',
        url: 'https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=11596-7067',
      },
      {
        name: 'Status',
        type: 'figma',
        url: 'https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=11679-2620',
      },
      {
        name: 'Static',
        type: 'figma',
        url: 'https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=11679-3910',
      },
      {
        name: 'Neutral',
        type: 'figma',
        url: 'https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=11679-5060',
      },
    ],
  },
  args: {
    type: 'accent',
    size: 'xxl',
    iconLeft: false,
    iconRight: false,
    fullWidth: false,
    textJustify: 'center',
    textWrap: false,
    label: 'Label',
    sublabel: false,
    sublabelText: 'Sublabel',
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
      description: 'В Figma — отдельный набор Button/Priority, Status, Static или Neutral, меняется через Swap.',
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
          xxs: 'XXS',
          xs: 'XS',
          s: 'S',
          m: 'M',
          l: 'L',
          xl: 'XL',
          xxl: 'XXL',
        },
      },
      options: ['xxs', 'xs', 's', 'm', 'l', 'xl', 'xxl'],
      table: { category: VARIANTS },
    },
    iconLeft: {
      name: 'Icon Left',
      description:
        'Свойство компонента в Figma: иконка слева. Кнопка только с иконкой — отдельный компонент Icon Button.',
      control: 'boolean',
      table: { category: VARIANTS },
    },
    iconRight: {
      name: 'Icon Right',
      description: 'Свойство компонента в Figma: иконка справа.',
      control: 'boolean',
      table: { category: VARIANTS },
    },
    fullWidth: {
      name: 'Full Width',
      description:
        'Свойство варианта в Figma (True / False): на всю ширину контейнера (здесь 360 px), подпись обрезается по ней. Без него подпись не шире 240 px.',
      control: 'boolean',
      table: { category: VARIANTS },
    },
    textJustify: {
      name: 'Text Justify',
      description: 'Свойство варианта в Figma: выравнивание Label и Sublabel.',
      control: { type: 'inline-radio', labels: { left: 'Left', center: 'Center', right: 'Right' } },
      options: ['left', 'center', 'right'],
      table: { category: VARIANTS },
    },
    textWrap: {
      name: 'Text Wrap',
      description:
        'Свойство варианта в Figma (True / False): текст переносится, а не обрезается; кнопка растёт по высоте от своего размера.',
      control: 'boolean',
      table: { category: VARIANTS },
    },
    label: {
      name: 'Label',
      description: 'Текст кнопки; длинный обрезается многоточием.',
      control: 'text',
      table: { category: VARIANTS },
    },
    sublabel: {
      name: 'Sublabel',
      description: 'Свойство компонента в Figma: приглушённая вторая строка под Label.',
      control: 'boolean',
      table: { category: VARIANTS },
    },
    sublabelText: {
      name: '↪︎ Text',
      description: 'Текст Sublabel; длинный обрезается многоточием.',
      control: 'text',
      if: { arg: 'sublabel' },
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
      control: { type: 'inline-radio', labels: { solid: 'Solid', soft: 'Soft', outline: 'Outline', ghost: 'Ghost' } },
      options: ['solid', 'soft', 'outline', 'ghost'],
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

export const Variants: StoryObj<ButtonArgs> = {
  name: 'Button',
  render: ({
    type,
    size,
    iconLeft,
    iconRight,
    fullWidth,
    textJustify,
    textWrap,
    label,
    sublabel,
    sublabelText,
    loading,
    focus,
    status,
    appearance,
    state,
    position,
    onClick,
  }) => {
    const button = (
      <Button
        family={type}
        size={size}
        status={status}
        appearance={appearance}
        state={state}
        position={position}
        disabled={state === 'disabled'}
        onClick={onClick}
        loading={loading}
        fullWidth={fullWidth}
        textJustify={textJustify}
        textWrap={textWrap}
        sublabel={sublabel ? sublabelText : undefined}
        data-focus-visible={focus || undefined}
        startIcon={iconLeft ? <Icon name="default" /> : undefined}
        endIcon={iconRight ? <Icon name="default" /> : undefined}
      >
        {label}
      </Button>
    );
    return fullWidth ? <div style={{ width: 360 }}>{button}</div> : button;
  },
  // Shown in the Interactions tab: the button is found and a click
  // reaches onClick — or, when State is Disabled or it is Loading, does not.
  play: async ({ args, canvas, userEvent }) => {
    // By role alone: with a Sublabel the name is «Label Sublabel».
    const button = canvas.getByRole('button');
    await userEvent.click(button);
    if (args.state === 'disabled' || args.loading) await expect(args.onClick).not.toHaveBeenCalled();
    else await expect(args.onClick).toHaveBeenCalledOnce();
    // Leave the canvas as it opened: without this the click left a focus ring.
    button.blur();
  },
};
