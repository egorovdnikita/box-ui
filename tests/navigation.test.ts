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
  PaginationItem,
  TabItem,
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
    expect(html.match(/data-icon-style="linear"/g)).toHaveLength(2);
    expect(render(h(Breadcrumbs, { items: [{ label: 'Раздел', href: '/' }] }))).not.toContain('<a ');
  });
  it('у вкладок единственная точка входа, контент и управляющий элемент связаны в обе стороны', () => {
    const html = render(h(Tabs, { items, 'aria-label': 'Вкладки', defaultValue: 'one' }));
    expect(html.match(/role="tab"/g)).toHaveLength(3);
    expect(html.match(/tabindex="0"[^>]*aria-controls=/g)).toHaveLength(1);
    expect(html.match(/aria-selected="true"/g)).toHaveLength(1);
    const active = html.match(
      /<button [^>]*aria-selected="true"[^>]*><span class="box-nav-text">Файлы<\/span><\/button>/,
    )?.[0];
    const tab = active?.match(/id="([^"]+)"/)?.[1];
    const panel = active?.match(/aria-controls="([^"]+)"/)?.[1];
    expect(html).toContain('id="' + panel + '" aria-labelledby="' + tab + '" tabindex="0">Список');
    expect(html.match(/hidden=""/g)).toHaveLength(2);
  });
  it('ограничивает набор кнопок без выделения массива по числу страниц', () => {
    const html = render(h(Pagination, { pageCount: 1000000, page: 1e10 }));
    expect(html.match(/<button /g)).toHaveLength(8);
    expect(html).toContain('aria-label="Страница 1000000" aria-current="page"');
    expect(html).toMatch(/<button [^>]*disabled=""[^>]*aria-label="Следующая страница"/);
    expect(html).toContain('aria-label="Страница 999998"');
  });
  it('не позволяет перелистывать единственную страницу', () => {
    const html = render(h(Pagination, { pageCount: 1, defaultPage: -8 }));
    expect(html.match(/disabled=""/g)).toHaveLength(2);
    expect(html).toContain('aria-label="Страница 1" aria-current="page"');
  });
  it('оставляет стрелки снаружи списка номеров, управляемая страница важнее начальной', () => {
    const html = render(h(Pagination, { pageCount: 20, page: 10, defaultPage: 2 }));
    const [before, list, after] = html.split(/<ol[^>]*>|<\/ol>/);
    expect(before).toContain('aria-label="Предыдущая страница"');
    expect(after).toContain('aria-label="Следующая страница"');
    expect(list.match(/<li[ >]/g)).toHaveLength(7);
    expect(list.match(/<li aria-hidden="true"/g)).toHaveLength(2);
    expect(list.match(/<button /g)).toHaveLength(5);
    expect(list).toContain('aria-label="Страница 10" aria-current="page"');
    expect(list).not.toContain('aria-label="Страница 2"');
    expect(list).not.toContain('data-icon=');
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
    expect(html).toMatch(/<button [^>]*aria-checked="true"[^>]*><span class="box-nav-text">Заметки<\/span>/);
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

describe('Вложенные элементы навигации', () => {
  it('показывает иконку, вторую строку и один индикатор в отдельной вкладке', () => {
    const html = render(
      h(TabItem, {
        label: 'Почта',
        sublabel: 'Входящие',
        counter: 120,
        startIcon: h('span', null, 'A'),
        selected: true,
      }),
    );
    expect(html).toContain('aria-pressed="true"');
    expect(html).toContain('Входящие');
    expect(html).toContain('box-nav-icon');
    expect(html).toContain('box-counter');
    expect(html).toContain('99+');
    expect(html).not.toContain('box-badge');
  });
  it('разрешает разное содержимое и состояние каждой вкладки', () => {
    const html = render(
      h(Tabs, {
        'aria-label': 'Вкладки',
        items: [
          { value: 'a', label: 'Почта', state: 'disabled', counter: 'dot' },
          { value: 'b', label: 'Чаты', badge: 'Новое' },
          { value: 'c', label: 'Архив', state: 'hover' },
          { value: 'd', label: 'Спам', counter: 0 },
        ],
      }),
    );
    expect(html.match(/role="tab"/g)).toHaveLength(4);
    expect(html).toContain('data-dot="true"');
    expect(html).toContain('box-badge');
    expect(html).toContain('data-state="hover"');
    expect(html).toMatch(/aria-selected="true"[^>]*><span class="box-nav-text">Чаты/);
  });
  it.each([
    [1, 1, '1'],
    [3, 2, '1 2 3'],
    [7, 4, '1 2 3 4 5 6 7'],
    [10, 1, '1 2 3 4 5 … 10'],
    [10, 4, '1 2 3 4 5 … 10'],
    [10, 5, '1 … 4 5 6 … 10'],
    [10, 7, '1 … 6 7 8 9 10'],
    [10, 10, '1 … 6 7 8 9 10'],
  ] as const)('собирает страницы при количестве %i и текущей %i', (pageCount, page, expected) => {
    const html = render(h(Pagination, { pageCount, page }));
    expect(Array.from(html.matchAll(/>([0-9]+|…)<\/(button|span)>/g), (match) => match[1]).join(' ')).toBe(expected);
    expect(html.match(/aria-current="page"/g)).toHaveLength(1);
  });
  it('у выбранной страницы заливка, у многоточия нет клика или Tab', () => {
    const selected = render(h(PaginationItem, { type: 'page', page: 3, selected: true, state: 'active' }));
    expect(selected).toContain('data-appearance="solid"');
    expect(selected).toContain('data-state="active"');
    expect(selected).toContain('aria-current="page"');
    const ellipsis = render(h(PaginationItem, { type: 'ellipsis' }));
    expect(ellipsis).not.toMatch(/button|tabindex/);
    expect(ellipsis).toContain('aria-hidden="true"');
  });
  it('оставляет внутри аккордеона любое содержимое, включая интерактивные элементы', () => {
    const html = render(
      h(Accordion, {
        label: 'Настройки',
        defaultExpanded: true,
        children: h('button', { type: 'button' }, 'Сохранить'),
      }),
    );
    expect(html).toContain('<button type="button">Сохранить</button>');
    expect(html).toContain('data-icon-style="linear"');
  });
  it('скрывает форму целиком, сохраняя её за пределами кнопки раскрытия', () => {
    const children = h('form', null, h('input', { defaultValue: 'Текст' }), h('button', null, 'Сохранить'));
    for (const expanded of [true, false]) {
      const html = render(h(Accordion, { label: 'Настройки', expanded, children }));
      const [header, panel] = html.split('</h3>');
      expect(header).not.toContain('<form');
      expect(header).toContain('aria-expanded="' + expanded + '"');
      expect(panel.includes('hidden=""')).toBe(!expanded);
      expect(panel).toContain('<form><input value="Текст"/><button>Сохранить</button></form>');
    }
  });
});
