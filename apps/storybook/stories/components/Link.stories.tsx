import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';
import { Icon } from '@box-ui/icons';
import { Link, type LinkProps } from '@box-ui/react';
import { componentParameters } from './design';
import { choiceSize, field, mode } from './controls';

type Args = Pick<LinkProps, 'size' | 'focus' | 'state'> & { label: string; iconRight: boolean; onAction: () => void };

const meta: Meta<Args> = {
  id: 'components-link',
  title: 'Components/Navigation/Link',
  tags: ['component'],
  parameters: componentParameters('Link'),
  args: { size: 'm', label: 'Label', iconRight: false, focus: false, state: 'default', onAction: fn() },
  argTypes: {
    size: choiceSize,
    label: field('Label'),
    iconRight: field('Icon Right', true),
    focus: field('Focus', true),
    state: mode('state'),
    onAction: { table: { disable: true } },
  },
};
export default meta;

export const Variants: StoryObj<Args> = {
  name: 'Link',
  render: ({ label, iconRight, onAction, ...rest }) => (
    <Link
      {...rest}
      href="https://example.com/"
      endIcon={iconRight ? <Icon name="arrow-right-up" iconStyle="linear" size="min" /> : undefined}
      onClick={(e) => {
        e.preventDefault();
        onAction();
      }}
    >
      {label.trim() || 'Label'}
    </Link>
  ),
  play: async ({ args, canvas, userEvent }) => {
    const link = canvas.getByRole('link');
    if (args.state === 'disabled') {
      await expect(link).not.toHaveAttribute('href');
      await expect(link).toHaveAttribute('aria-disabled', 'true');
      return;
    }
    await expect(link).toHaveAttribute('href', 'https://example.com/');
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(getComputedStyle(link).outlineStyle).toBe('solid');
    await userEvent.keyboard('{Enter}');
    await expect(args.onAction).toHaveBeenCalled();
    link.blur();
  },
};
