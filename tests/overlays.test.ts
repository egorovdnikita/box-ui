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
    expect(html).toContain('aria-label="Закрыть"');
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
    const html = render(h(Drawer, { ...modal, side }));
    expect(html).toContain('data-side="' + side + '"');
    expect(html).toContain('box-button--full-width');
    expect(html).not.toContain('data-size=');
  });
});
describe('Popover', () => {
  it('связывает кнопку и всплывающую область, сохраняя нативное закрытие вне панели', () => {
    const html = render(h(Popover, { title: 'Заголовок', triggerLabel: 'Открыть', description: 'Описание' }));
    const id = html.match(/popovertarget="([^"]+)"/i)?.[1];
    expect(id).toBeTruthy();
    expect(html).toContain('aria-controls="' + id + '"');
    expect(html).toContain('<div id="' + id + '"');
    expect(html).toContain('popover="auto"');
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
  });
  it('позволяет убрать кнопки', () => {
    const html = render(h(Toast, { description: 'Сохранено', dismissible: false }));
    expect(html).toContain('Сохранено');
    expect(html).not.toContain('<button');
  });
});
