import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Rating } from '@box-ui/react';
import { componentParameters } from './design';
import { field } from './controls';
import { controlArgs, controlTypes, tabTo, type ControlArgs } from './fieldStory';
type Args = ControlArgs & { value: number; onChange: (value: number) => void };
const meta: Meta<Args> = {
  id: 'components-rating',
  title: 'Components/Rating',
  tags: ['component'],
  parameters: componentParameters('Rating'),
  args: { ...controlArgs, value: 3, onChange: fn() },
  argTypes: {
    ...controlTypes,
    value: { ...field('Value'), control: { type: 'range', min: 0, max: 5, step: 1 } },
    onChange: { table: { disable: true } },
  },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Rating',
  render: ({ value, ...args }) => (
    <form>
      <Rating {...args} key={value} name="rating" label="Оценка" defaultValue={value} />
    </form>
  ),
  play: async ({ canvas, userEvent }) => {
    const inputs = canvas.getAllByRole('radio') as HTMLInputElement[];
    const current = inputs.find((input) => input.checked) ?? inputs[0];
    if (!(await tabTo(current, userEvent))) return;
    await userEvent.keyboard('{ArrowRight}');
    const next = inputs[(inputs.indexOf(current) + 1) % 5];
    await expect(next).toBeChecked();
    current.form!.reset();
    next.blur();
    await expect(current.checked).toBe(current.defaultChecked);
  },
};
