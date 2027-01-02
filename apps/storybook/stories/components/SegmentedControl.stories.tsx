import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { SegmentedControl, type SegmentTone } from '@box-ui/react';
import { componentParameters } from './design';
import { field, variant } from './controls';
import { controlArgs, controlTypes, Form, tabTo, type ControlArgs } from './fieldStory';
type Args = ControlArgs & {
  selected: 'First' | 'Second' | 'Third';
  tone: SegmentTone;
  firstLabel: string;
  secondLabel: string;
  thirdLabel: string;
  onChange: (value: string) => void;
};
const meta: Meta<Args> = {
  id: 'components-segmented-control',
  title: 'Components/Controls/Segmented Control',
  tags: ['component'],
  parameters: componentParameters('Segmented Control'),
  args: {
    ...controlArgs,
    selected: 'First',
    tone: 'neutral',
    firstLabel: 'Label',
    secondLabel: 'Label',
    thirdLabel: 'Label',
    onChange: fn(),
  },
  argTypes: {
    ...controlTypes,
    tone: variant('Tone', { neutral: 'Neutral', white: 'White', accent: 'Accent' }),
    selected: variant('Selected', { First: 'First', Second: 'Second', Third: 'Third' }),
    firstLabel: field('First Label'),
    secondLabel: field('Second Label'),
    thirdLabel: field('Third Label'),
    onChange: { table: { disable: true } },
  },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'Segmented Control',
  render: ({ selected, firstLabel, secondLabel, thirdLabel, ...args }) => (
    <Form>
      <SegmentedControl
        {...args}
        key={selected}
        name="mode"
        label="Режим"
        defaultValue={selected}
        options={[
          { value: 'First', label: firstLabel || 'Label' },
          { value: 'Second', label: secondLabel || 'Label' },
          { value: 'Third', label: thirdLabel || 'Label' },
        ]}
      />
    </Form>
  ),
  play: async ({ canvas, userEvent }) => {
    const inputs = canvas.getAllByRole('radio') as HTMLInputElement[];
    const current = inputs.find((input) => input.checked)!;
    const weights = () => inputs.map((input) => getComputedStyle(input.nextElementSibling!).fontWeight);
    await expect(weights()).toEqual(['500', '500', '500']);
    if (!(await tabTo(current, userEvent))) return;
    await userEvent.keyboard('{ArrowRight}');
    await expect(inputs[(inputs.indexOf(current) + 1) % 3]).toBeChecked();
    await expect(weights()).toEqual(['500', '500', '500']);
    await userEvent.keyboard('{ArrowLeft}');
    await expect(current).toBeChecked();
    current.blur();
  },
};
