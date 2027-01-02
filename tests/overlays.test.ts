import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Dialog, Drawer, Popover, Toast } from '../packages/react/src/overlays';

const modal = {
  open: false,
  onOpenChange: () => {},
  title: 'Сохранить',
  description: 'Настройки применятся сразу.',
  actionLabel: 'Сохранить',
};
describe('Модальные окна', () => {
  it('связывает заголовок и пояснение с нативным dialog и не отправляет родительскую форму', () => {
    const html = render(h(Dialog, { ...modal, cancelLabel: 'Отмена' }));
    const title = html.match(/aria-labelledby="([^"]+)"/)?.[1];
    const description = html.match(/aria-describedby="([^"]+)"/)?.[1];
    expect(html).toContain('<dialog');
    expect(html).toContain('data-size="m"');
    expect(html).toContain('<h2 id="' + title + '"');
    expect(html).toContain('<p id="' + description + '"');
    expect(html.match(/type="button"/g)).toHaveLength(3);
    expect(html.match(/box-button--l\b/g)).toHaveLength(2);
    expect(html.match(/box-button--xxs\b/g)).toHaveLength(1);
    expect(html).toContain('aria-label="Закрыть"');
    expect(html).toMatch(/<button[^>]+box-control--neutral[^>]+data-appearance="solid"[^>]+aria-label="Закрыть"/);
    expect(html).toContain('data-icon-style="bold"');
    expect(html).toContain('>Отмена</span>');
  });
  it('не создаёт ссылку на отсутствующее описание и поддерживает произвольный контент', () => {
    const html = render(
      h(Dialog, { ...modal, size: 's', description: undefined, actionLabel: undefined }, h('p', null, 'Содержимое')),
    );
    expect(html).not.toMatch(/aria-describedby|box-overlay__actions/);
    expect(html).toContain('<p>Содержимое</p>');
    expect(html).toContain('data-size="s"');
  });
  it.each(['left', 'right'] as const)('задаёт сторону %s и растягивает действие по ширине панели', (side) => {
    const html = render(h(Drawer, { ...modal, side }, h('div', null, 'Body')));
    expect(html).toContain('<div>Body</div>');
    expect(html.match(/box-button--l\b/g)).toHaveLength(1);
    expect(html.match(/box-button--xxs\b/g)).toHaveLength(1);
    expect(html).toContain('data-side="' + side + '"');
    expect(html).toContain('box-button--full-width');
    expect(html).not.toContain('data-size=');
  });
});
describe('Popover', () => {
  it.each(['m', 's'] as const)('задаёт размер %s всплывающей области отдельно от кнопки', (size) => {
    const html = render(h(Popover, { size, title: 'Title', triggerLabel: 'Label' }));
    expect(html).toContain('class="box-overlay box-popover" data-size="' + size + '"');
    expect(html).toContain('box-button--s');
  });
  it('связывает кнопку и всплывающую область, сохраняя нативное закрытие вне панели', () => {
    const html = render(h(Popover, { title: 'Заголовок', triggerLabel: 'Открыть', description: 'Описание' }));
    const id = html.match(/popovertarget="([^"]+)"/i)?.[1];
    expect(id).toBeTruthy();
    expect(html).toContain('aria-controls="' + id + '"');
    expect(html).toContain('<div id="' + id + '"');
    expect(html).toContain('popover="auto"');
    expect(html).toContain('data-size="m"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-labelledby="' + id + '-title"');
  });
});
describe('Toast', () => {
  it('показывает сообщение без захвата фокуса и не включает кнопки в текст объявления', () => {
    const html = render(h(Toast, { description: 'Отправлено', actionLabel: 'Отменить' }));
    expect(html).toMatch(/<span role="status"[^>]*>Отправлено<\/span>/);
    expect(html).not.toMatch(/autofocus|role="alert"/i);
    expect(html.match(/type="button"/g)).toHaveLength(2);
    expect(html).toContain('>Отменить</span>');
    expect(html).toContain('aria-label="Закрыть"');
    expect(html).toMatch(/<button[^>]+box-control--neutral[^>]+data-appearance="solid"[^>]+aria-label="Закрыть"/);
    expect(html).toContain('data-icon-style="bold"');
  });
  it.each(['neutral', 'information', 'positive', 'negative', 'warning'] as const)(
    'передаёт все оформления и иконку для %s',
    (status) => {
      for (const appearance of ['soft', 'solid', 'outline', 'ghost'] as const) {
        const html = render(h(Toast, { description: 'Описание', status, appearance, actionLabel: 'Label' }));
        const onColor = status !== 'neutral' && appearance === 'solid';
        const buttons = html.match(/<button[^>]*>/g)!;
        expect(buttons).toHaveLength(2);
        for (const button of buttons) {
          expect(button).toContain('box-button--xxs');
          expect(button).toContain(onColor ? 'box-control--static' : 'box-control--neutral');
          expect(button.includes('data-accent="indigo"')).toBe(onColor);
          expect(button.includes('data-contrast="default"')).toBe(onColor);
        }
        expect(buttons[0]).toContain(onColor ? 'data-appearance="soft"' : 'data-appearance="ghost"');
        expect(buttons[1]).toContain(onColor ? 'data-appearance="soft"' : 'data-appearance="solid"');
        expect(html).toContain('data-status="' + status + '"');
        expect(html).toContain('data-appearance="' + appearance + '"');
        expect(html).toContain('data-icon-style="bold"');
        expect(html).toContain(
          'data-icon="' +
            {
              neutral: 'info-circle',
              information: 'info-circle',
              positive: 'check-circle',
              negative: 'danger-circle',
              warning: 'danger-triangle',
            }[status] +
            '"',
        );
      }
    },
  );
  it('позволяет убрать кнопки', () => {
    const html = render(h(Toast, { description: 'Сохранено', dismissible: false, showIcon: false }));
    expect(html).toContain('Сохранено');
    expect(html).not.toContain('<button');
    expect(html).not.toContain('<svg');
  });
});
