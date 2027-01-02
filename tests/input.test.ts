import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Input, type InputProps } from '../packages/react/src/Input';

const render = (props: InputProps) => renderToStaticMarkup(createElement(Input, props));

describe('Input', () => {
  it('отделяет имя от подсказки и передаёт нативные атрибуты полю', () => {
    const html = render({
      label: 'Почта',
      type: 'email',
      name: 'email',
      placeholder: 'name@example.com',
      autoComplete: 'email',
      required: true,
    });
    const id = html.match(/aria-labelledby="([^"]+)"/)?.[1];
    expect(html).toContain('id="' + id + '">Почта</span>');
    expect(html).toContain('box-input--m');
    expect(html).toContain('data-appearance="outline"');
    for (const attr of [
      'name="email"',
      'type="email"',
      'autoComplete="email"',
      'placeholder="name@example.com"',
      'required=""',
    ])
      expect(html).toContain(attr);
    expect(html).not.toMatch(/aria-invalid|data-focus|data-radius|aria-describedby/);
  });

  it('объединяет внешнее описание, пояснение и ошибку без потери значения', () => {
    const html = render({
      label: 'Почта',
      defaultValue: 'name',
      description: 'Рабочий адрес',
      error: 'Укажите домен',
      'aria-describedby': 'hint',
      focus: true,
    });
    const ids = html.match(/aria-describedby="hint ([^"]+)"/)?.[1].split(' ');
    expect(ids).toHaveLength(2);
    expect(html).toContain('id="' + ids?.[0] + '" class="box-input__description">Рабочий адрес');
    expect(html).toContain('id="' + ids?.[1] + '" class="box-input__error">Укажите домен');
    for (const attr of ['aria-invalid="true"', 'data-invalid="true"', 'data-focus="true"', 'value="name"'])
      expect(html).toContain(attr);
  });

  it('сохраняет внешнее имя без Label, исключает иконки из доступного имени', () => {
    const html = render({
      'aria-labelledby': 'title',
      startIcon: 'A',
      endIcon: 'B',
      size: 's',
      position: 'row-first',
      description: 'Формат адреса',
    });
    expect(html).toContain('aria-labelledby="title"');
    expect(html).toContain('data-position="row-first"');
    expect(html).toContain('box-input--s');
    expect(html.match(/aria-hidden="true"/g)).toHaveLength(2);
    expect(html).toContain('Формат адреса');
    // @ts-expect-error Одна подсказка не заменяет доступное имя.
    render({ placeholder: 'Почта' });
    // @ts-expect-error У Checkbox есть отдельный компонент.
    render({ label: 'Выбрать', type: 'checkbox' });
  });

  it.each([{ state: 'disabled' as const }, { disabled: true }])(
    'в Disabled скрывает ошибку и Focus, оставляет значение и пояснение',
    (props) => {
      const html = render({
        ...props,
        label: 'Почта',
        value: 'name@example.com',
        focus: true,
        description: 'Адрес',
        error: 'Ошибка',
      });
      expect(html).toContain('disabled=""');
      expect(html).toContain('value="name@example.com"');
      expect(html).toContain('Адрес');
      expect(html).not.toMatch(/data-focus|data-invalid|aria-invalid|Ошибка/);
    },
  );

  it('только чтение сохраняет возможность фокуса и отправки значения', () => {
    const html = render({ label: 'Номер', readOnly: true, value: '123', name: 'code', focus: true });
    expect(html).toContain('readOnly=""');
    expect(html).toContain('data-focus="true"');
    expect(html).not.toContain('disabled');
  });
});
