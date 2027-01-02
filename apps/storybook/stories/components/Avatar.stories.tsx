import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { Avatar, type AvatarProps } from '@box-ui/react';
import { choiceSize, field, variant } from './controls';
import { componentParameters } from './design';

type Args = Pick<AvatarProps, 'size' | 'alt' | 'initials'> & { content: 'icon' | 'initials' };
const meta: Meta<Args> = {
  id: 'components-avatar',
  title: 'Components/Avatar',
  tags: ['component'],
  parameters: componentParameters('Avatar'),
  args: { size: 'm', content: 'icon', initials: 'AB', alt: 'Профиль' },
  argTypes: {
    size: choiceSize,
    content: variant('Content', { icon: 'Icon', initials: 'Initials' }),
    initials: { ...field('Initials'), if: { arg: 'content', eq: 'initials' } },
    alt: { ...field('Alt'), description: 'Пустая строка скрывает декоративный аватар от программ чтения с экрана.' },
  },
};
export default meta;

export const Variants: StoryObj<Args> = {
  name: 'Avatar',
  render: ({ content, initials, ...args }) => (
    <Avatar {...args} initials={content === 'initials' ? initials : undefined} />
  ),
  play: async ({ canvas, canvasElement, args }) => {
    const avatar = canvasElement.querySelector('.box-avatar')!;
    if (args.alt) await expect(canvas.getByRole('img', { name: args.alt })).toBe(avatar);
    else await expect(avatar).toHaveAttribute('aria-hidden', 'true');
    const { height, width } = avatar.getBoundingClientRect();
    await expect(width).toBe(height);
    const text = args.content === 'initials' ? args.initials?.trim() : '';
    if (text) await expect(avatar.textContent).toBe(Array.from(text).slice(0, 2).join(''));
    else await expect(avatar.querySelector('[data-icon="user-rounded"]')).toBeInTheDocument();
  },
};
