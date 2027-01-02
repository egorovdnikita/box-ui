import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RadioButton, type RadioButtonProps } from '../packages/react/src/RadioButton';

const render = (props: RadioButtonProps) => renderToStaticMarkup(createElement(RadioButton, props));
const option = { name: 'delivery', value: 'courier', label: 'Курьером' };

describe('Radio Button', () => {
  it('оставляет выбор и значение формы нативному полю', () => {
    const html = render({ ...option, required: true, defaultChecked: true });
    expect(html).toContain('type="radio"');
    expect(html).toContain('name="delivery"');
    expect(html).toContain('value="courier"');
    expect(html).toContain('checked=""');
    expect(html).toContain('required=""');
    expect(html).not.toMatch(/data-radius|data-position|aria-checked|mixed/);
  });
  it('отделяет имя от пояснения и сохраняет связь с ошибкой группы', () => {
    const html = render({ ...option, description: 'Завтра', 'aria-describedby': 'delivery-error' });
    const id = html.match(/aria-labelledby="([^"]+)"/)?.[1];
    const detail = html.match(/aria-describedby="delivery-error ([^"]+)"/)?.[1];
    expect(html).toContain(`id="${id}">Курьером`);
    expect(html).toContain(`id="${detail}" class="box-radio__description">Завтра`);
  });
  it('оставляет доступное имя при скрытой подписи, в Disabled скрывает фокус', () => {
    const html = render({ name: 'delivery', value: 1, 'aria-label': 'Самовывоз', state: 'disabled', focus: true });
    expect(html).toContain('aria-label="Самовывоз"');
    expect(html).toContain(' disabled=""');
    expect(html).not.toMatch(/data-focus|box-radio__text/);
  });
  it('поддерживает управляемый выбор, положение подписи и Fill', () => {
    const html = render({
      ...option,
      checked: false,
      onChange: () => {},
      size: 'l',
      labelPosition: 'left',
      fullWidth: true,
      focus: true,
    });
    expect(html).not.toContain('checked=""');
    for (const s of ['box-radio--l', 'box-radio--fill', 'data-label-position="left"', 'data-focus="true"'])
      expect(html).toContain(s);
  });
});
