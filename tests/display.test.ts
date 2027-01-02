import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Alert, Avatar, Badge, Card, Divider, Progress, Skeleton, Spinner, Tag } from '../packages/react/src/display';

describe('Avatar', () => {
  it('показывает не более двух инициалов, отдельно сообщает доступное имя', () => {
    const html = render(h(Avatar, { alt: 'Имя пользователя', initials: 'АБВ' }));
    expect(html).toContain('aria-label="Имя пользователя"');
    expect(html).toContain('>АБ</span>');
    expect(html).not.toContain('<svg');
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
  it('предлагает удаление только при наличии обработчика и не отправляет форму', () => {
    expect(render(h(Tag, { label: 'Архив' }))).not.toContain('<button');
    const html = render(h(Tag, { label: 'Архив', onRemove: () => {}, focus: true }));
    expect(html).toContain('type="button"');
    expect(html).toContain('aria-label="Удалить метку «Архив»"');
    expect(html).toContain('data-focus="true"');
  });
});

describe('Divider, Card и Alert', () => {
  it.each(['horizontal', 'vertical'] as const)('передаёт ориентацию %s разделителя', (orientation) => {
    const html = render(h(Divider, { orientation }));
    expect(html).toContain('role="separator"');
    expect(html).toContain('aria-orientation="' + orientation + '"');
  });
  it('карточка принимает произвольное содержимое и не вставляет пустое пояснение', () => {
    const html = render(h(Card, { title: 'Заголовок', surface: 'outline' }, h('a', { href: '#details' }, 'Подробнее')));
    expect(html).toContain('data-surface="outline"');
    expect(html).toContain('href="#details"');
    expect(html).not.toContain('box-card__description');
  });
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
