import { createElement } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import {
  FileUpload,
  NumberInput,
  PinInput,
  Rating,
  SegmentedControl,
  Select,
  Slider,
} from '../packages/react/src/fields';

const options = [
  { label: 'Первый', value: 'a' },
  { label: 'Второй', value: 'b', disabled: true },
];
describe('Поля выбора и ввода', () => {
  it('Select передаёт настоящее значение формы, отображает подпись и блокирует отдельный пункт', () => {
    const html = render(
      createElement(Select, {
        label: 'Режим',
        name: 'mode',
        options,
        defaultValue: 'a',
        required: true,
        description: 'Выберите режим',
        error: 'Ошибка',
        'aria-describedby': 'hint',
      }),
    );
    expect(html).toContain('<select');
    expect(html).toContain('name="mode"');
    expect(html).toContain('required=""');
    expect(html).toMatch(/<option[^>]*value="a"[^>]*selected=""[^>]*>Первый/);
    expect(html).toMatch(/<option[^>]*value="b"[^>]*disabled=""[^>]*>Второй/);
    expect(html).toContain('aria-invalid="true"');
    expect(html).toMatch(/aria-describedby="hint \S+-description \S+-error"/);
    expect(html).toContain('data-icon="alt-arrow-down"');
  });
  it('Number Input сохраняет дробный шаг и ограничивает кнопки значениями min и max', () => {
    for (const value of [0, 1]) {
      const html = render(createElement(NumberInput, { label: 'Вес', defaultValue: value, min: 0, max: 1, step: 0.1 }));
      expect(html).toContain('type="number"');
      expect(html).toContain('step="0.1"');
      expect(html.match(/type="button"/g)).toHaveLength(2);
      expect(html.match(/<button[^>]*disabled=""/g)).toHaveLength(1);
      expect(html).toContain('disabled="" aria-label="' + (value ? 'Увеличить' : 'Уменьшить') + '"');
    }
  });
  it('Number Input в режиме чтения можно выделить, обе кнопки недоступны', () => {
    const html = render(createElement(NumberInput, { label: 'Количество', value: 2, readOnly: true }));
    expect(html).toContain('readOnly=""');
    expect(html.match(/disabled=""/g)).toHaveLength(2);
  });
  it('File Upload не подставляет имя существующего файла в нативное поле', () => {
    const html = render(
      createElement(FileUpload, {
        label: 'Документ',
        name: 'doc',
        fileName: 'example.txt',
        required: true,
        accept: '.txt',
      }),
    );
    expect(html).toContain('type="file"');
    expect(html).toContain('accept=".txt"');
    expect(html).toContain('>example.txt</span>');
    expect(html).toContain('aria-label="Удалить файл"');
    expect(html).not.toMatch(/<input[^>]*(value=|required=)/);
  });
  it('Slider учитывает смещённый диапазон и не делит на ноль при равных границах', () => {
    const html = render(createElement(Slider, { label: 'Уровень', min: -10, max: 30, defaultValue: 0 }));
    expect(html).toContain('type="range"');
    expect(html).toContain('--box-slider-progress:0.25');
    const single = render(createElement(Slider, { label: 'Уровень', min: 5, max: 5, step: 0 }));
    expect(single).toContain('--box-slider-progress:0');
    expect(single).not.toMatch(/NaN|Infinity/);
  });
  it('Segmented Control выбирает первый доступный сегмент и сохраняет имя группы', () => {
    const html = render(
      createElement(SegmentedControl, { label: 'Вид', name: 'view', options: [options[1], options[0]] }),
    );
    expect(html).toContain('role="radiogroup"');
    expect(html.match(/name="view"/g)).toHaveLength(2);
    expect(html).toMatch(/<input[^>]*checked=""[^>]*value="a"/);
    expect(html.match(/checked=""/g)).toHaveLength(1);
  });
  it('Rating не отправляет оценку, пока ничего не выбрано', () => {
    const empty = render(createElement(Rating, { label: 'Оценка' }));
    expect(empty.match(/type="radio"/g)).toHaveLength(5);
    expect(empty).not.toContain('checked=""');
    const filled = render(createElement(Rating, { label: 'Оценка', value: 3 }));
    expect(filled).toMatch(/<input[^>]*aria-label="3 из 5"[^>]*checked=""/);
  });
  it('Pin Input очищает нецифровые символы, оставляет начальный ноль и ограничивает длину', () => {
    const html = render(createElement(PinInput, { label: 'Код', name: 'otp', defaultValue: '0 12-345', masked: true }));
    expect(html.match(/<input/g)).toHaveLength(1);
    expect(html).toContain('value="0123"');
    expect(html).toContain('autoComplete="one-time-code"');
    expect(html).toContain('type="password"');
    expect(html.match(/>•<\/span>/g)).toHaveLength(4);
  });
  it('в состоянии Disabled у поля нет рамки Focus и ошибки', () => {
    const html = render(
      createElement(PinInput, { label: 'Код', state: 'disabled', length: 6, focus: true, error: 'Ошибка' }),
    );
    expect(html).toContain('disabled=""');
    expect(html).toContain('maxLength="6"');
    expect(html).not.toMatch(/data-focus|aria-invalid|Ошибка|data-radius/);
  });
});
