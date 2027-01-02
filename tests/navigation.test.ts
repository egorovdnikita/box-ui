import { createElement as h } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  Accordion,
  Breadcrumbs,
  Link,
  Menu,
  MenuItem,
  Pagination,
  Tabs,
  Tooltip,
} from '../packages/react/src/navigation';

const items = [
  { value: 'one', label: 'Обзор', disabled: true, panel: 'Сводка' },
  { value: 'two', label: 'Файлы', panel: 'Список' },
  { value: 'three', label: 'Заметки', panel: 'Текст' },
];
const render = renderToStaticMarkup;

describe('Навигация', () => {
  it('сохраняет атрибуты ссылки, исключает отключённую ссылку из порядка Tab', () => {
    const data = { href: 'https://example.com/', children: 'Перейти', focus: true };
    const active = render(h(Link, data));
    expect(active).toContain('href="https://example.com/"');
    expect(active).toContain('data-focus="true"');
    const inactive = render(h(Link, { ...data, state: 'disabled' }));
    expect(inactive).toContain('aria-disabled="true"');
    expect(inactive).toContain('tabindex="-1"');
    expect(inactive).not.toMatch(/href=|data-focus/);
  });
  it('последняя часть пути — текущая страница без ссылки', () => {
    const html = render(h(Breadcrumbs, { items: items.map(({ value, label }) => ({ label, href: '/' + value })) }));
    expect(html.match(/<a /g)).toHaveLength(2);
    expect(html.match(/data-icon="alt-arrow-right"/g)).toHaveLength(2);
    expect(html).toContain('<span aria-current="page">Заметки</span>');
    expect(html).not.toContain('href="/three"');
  });
  it('у вкладок единственная точка входа, контент и управляющий элемент связаны в обе стороны', () => {
    const html = render(h(Tabs, { items, 'aria-label': 'Вкладки', defaultValue: 'one' }));
    expect(html.match(/role="tab"/g)).toHaveLength(3);
    expect(html.match(/tabindex="0"[^>]*aria-controls=/g)).toHaveLength(1);
    expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
    const active = html.match(/<button [^>]*aria-selected="true"[^>]*>Файлы<\/button>/)?.[0];
    const tab = active?.match(/id="([^"]+)"/)?.[1];
    const panel = active?.match(/aria-controls="([^"]+)"/)?.[1];
    expect(html).toContain('id="' + panel + '" aria-labelledby="' + tab + '" tabindex="0">Список');
    expect(html.match(/hidden=""/g)).toHaveLength(2);
  });
  it('ограничивает набор кнопок без выделения массива по числу страниц', () => {
    const html = render(h(Pagination, { pageCount: 1000000, page: 1e10 }));
    expect(html.match(/<button /g)).toHaveLength(5);
    expect(html).toContain('aria-label="Страница 1000000" aria-current="page"');
    expect(html).toMatch(/<button [^>]*disabled=""[^>]*aria-label="Следующая страница"/);
    expect(html).toContain('aria-label="Страница 999998"');
  });
  it('не позволяет перелистывать единственную страницу', () => {
    const html = render(h(Pagination, { pageCount: 1, defaultPage: -8 }));
    expect(html.match(/disabled=""/g)).toHaveLength(2);
    expect(html).toContain('aria-label="Страница 1" aria-current="page"');
  });
  it('не создаёт пустую навигацию', () => {
    expect(render(h(Pagination, { pageCount: 0 }))).toBe('');
    expect(render(h(Breadcrumbs, { items: [] }))).toBe('');
    expect(render(h(Tabs, { 'aria-label': 'Разделы', items: [] }))).toBe('');
    expect(render(h(Menu, { 'aria-label': 'Разделы', items: [] }))).toBe('');
  });
  it('раскрытие связано с описанием и может управляться извне', () => {
    const props = { label: 'Оплата', children: 'Картой', defaultExpanded: true };
    const html = render(h(Accordion, { ...props, expanded: false }));
    const panel = html.match(/aria-controls="([^"]+)"/)?.[1];
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('id="' + panel + '"');
    expect(html).toContain('hidden="">Картой');
    expect(render(h(Accordion, props))).not.toContain('hidden=""');
  });
  it('пункт меню сохраняет собственное состояние вне группы', () => {
    const html = render(h(MenuItem, { selected: true, children: 'Файлы', size: 'l' }));
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('data-icon="check"');
    expect(html).not.toContain('aria-checked');
  });
  it('проверяет одиночный выбор и disabled в меню', () => {
    const html = render(h(Menu, { items, 'aria-label': 'Меню', defaultValue: 'two', value: 'three', focus: true }));
    expect(html.match(/role="menuitemradio"/g)).toHaveLength(3);
    expect(html.match(/aria-checked="true"/g)).toHaveLength(1);
    expect(html.match(/data-focus="true"/g)).toHaveLength(1);
    expect(html).toMatch(/<button [^>]*aria-checked="true"[^>]*><span>Заметки<\/span>/);
    expect(html).not.toContain('aria-pressed');
  });
  it('скрытая подсказка не оставляет битую ссылку, открытая сохраняет внешнее описание', () => {
    const props = { children: h('button', { 'aria-describedby': 'note' }, 'Подробнее'), description: 'Описание' };
    const closed = render(h(Tooltip, props));
    expect(closed).toContain('aria-describedby="note"');
    expect(closed).not.toContain('role="tooltip"');
    const open = render(h(Tooltip, { ...props, defaultOpen: true }));
    const id = open.match(/aria-describedby="note ([^"]+)"/)?.[1];
    expect(open).toContain('role="tooltip" id="' + id + '">Описание');
  });
});
