import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn } from 'storybook/test';

import { Breadcrumbs, type BreadcrumbsProps } from '@box-ui/react';
import { componentParameters } from './design';
import { choiceSize, field, mode } from './controls';

type Args = Pick<BreadcrumbsProps, 'size' | 'focus' | 'state'> & {
  label1: string;
  label2: string;
  label3: string;
  onAction: (href: string) => void;
};

const meta: Meta<Args> = {
  id: 'components-breadcrumbs',
  title: 'Components/Breadcrumbs',
  tags: ['component'],
  parameters: componentParameters('Breadcrumbs'),
  args: {
    size: 'm',
    label1: 'Label',
    label2: 'Label',
    label3: 'Label',
    focus: false,
    state: 'default',
    onAction: fn(),
  },
  argTypes: {
    size: choiceSize,
    label1: field('Label 1'),
    label2: field('Label 2'),
    label3: field('Label 3'),
    focus: field('Focus', true),
    state: mode('state'),
    onAction: { table: { disable: true } },
  },
};
export default meta;

export const Variants: StoryObj<Args> = {
  name: 'Breadcrumbs',
  render: ({ label1, label2, label3, onAction, ...rest }) => (
    <Breadcrumbs
      {...rest}
      items={[label1, label2, label3].map((label, i) => ({
        label: label.trim() || 'Label',
        href: '#section-' + (i + 1),
      }))}
      onNavigate={(href, e) => {
        e.preventDefault();
        onAction(href);
      }}
    />
  ),
  play: async ({ args, canvas, userEvent }) => {
    const links = canvas.getAllByRole('link');
    await expect(links).toHaveLength(2);
    await expect(canvas.getByRole('navigation').querySelector('[aria-current="page"]')).toHaveTextContent(
      args.label3.trim() || 'Label',
    );
    if (args.state === 'disabled') {
      for (const link of links) await expect(link).not.toHaveAttribute('href');
      return;
    }
    await userEvent.tab();
    await expect(links[0]).toHaveFocus();
    await expect(getComputedStyle(links[0]).outlineStyle).toBe('solid');
    await userEvent.tab();
    await expect(links[1]).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onAction).toHaveBeenCalledWith('#section-2');
    links[1].blur();
  },
};
