import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { PinInput } from '@box-ui/react';
import { componentParameters } from './design';
import { field, variant } from './controls';
import { fieldArgs, fieldTypes, frame, tabTo, type FieldArgs } from './fieldStory';

type Args = Omit<FieldArgs, 'position'> & { length: 4 | 6; masked: boolean; readOnly: boolean; onChange: () => void };
const { position: _position, ...types } = fieldTypes;
const { position: _defaultPosition, ...defaults } = fieldArgs;
const meta: Meta<Args> = {
  id: 'components-pin-input',
  title: 'Components/Ввод данных/Pin Input',
  tags: ['component'],
  parameters: componentParameters('Pin Input'),
  args: { ...defaults, length: 4, masked: false, readOnly: false, onChange: fn() },
  argTypes: {
    ...types,
    length: { ...variant('Length', { '4': 'Четыре цифры', '6': 'Шесть цифр' }), options: [4, 6] },
    masked: field('Masked', true),
    readOnly: field('Read Only', true),
    onChange: { table: { disable: true } },
  },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Pin Input',
  render: (args) => {
    const { position: _position, ...common } = frame(args);
    return (
      <form onSubmit={(event) => event.preventDefault()}>
        <PinInput
          {...common}
          key={args.content + args.length}
          name="code"
          length={args.length}
          readOnly={args.readOnly}
          masked={args.masked}
          defaultValue={args.content === 'Filled' ? '123456'.slice(0, args.length) : ''}
          onChange={() => args.onChange()}
        />
      </form>
    );
  },
  play: async ({ args, canvasElement, userEvent }) => {
    const input = canvasElement.querySelector('input')!;
    const cells = canvasElement.querySelectorAll<HTMLElement>('.box-pin__cell');
    await expect(cells).toHaveLength(args.length);
    const style = getComputedStyle(cells[0]);
    const scale = { l: 'h4', m: 'h5', s: 'body-l' }[args.size ?? 'm'];
    await expect(style.fontSize).toBe(style.getPropertyValue('--type-' + scale + '-font-size').trim());
    await expect(style.fontWeight).toBe('600');
    const initial = input.value;
    if (!(await tabTo(input, userEvent))) return;
    if (!args.readOnly) {
      await userEvent.clear(input);
      await userEvent.keyboard('a12');
      await expect(input.value).toBe('12');
      await userEvent.keyboard('{Backspace}');
      await expect(input.value).toBe('1');
      await userEvent.paste('098 765');
      await expect(input.value).toBe('098765'.slice(0, args.length));
      await userEvent.click(cells[1]);
      await expect(input).toHaveFocus();
      await expect(cells[1]).toHaveAttribute('data-active');
      await userEvent.keyboard('7');
      await expect(input.value).toBe('078765'.slice(0, args.length));
      await userEvent.clear(input);
      if (initial) await userEvent.keyboard(initial);
    }
    input.blur();
    await expect(input.value).toBe(initial);
  },
};
