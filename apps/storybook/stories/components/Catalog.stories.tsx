import type { ReactNode } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { addons } from 'storybook/preview-api';
import { SELECT_STORY } from 'storybook/internal/core-events';
import { expect } from 'storybook/test';
import { Icon } from '@box-ui/icons';
import {
  Accordion,
  Alert,
  Avatar,
  Badge,
  Breadcrumbs,
  Button,
  Counter,
  Checkbox,
  Divider,
  FileUpload,
  IconButton,
  Input,
  Link,
  Menu,
  MenuItem,
  NumberInput,
  Pagination,
  PinInput,
  Progress,
  RadioButton,
  SegmentedControl,
  Select,
  Skeleton,
  Slider,
  Spinner,
  Switch,
  Tabs,
  Tag,
  Textarea,
  Tooltip,
} from '@box-ui/react';
import { ChromeIcon, Page, Section } from '../_ui';
import { OverlayPreview } from './OverlayPreview';
import './catalog.css';

const meta: Meta = {
  id: 'components-catalog',
  title: 'Components/Каталог',
  parameters: { layout: 'fullscreen', options: { showPanel: false } },
};
export default meta;

const options = [
  { value: 'first', label: 'Label' },
  { value: 'second', label: 'Label' },
];
const groups: { title: string; items: [string, ReactNode][] }[] = [
  {
    title: 'Действия и выбор',
    items: [
      [
        'Button',
        <Button size="s" startIcon={<Icon name="add-circle" />}>
          Label
        </Button>,
      ],
      ['Icon Button', <IconButton size="s" aria-label="Добавить" icon={<Icon name="add-circle" />} />],
      ['Checkbox', <Checkbox label="Label" defaultChecked />],
      ['Radio Button', <RadioButton label="Label" name="catalog-radio" value="first" defaultChecked />],
      ['Switch', <Switch label="Label" defaultChecked />],
      [
        'Focus',
        <Button family="neutral" size="s" data-focus-visible>
          Label
        </Button>,
      ],
    ],
  },
  {
    title: 'Ввод данных',
    items: [
      ['Input', <Input label="Label" defaultValue="Value" />],
      ['Textarea', <Textarea label="Label" defaultValue="Value" rows={2} />],
      ['Select', <Select label="Label" options={options} />],
      ['Number Input', <NumberInput label="Label" defaultValue={1} />],
      ['Slider', <Slider label="Label" defaultValue={60} />],
      ['Segmented Control', <SegmentedControl options={options} label="Label" />],
      ['File Upload', <FileUpload size="s" label="Label" />],
      ['Pin Input', <PinInput size="s" defaultValue="123" label="Label" />],
    ],
  },
  {
    title: 'Навигация и раскрытие',
    items: [
      [
        'Link',
        <Link href="#catalog" endIcon={<Icon name="arrow-right" size="min" iconStyle="linear" />}>
          Label
        </Link>,
      ],
      [
        'Tabs',
        <Tabs
          aria-label="Вкладки"
          items={[
            { ...options[0], counter: 8 },
            { ...options[1], counter: 'dot' },
          ]}
        />,
      ],
      [
        'Breadcrumbs',
        <Breadcrumbs
          items={[
            { href: '#first', label: 'Label' },
            { href: '#second', label: 'Label' },
          ]}
        />,
      ],
      ['Pagination', <Pagination size="s" pageCount={3} page={2} />],
      [
        'Accordion',
        <Accordion label="Label" defaultExpanded>
          Description
        </Accordion>,
      ],
      [
        'Menu Item',
        <MenuItem selected startIcon={<Icon name="default" />}>
          Label
        </MenuItem>,
      ],
      ['Menu', <Menu aria-label="Меню" items={options} size="s" />],
      [
        'Tooltip',
        <Tooltip description="Description" defaultOpen className="sb-catalog__tooltip">
          <IconButton
            family="neutral"
            appearance="ghost"
            size="xxs"
            aria-label="Подсказка"
            icon={<Icon name="question-circle" size="3xs" iconStyle="bold" />}
          />
        </Tooltip>,
      ],
    ],
  },
  {
    title: 'Отображение данных',
    items: [
      [
        'Avatar',
        <>
          <Avatar alt="" initials="AB" counter="dot" />
          <Avatar alt="" badge="VIP" />
        </>,
      ],
      [
        'Badge',
        <>
          <Badge status="positive">Label</Badge>
          <Badge status="information">Label</Badge>
        </>,
      ],
      [
        'Counter',
        <>
          <Counter dot aria-label="Новые сообщения" />
          <Counter value={8} />
          <Counter value={120} />
        </>,
      ],
      ['Tag', <Tag label="Label" startIcon={<Icon name="default" />} />],
      ['Divider', <Divider />],
    ],
  },
  {
    title: 'Загрузка и обратная связь',
    items: [
      ['Progress', <Progress label="Label" value={60} showLabel showValue />],
      ['Spinner', <Spinner />],
      [
        'Skeleton',
        <div className="sb-catalog__skeleton">
          <Skeleton shape="circle" />
          <div>
            <Skeleton />
            <Skeleton />
          </div>
        </div>,
      ],
      ['Alert', <Alert title="Title" description="Description" />],
    ],
  },
  {
    title: 'Окна и уведомления',
    items: [
      ['Dialog', <OverlayPreview kind="Dialog" />],
      ['Drawer', <OverlayPreview kind="Drawer" />],
      ['Popover', <OverlayPreview kind="Popover" />],
      ['Toast', <OverlayPreview kind="Toast" />],
    ],
  },
];

function Catalog() {
  const total = groups.reduce((count, group) => count + group.items.length, 0);
  return (
    <Page
      title="Каталог компонентов"
      lead={`${total} компонентов. Выберите любой, чтобы посмотреть состояния и настроить свойства.`}
    >
      {groups.map(({ title, items }) => (
        <Section key={title} title={title}>
          <div className="sb-catalog" data-count={items.length}>
            {items.map(([name, preview]) => {
              const storyId = 'components-' + name.toLowerCase().replaceAll(' ', '-') + '--variants';
              return (
                <div className="sb-card sb-card--link sb-catalog__tile" key={name}>
                  <div className="sb-catalog__preview" inert aria-hidden="true">
                    <div>{preview}</div>
                  </div>
                  <button
                    type="button"
                    className="sb-catalog__open"
                    onClick={() => addons.getChannel().emit(SELECT_STORY, { storyId })}
                  >
                    <span>{name}</span>
                    <span className="sb-card__arrow" aria-hidden="true">
                      <ChromeIcon name="arrow-right" size={16} />
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </Section>
      ))}
    </Page>
  );
}

export const Overview: StoryObj = {
  name: 'Каталог',
  render: () => <Catalog />,
  play: async ({ canvasElement }) => {
    const buttons = Array.from(canvasElement.querySelectorAll('.sb-catalog__open'));
    await expect(new Set(buttons.map((button) => button.textContent)).size).toBe(35);
    const previews = canvasElement.querySelectorAll<HTMLElement>('.sb-catalog__preview[inert]');
    await expect(previews).toHaveLength(buttons.length);
    const overflow = Array.from(previews).filter((preview) => preview.scrollWidth > preview.clientWidth + 1);
    await expect(overflow.map((preview) => preview.nextElementSibling?.textContent)).toEqual([]);
    await expect(canvasElement.querySelectorAll('.sb-catalog__open :is(button,input,a)')).toHaveLength(0);
  },
};
