import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Textarea, type TextareaProps } from '../packages/react/src/Textarea';

const render = (props: TextareaProps) => renderToStaticMarkup(createElement(Textarea, props));
describe('Textarea', () => {
  it('показывает нативное многострочное поле M с заливкой и подписью внутри', () => {
    const html = render({ label: 'Комментарий', name: 'note', required: true, placeholder: 'Уточните адрес' });
    expect(html).toContain('box-input--m box-textarea');
    expect(html).toMatch(/class="box-input__field"[^>]+data-appearance="solid"/);
    expect(html).toContain('<textarea');
    expect(html).toContain('name="note"');
    expect(html).toContain('required=""');
    expect(html).toContain('placeholder="Уточните адрес"');
    const id = html.match(/aria-labelledby="([^"]+)"/)?.[1];
    expect(html).toContain(
      'id="' + id + '"><span class="box-textarea__caption">Комментарий</span><span aria-hidden="true">*</span>',
    );
    expect(html).not.toMatch(/data-radius|data-focus|data-invalid|<input/);
  });
  it.each([
    [{}, 3, 8],
    [{ rows: 5, maxRows: 10 }, 5, 10],
    [{ rows: 2, autoGrow: false }, 2, 2],
    [{ rows: 6, maxRows: 2 }, 6, 6],
    [{ rows: 0, maxRows: 2.9 }, 1, 2],
    [{ rows: NaN, maxRows: Infinity }, 3, 8],
  ] as const)('нормализует высоту %j', (props, min, max) => {
    const html = render({ label: 'Текст', ...props });
    expect(html).toContain('rows="' + min + '"');
    expect(html).toContain('--box-rows:' + min + ';--box-max-rows:' + max);
    expect(html).not.toMatch(/autoGrow|maxRows/);
  });
  it('сохраняет переносы и связывает счётчик, ошибку и подсказки с полем', () => {
    const html = render({
      label: 'Текст',
      defaultValue: 'А\nБ',
      maxLength: 20,
      showCounter: true,
      description: 'Пояснение',
      error: 'Ошибка',
      'aria-describedby': 'ext',
      focus: true,
      clearable: true,
    });
    expect(html).toContain('>А\nБ</textarea>');
    expect(html).toContain('>3 / 20</span>');
    expect(html).toMatch(/aria-describedby="ext \S+-description \S+-error \S+-counter"/);
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('aria-label="Очистить поле"');
    expect(html).toContain('type="button"');
  });
  it('считает CRLF одним переносом и не предлагает очистку при чтении', () => {
    const html = render({ 'aria-label': 'Текст', value: 'А\r\nБ', showCounter: true, clearable: true, readOnly: true });
    expect(html).toContain('aria-label="Текст"');
    expect(html).toContain('>3</span>');
    expect(html).not.toContain('<button');
    expect(html).toContain('readOnly=""');
  });
  it('в Disabled сохраняет значение, скрывает ошибку, очистку и фокус', () => {
    const html = render({
      'aria-labelledby': 'note',
      state: 'disabled',
      focus: true,
      clearable: true,
      error: 'Ошибка',
      defaultValue: 'Текст',
    });
    expect(html).toContain('disabled=""');
    expect(html).toContain('>Текст</textarea>');
    expect(html).not.toMatch(/data-focus|data-invalid|aria-invalid|Ошибка|<button/);
  });
});
