import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Icon } from '@box-ui/icons';
import { Button, Checkbox, IconButton, Input, RadioButton, Switch, Textarea } from '@box-ui/react';
import { field, variant } from './controls';
import { checkKeyboardFocus, focusTarget } from './checkKeyboardFocus';

const examples = {
  button: 'Button',
  icon: 'Icon Button',
  checkbox: 'Checkbox',
  radio: 'Radio Button',
  switch: 'Switch',
  input: 'Input',
  textarea: 'Textarea',
};

type Args = {
  example: keyof typeof examples;
  focus: boolean;
  disabled: boolean;
  onAction: () => void;
};

const meta: Meta<Args> = {
  id: 'components-focus',
  title: 'Components/Управление/Focus',
  tags: ['component'],
  parameters: {
    layout: 'centered',
    options: { showPanel: true, selectedPanel: 'storybook/controls/panel' },
    controls: { disable: false, sort: 'none', expanded: false },
    actions: { disable: false },
    interactions: { disable: false },
    docs: { codePanel: true },
    design: {
      type: 'figma',
      url: 'https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=15762-337',
    },
  },
  args: { example: 'switch', focus: true, disabled: false, onAction: fn() },
  argTypes: {
    example: variant('Component', examples),
    focus: {
      ...field('Focus', true),
      description: 'Показывает рамку для примера. Выключите Focus и перейдите к элементу клавишей Tab.',
    },
    disabled: field('Disabled', true),
    onAction: { table: { disable: true } },
  },
};
export default meta;

export const Variants: StoryObj<Args> = {
  name: 'Focus',
  render: ({ example, focus, disabled, onAction }) => {
    const button = { disabled, 'data-focus-visible': focus || undefined, onClick: onAction };
    const input = { focus, disabled, label: 'Label', onChange: onAction };
    switch (example) {
      case 'button':
        return (
          <Button size="m" {...button}>
            Label
          </Button>
        );
      case 'icon':
        return <IconButton size="m" {...button} aria-label="Действие" icon={<Icon name="default" />} />;
      case 'checkbox':
        return <Checkbox {...input} />;
      case 'radio':
        return <RadioButton {...input} name="option" value="first" />;
      case 'textarea':
      case 'input':
        return (
          <div style={{ width: 'min(320px, 100vw - 4rem)' }}>
            {example === 'textarea' ? (
              <Textarea {...input} placeholder="Placeholder" />
            ) : (
              <Input {...input} placeholder="Placeholder" />
            )}
          </div>
        );
      case 'switch':
        return <Switch {...input} />;
    }
  },
  play: async ({ args, canvasElement, userEvent }) => {
    const control = canvasElement.querySelector<HTMLElement>('button, input, textarea')!;
    const target = focusTarget(control);
    await expect(getComputedStyle(target).outlineStyle).toBe(args.focus && !args.disabled ? 'solid' : 'none');
    await checkKeyboardFocus(control, userEvent, args.focus);
  },
};
