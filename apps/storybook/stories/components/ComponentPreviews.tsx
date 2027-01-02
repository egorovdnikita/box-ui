import type { ReactNode } from 'react';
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
import { OverlayPreview } from './OverlayPreview';

const options = [
  { value: 'first', label: 'Личные' },
  { value: 'second', label: 'Общие' },
];
export const previews: Record<string, ReactNode> = {
  Button: <Button size="l">Продолжить</Button>,
  Checkbox: <Checkbox label="Получать уведомления" description="О новых сообщениях" defaultChecked />,
  Focus: (
    <Button size="m" data-focus-visible>
      Далее
    </Button>
  ),
  'Icon Button': <IconButton size="s" aria-label="Добавить" icon={<Icon name="add-circle" />} />,
  'Radio Button': (
    <RadioButton label="Курьером" description="Доставка с 10 до 18" name="catalog-radio" value="first" defaultChecked />
  ),
  'Segmented Control': (
    <SegmentedControl
      options={[
        { value: 'day', label: 'День' },
        { value: 'week', label: 'Неделя' },
        { value: 'month', label: 'Месяц' },
      ]}
      label="Период"
    />
  ),
  Slider: <Slider label="Громкость" defaultValue={60} />,
  Switch: <Switch label="Уведомления" description="О новых сообщениях" defaultChecked />,
  'File Upload': <FileUpload size="s" label="Загрузите документ" />,
  Input: <Input label="Электронная почта" defaultValue="mail@example.com" />,
  'Number Input': <NumberInput label="Кол-во" defaultValue={2} />,
  'Pin Input': <PinInput size="s" defaultValue="123" label="Код" />,
  Select: <Select label="Город" options={[{ value: 'moscow', label: 'Москва' }]} />,
  Textarea: <Textarea label="Комментарий" defaultValue="Позвоните за пять минут до приезда." rows={2} />,
  Accordion: (
    <Accordion label="Срок доставки" defaultExpanded>
      От двух до пяти дней
    </Accordion>
  ),
  Breadcrumbs: (
    <Breadcrumbs
      items={[
        { href: '#first', label: 'Проекты' },
        { href: '#second', label: 'Команда' },
      ]}
    />
  ),
  Link: (
    <Link href="#catalog" endIcon={<Icon name="arrow-right" size="min" iconStyle="linear" />}>
      Подробнее
    </Link>
  ),
  Menu: <Menu aria-label="Меню" items={options} size="s" />,
  'Menu Item': (
    <MenuItem selected startIcon={<Icon name="default" />}>
      Профиль
    </MenuItem>
  ),
  Pagination: <Pagination size="s" pageCount={3} page={2} />,
  Tabs: (
    <Tabs
      aria-label="Вкладки"
      items={[
        { ...options[0], counter: 8 },
        { ...options[1], counter: 'dot' },
      ]}
    />
  ),
  Avatar: (
    <>
      <Avatar alt="" initials="AB" counter="dot" />
      <Avatar alt="" badge="VIP" />
    </>
  ),
  Badge: (
    <>
      <Badge status="positive">Готово</Badge>
      <Badge status="information">В работе</Badge>
    </>
  ),
  Counter: (
    <>
      <Counter dot aria-label="Новые сообщения" />
      <Counter value={8} />
      <Counter value={120} />
    </>
  ),
  Divider: <Divider />,
  Tag: <Tag label="Дизайн" startIcon={<Icon name="default" />} />,
  Alert: <Alert title="Новая версия" description="Обновите приложение." />,
  Progress: <Progress label="Загрузка" value={60} showLabel showValue />,
  Skeleton: (
    <div className="sb-catalog__skeleton">
      <Skeleton shape="circle" />
      <div>
        <Skeleton />
        <Skeleton />
      </div>
    </div>
  ),
  Spinner: <Spinner />,
  Toast: <OverlayPreview kind="Toast" />,
  Dialog: <OverlayPreview kind="Dialog" />,
  Drawer: <OverlayPreview kind="Drawer" />,
  Popover: <OverlayPreview kind="Popover" />,
  Tooltip: (
    <Tooltip description="Узнать подробнее" defaultOpen className="sb-catalog__tooltip">
      <IconButton
        family="neutral"
        appearance="ghost"
        size="xxs"
        aria-label="Подсказка"
        className="box-tooltip__trigger"
        icon={<Icon name="question-circle" size="3xs" iconStyle="bold" />}
      />
    </Tooltip>
  ),
};
