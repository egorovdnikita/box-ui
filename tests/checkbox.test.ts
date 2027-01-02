import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Checkbox, type CheckboxProps } from '../packages/react/src/Checkbox';

const render = (props: CheckboxProps) => renderToStaticMarkup(createElement(Checkbox, props));

describe('Checkbox', () => {
  it('по умолчанию наследует скругление, а пустой индикатор использует Neutral Outline', () => {
    const html = render({ label: 'Письма' });
    expect(html).toContain('box-control--neutral');
    expect(html).toContain('data-appearance="outline"');
    expect(html).toContain('data-label-position="right"');
    expect(html).not.toContain('data-radius');
    expect(html).not.toContain('<svg');
  });
  it('поддерживает Mixed, локальное скругление и отдельный тон ошибки', () => {
    const html = render({
      label: 'Все',
      checked: 'mixed',
      radius: 'full',
      position: 'middle',
      description: 'Три из пяти',
      error: 'Нужны все',
      labelPosition: 'left',
      fullWidth: true,
    });
    for (const token of [
      'data-icon="minus"',
      'data-radius="full"',
      'data-position="middle"',
      'box-control--accent',
      'data-status="negative"',
      'aria-invalid="true"',
      'data-label-position="left"',
      'box-checkbox--fill',
    ])
      expect(html).toContain(token);
    const ids = html.match(/aria-describedby="([^"]+)"/)?.[1].split(' ') ?? [];
    expect(ids).toHaveLength(2);
    for (const id of ids) expect(html).toContain('id="' + id + '"');
  });
  it('сохраняет отметку Disabled, скрывает фокус и ошибку', () => {
    const html = render({
      'aria-label': 'Выбрать строку',
      state: 'disabled',
      checked: true,
      focus: true,
      error: 'Ошибка',
    });
    expect(html).toContain('data-icon="check"');
    expect(html).toContain('disabled=""');
    expect(html).toContain('aria-label="Выбрать строку"');
    expect(html).not.toMatch(/data-focus|Ошибка|box-checkbox__text/);
  });
  it('у выбранного пункта нет типа или статуса, ошибка принадлежит сообщению', () => {
    const selected = render({ label: 'Письма', defaultChecked: true });
    expect(selected).toContain('box-control--accent');
    expect(selected).not.toContain('data-status=');
    const invalid = render({ label: 'Письма', error: 'Выберите пункт' });
    expect(invalid).toContain('box-control--neutral');
    expect(invalid.match(/data-status=/g)).toHaveLength(1);
    expect(invalid).toMatch(/<span[^>]+data-status="negative"[^>]*>Выберите пункт/);
  });
});
