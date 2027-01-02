import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  Alert,
  Avatar,
  Badge,
  Counter,
  Divider,
  Progress,
  Skeleton,
  Spinner,
  Tag,
} from '../packages/react/src/display';

describe('Avatar', () => {
  it('показывает не более двух инициалов, отдельно сообщает доступное имя', () => {
    const html = render(h(Avatar, { alt: 'Имя пользователя', initials: 'АБВ' }));
    expect(html).toContain('aria-label="Имя пользователя"');
    expect(html).toContain('>АБ</span>');
    expect(html).not.toContain('<svg');
  });
  it('оставляет счётчик и подпись за границами декоративного изображения', () => {
    const html = render(
      h(Avatar, { alt: '', counter: 103, badge: 'Label', counterStatus: 'warning', badgeStatus: 'positive' }),
    );
    expect(html).toContain('aria-label="103"');
    expect(html).toContain('>99+</span>');
    expect(html).toContain('box-avatar__badge');
    expect(html).toContain('data-status="positive"');
    expect(html).toContain('data-status="warning"');
    expect(html.indexOf('</span>')).toBeLessThan(html.indexOf('box-avatar__counter'));
    expect(render(h(Avatar, { alt: 'Фото', counter: 'dot', counterLabel: 'Новое' }))).toContain('aria-label="Новое"');
  });
  it('поддерживает фотографию и декоративный значок без дублирования имени', () => {
    expect(render(h(Avatar, { src: 'https://example.com/image.png', alt: 'Профиль' }))).toContain(
      '<img src="https://example.com/image.png" alt=""',
    );
    const icon = render(h(Avatar, { alt: '' }));
    expect(icon).toContain('data-icon="user-rounded"');
    expect(icon).toContain('aria-hidden="true"');
    expect(icon).not.toContain('role="img"');
  });
});

describe('Counter', () => {
  it.each([
    [0, '0'],
    [9, '9'],
    [99, '99'],
    [100, '99+'],
    [1234, '99+'],
    [1.9, '1'],
    [-4, '0'],
    [NaN, '0'],
  ] as const)('отображает %s как %s', (value, text) => {
    const html = render(h(Counter, { value }));
    expect(html).toContain('>' + text + '</span>');
    expect(html).toContain('aria-label="' + (Number.isFinite(value) ? Math.max(0, Math.trunc(value)) : 0) + '"');
    expect(html).toContain('data-status="negative"');
  });
  it('сохраняет совместимость Badge dot с информационным статусом', () => {
    expect(render(h(Badge, { dot: true }))).toEqual(render(h(Counter, { dot: true, status: 'information' })));
  });
});
describe('Badge и Tag', () => {
  it('переключает цвет статуса независимо от оформления', () => {
    const html = render(h(Badge, { status: 'warning', appearance: 'outline', children: 'Label' }));
    expect(html).toContain('data-status="warning"');
    expect(html).toContain('data-appearance="outline"');
    expect(html).toContain('>Label</span>');
  });
  it('точка с доступным именем обозначает состояние, без него скрыта от чтения', () => {
    expect(render(h(Badge, { dot: true, 'aria-label': 'Новое' }))).toContain('role="img"');
    expect(render(h(Badge, { dot: true }))).toContain('aria-hidden="true"');
  });
  it.each(['single', 'row-first', 'row-last', 'column-first', 'column-last', 'middle'] as const)(
    'передаёт тегу позицию %s без смены оформления',
    (position) => {
      const html = render(h(Tag, { label: 'Label', position, appearance: 'outline' }));
      expect(html).toContain('data-position="' + position + '"');
      expect(html).toContain('data-appearance="outline"');
    },
  );
  it('наследует позицию группы, когда она не задана на Tag', () => {
    expect(render(h(Tag, { label: 'Label' }))).not.toContain('data-position');
  });
  it('предлагает удаление только при наличии обработчика и не отправляет форму', () => {
    expect(render(h(Tag, { label: 'Архив' }))).not.toContain('<button');
    const html = render(h(Tag, { label: 'Архив', onRemove: () => {}, focus: true }));
    expect(html).toContain('type="button"');
    expect(html).toContain('aria-label="Удалить метку «Архив»"');
    expect(html).toContain('data-focus="true"');
    expect(html).toContain('data-icon-style="bold"');
  });
});

describe('Divider и Alert', () => {
  it.each(['horizontal', 'vertical'] as const)('передаёт ориентацию %s разделителя', (orientation) => {
    const html = render(h(Divider, { orientation }));
    expect(html).toContain('role="separator"');
    expect(html).toContain('aria-orientation="' + orientation + '"');
  });
  it.each(['neutral', 'information', 'warning', 'positive', 'negative'] as const)(
    'статус %s доступен в каждом оформлении Alert',
    (status) => {
      for (const appearance of ['soft', 'solid', 'outline', 'ghost'] as const) {
        const html = render(
          h(Alert, { status, appearance, title: 'Title', description: 'Description', onDismiss: () => {} }),
        );
        expect(html).toContain('data-status="' + status + '"');
        expect(html).toContain('data-appearance="' + appearance + '"');
        const onColor = status !== 'neutral' && appearance === 'solid';
        const close = html.match(/<button[^>]*>/)?.[0] ?? '';
        expect(close).toContain('box-button--xxs');
        expect(close).toContain(onColor ? 'box-control--static' : 'box-control--neutral');
        expect(close).toContain(onColor ? 'data-appearance="soft"' : 'data-appearance="solid"');
        expect(close.includes('data-accent="indigo"')).toBe(onColor);
        expect(close.includes('data-contrast="default"')).toBe(onColor);
        expect(close.includes('data-theme="light"')).toBe(onColor);
        expect(html.match(/data-icon-style="bold"/g)).toHaveLength(2);
      }
    },
  );
  it('важность объявления независима от статуса и возможности закрытия', () => {
    const passive = render(h(Alert, { status: 'negative', title: 'Ошибка' }));
    expect(passive).toContain('role="status"');
    expect(passive).not.toContain('<button');
    const urgent = render(h(Alert, { role: 'alert', showIcon: false, title: 'Сеанс завершён', onDismiss: () => {} }));
    expect(urgent).toContain('role="alert"');
    expect(urgent).not.toContain('info-circle');
    expect(urgent).toContain('aria-label="Закрыть сообщение"');
  });
});

describe('Загрузка', () => {
  it.each([
    [120, 100, 100, 100],
    [-5, 10, 0, 0],
    [1, 4, 1, 25],
    [Number.NaN, 0, 0, 0],
    [75, Infinity, 75, 75],
  ])('нормализует %s из %s для текста, графики и чтения', (value, max, amount, percent) => {
    const html = render(h(Progress, { label: 'Отправка', value, max, showValue: true }));
    expect(html).toContain('aria-label="Отправка"');
    expect(html).toContain('aria-valuenow="' + amount + '"');
    expect(html).toContain('width:' + percent + '%');
    expect(html).toContain('>' + percent + '%</span>');
  });
  it('индикатор доступен без числового прогресса', () => {
    const html = render(h(Spinner, {}));
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-label="Загрузка"');
    expect(render(h(Spinner, { label: '' }))).not.toContain('role="status"');
  });
  it('скелет не объявляет фиктивный текст и позволяет отключить пульсацию', () => {
    const html = render(h(Skeleton, { shape: 'block', animated: false }));
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('data-shape="block"');
    expect(html).not.toContain('data-animated');
  });
});
