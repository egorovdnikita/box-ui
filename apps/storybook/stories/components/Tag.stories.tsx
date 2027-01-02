import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Icon } from '@box-ui/icons';
import { Button, Tag, type TagProps } from '@box-ui/react';
import { choiceSize, field, mode } from './controls';
import { componentParameters } from './design';
import { checkKeyboardFocus } from './checkKeyboardFocus';

type Args = Pick<TagProps, 'size' | 'label' | 'appearance' | 'position' | 'focus'> & {
  iconLeft: boolean;
  removable: boolean;
  onRemove: () => void;
};
const meta: Meta<Args> = {
  id: 'components-tag',
  title: 'Components/Отображение данных/Tag',
  tags: ['component'],
  parameters: componentParameters('Tag'),
  args: {
    size: 'm',
    label: 'Label',
    iconLeft: false,
    removable: false,
    focus: false,
    appearance: 'solid',
    position: 'single',
    onRemove: fn(),
  },
  argTypes: {
    size: choiceSize,
    label: field('Label'),
    iconLeft: field('Icon Left', true),
    removable: field('Removable', true),
    focus: { ...field('Focus', true), if: { arg: 'removable' } },
    appearance: mode('appearance'),
    position: mode('position'),
    onRemove: { table: { disable: true } },
  },
};
export default meta;

function Example({ iconLeft, removable, onRemove, label, ...args }: Args) {
  const [removed, setRemoved] = useState(false);
  if (removed && removable)
    return (
      <Button size="xs" family="neutral" onClick={() => setRemoved(false)}>
        Вернуть метку
      </Button>
    );
  return (
    <Tag
      {...args}
      label={label.trim() || 'Label'}
      startIcon={iconLeft ? <Icon name="default" /> : undefined}
      onRemove={
        removable
          ? () => {
              onRemove();
              setRemoved(true);
            }
          : undefined
      }
    />
  );
}
export const Variants: StoryObj<Args> = {
  name: 'Tag',
  render: (args) => <Example {...args} />,
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const tag = canvasElement.querySelector('.box-tag')!;
    await expect(tag).toHaveAttribute('data-position', args.position);
    const style = getComputedStyle(tag);
    for (const corner of ['top-left', 'top-right', 'bottom-right', 'bottom-left']) {
      await expect(style.getPropertyValue('border-' + corner + '-radius')).toBe(
        style.getPropertyValue('--position-rounding-m-' + corner).trim(),
      );
    }
    await expect(tag.querySelector('.box-tag__label')?.textContent).toBe(args.label.trim() || 'Label');
    await expect(tag.querySelectorAll('.box-tag__icon')).toHaveLength(args.iconLeft ? 1 : 0);
    if (!args.removable) {
      await expect(canvas.queryByRole('button')).toBeNull();
      return;
    }
    const remove = canvas.getByRole('button', { name: 'Удалить метку «' + (args.label.trim() || 'Label') + '»' });
    await checkKeyboardFocus(remove, userEvent, args.focus);
    remove.focus();
    await userEvent.keyboard('{Enter}');
    await expect(tag).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Вернуть метку' }));
    await expect(canvasElement.querySelector('.box-tag')).toBeInTheDocument();
  },
};
