import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, waitFor } from 'storybook/test';
import { Avatar, type AvatarProps } from '@box-ui/react';
import { choiceSize, field, mode, variant } from './controls';
import { componentParameters } from './design';

const image = new URL('../../../../packages/icons/figma/brands/figma--original-circle-shape-true.svg', import.meta.url)
  .href;
type Args = Pick<AvatarProps, 'size' | 'alt' | 'initials' | 'counterStatus' | 'badgeStatus'> & {
  content: 'icon' | 'initials' | 'image';
  image?: string[];
  indicator: 'none' | 'number' | 'dot';
  value: number;
  showBadge: boolean;
  badge: string;
};
const meta: Meta<Args> = {
  id: 'components-avatar',
  title: 'Components/Отображение данных/Avatar',
  tags: ['component'],
  parameters: componentParameters('Avatar'),
  args: {
    size: 'm',
    content: 'icon',
    initials: 'AB',
    alt: 'Профиль',
    indicator: 'none',
    value: 8,
    counterStatus: 'negative',
    showBadge: false,
    badge: 'Label',
    badgeStatus: 'information',
  },
  argTypes: {
    size: choiceSize,
    content: variant('Content', { icon: 'Icon', initials: 'Initials', image: 'Image' }),
    image: {
      name: 'Image',
      control: { type: 'file', accept: 'image/png,image/jpeg,image/webp,image/avif' },
      if: { arg: 'content', eq: 'image' },
      table: { category: 'Variants' },
    },
    initials: {
      ...field('Initials'),
      if: { arg: 'content', neq: 'icon' },
      description: 'Если изображение не загрузилось, показываются инициалы. Для значка профиля оставьте поле пустым.',
    },
    alt: {
      ...field('Alt'),
      description: 'Пустая строка скрывает декоративную фотографию от программ чтения с экрана.',
    },
    indicator: variant('Counter', { none: 'None', number: 'Number', dot: 'Dot' }),
    value: {
      name: 'Value',
      control: { type: 'number', min: 0, step: 1 },
      if: { arg: 'indicator', eq: 'number' },
      table: { category: 'Variants' },
    },
    counterStatus: { ...mode('status'), name: 'Counter Status', if: { arg: 'indicator', neq: 'none' } },
    showBadge: field('Show Badge', true),
    badge: { ...field('Badge'), if: { arg: 'showBadge' } },
    badgeStatus: { ...mode('status'), name: 'Badge Status', if: { arg: 'showBadge' } },
  },
};
export default meta;

export const Variants: StoryObj<Args> = {
  name: 'Avatar',
  render: ({ content, initials, image: files, indicator, value, showBadge, badge, ...args }) => (
    <Avatar
      {...args}
      src={content === 'image' ? files?.[0] || image : undefined}
      initials={content !== 'icon' ? initials : undefined}
      counter={indicator === 'none' ? undefined : indicator === 'dot' ? 'dot' : value}
      counterLabel={indicator === 'dot' ? 'Новое' : undefined}
      badge={showBadge ? badge || 'Label' : undefined}
    />
  ),
  play: async ({ canvasElement, args }) => {
    const avatar = canvasElement.querySelector('.box-avatar')!;
    const portrait = avatar.querySelector('.box-avatar__portrait')!;
    if (args.alt) await expect(portrait).toHaveAccessibleName(args.alt);
    else await expect(portrait).toHaveAttribute('aria-hidden', 'true');
    const { height, width } = avatar.getBoundingClientRect();
    await expect(width).toBe(height);
    if (args.content === 'image') {
      await waitFor(() =>
        expect(
          !!portrait.querySelector('img')?.naturalWidth || !!portrait.textContent || !!portrait.querySelector('svg'),
        ).toBe(true),
      );
      if (!args.image?.length) await expect(portrait.querySelector('img')?.naturalWidth).toBeGreaterThan(0);
    } else if (args.content === 'initials' && args.initials?.trim())
      await expect(portrait.textContent).toBe(Array.from(args.initials.trim()).slice(0, 2).join(''));
    else await expect(portrait.querySelector('[data-icon="user-rounded"]')).toBeInTheDocument();
    await expect(avatar.querySelectorAll('.box-avatar__counter')).toHaveLength(args.indicator === 'none' ? 0 : 1);
    await expect(avatar.querySelectorAll('.box-avatar__badge')).toHaveLength(args.showBadge ? 1 : 0);
  },
};
