import { createElement } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { describe, it, expect } from 'vitest';
import { FileUpload, NumberInput, PinInput, SegmentedControl, Select, Slider } from '../packages/react/src/fields';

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
      expect(html).toContain('data-icon="add" data-icon-style="bold"');
      expect(html).toContain('data-icon="minus" data-icon-style="bold"');
      expect(html).toContain('step="0.1"');
      expect(html.match(/type="button"/g)).toHaveLength(2);
      expect(html.match(/<button[^>]*disabled=""/g)).toHaveLength(1);
      const disabled = html.match(/<button[^>]*disabled=""[^>]*>/)?.[0];
      expect(disabled).toContain('aria-label="' + (value ? 'Увеличить' : 'Уменьшить') + '"');
    }
  });
  it.each([
    ['l', 'xl'],
    ['m', 'l'],
    ['s', 'm'],
  ] as const)('Number Input %s собирается из двух Icon Button %s и поля посередине', (size, buttonSize) => {
    const html = render(
      createElement(NumberInput, {
        label: 'Вес',
        size,
        error: 'Ошибка',
        description: 'В кг',
        focus: true,
        appearance: 'outline',
        position: 'column-first',
      }),
    );
    const buttons = html.match(/<button[^>]*>/g)!;
    expect(buttons).toHaveLength(2);
    for (const button of buttons) {
      expect(button).toContain('box-button--icon-only');
      expect(button).toContain('box-control--neutral');
      expect(button).toContain('box-button--' + buttonSize + ' ');
      expect(button).toContain('data-appearance="solid"');
    }
    expect(html.match(/data-position="[^"]+"/g)).toEqual([
      'data-position="column-first"',
      'data-position="row-first"',
      'data-position="middle"',
      'data-position="row-last"',
    ]);
    expect(html).toMatch(/data-icon="minus".*type="number".*data-icon="add"/);
    expect(html).toMatch(/aria-describedby="\S+-description \S+-error"/);
    expect(html).toContain('aria-invalid="true"');
    expect(html).toContain('data-focus="true"');
  });
  it('Number Input отключает всю группу и скрывает ошибку в Disabled', () => {
    const html = render(createElement(NumberInput, { label: 'Вес', state: 'disabled', error: 'Ошибка', focus: true }));
    expect(html.match(/(?:button|input)[^>]* disabled=""/g)).toHaveLength(3);
    expect(html).not.toMatch(/Ошибка|data-focus="true"/);
  });
  it('Number Input отключает плюс на последнем допустимом дробном шаге', () => {
    for (const value of [0.2, 0.3]) {
      const html = render(
        createElement(NumberInput, { label: 'Вес', min: 0, max: 0.35, step: 0.1, defaultValue: value }),
      );
      const up = html.match(/<button[^>]*aria-label="Увеличить"[^>]*>/)?.[0];
      expect(up).toBeDefined();
      expect(up?.includes('disabled=""')).toBe(value === 0.3);
    }
  });
  it('Number Input принимает явную ширину всей группы, сохраняя подпись и описание ошибки', () => {
    const html = render(
      createElement(NumberInput, {
        label: 'Кол-во',
        style: { width: 280 },
        defaultValue: '',
        error: 'Укажите количество',
      }),
    );
    expect(html).toMatch(/<div role="group"[^>]*style="width:280px"/);
    expect(html).toContain('>Кол-во</span>');
    expect(html).toMatch(/<input[^>]*value=""/);
    expect(html).toContain('>Укажите количество</span>');
    expect(html).toMatch(/aria-describedby="\S+-error"/);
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
    expect(html).toContain('data-icon="file" data-icon-style="bold"');
    expect(html).toContain('data-icon="close-circle" data-icon-style="bold"');
    expect(html).not.toMatch(/<input[^>]*(value=|required=)/);
  });
  it('File Upload поддерживает несколько файлов и собственные ограничения не передаёт браузеру', () => {
    const html = render(
      createElement(FileUpload, {
        label: 'Документы',
        multiple: true,
        maxFiles: 2,
        maxFileSize: 1024,
        description: 'PDF',
        required: true,
      }),
    );
    expect(html).toContain('multiple=""');
    expect(html).toContain('required=""');
    expect(html).toContain('data-icon="upload" data-icon-style="bold"');
    expect(html).toContain('data-appearance="outline"');
    expect(html).not.toMatch(/maxFiles|maxFileSize/);
  });
  it('File Upload оставляет имя файла при отключении, скрывает кнопки и ошибку', () => {
    const html = render(
      createElement(FileUpload, { label: 'Документ', disabled: true, error: 'Ошибка', fileName: 'example.pdf' }),
    );
    expect(html).toContain('example.pdf');
    expect(html).not.toMatch(/<button|Ошибка|aria-invalid/);
  });
  it('Select группирует варианты и поддерживает очистку выбранного значения', () => {
    const html = render(
      createElement(Select, {
        label: 'Режим',
        clearable: true,
        options: options.map((option) => ({ ...option, group: 'Группа' })),
        defaultValue: 'a',
        placeholder: 'Выберите режим',
      }),
    );
    expect(html).toContain('<optgroup label="Группа">');
    expect(html).toContain('aria-label="Очистить выбор"');
    expect(html).toContain('Выберите режим');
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
  it('Segmented Control поддерживает локальную настройку тона', () => {
    const html = render(
      createElement(SegmentedControl, {
        label: 'Вид',
        options: [options[0], { ...options[1], tone: 'white' }],
        tone: 'accent',
      }),
    );
    expect(html).toContain('data-tone="accent"');
    expect(html).toContain('data-tone="white"');
    expect(html).toContain('data-appearance="soft"');
  });
  it('Pin Input применяет состояние к одной ячейке', () => {
    const html = render(createElement(PinInput, { label: 'Код', state: 'hover', defaultValue: '12', focus: true }));
    const cells = html.match(/<span[^>]+box-pin__cell[^>]*>/g)!;
    expect(cells.filter((cell) => cell.includes('data-state="hover"'))).toHaveLength(1);
    expect(cells[2]).toContain('data-focus="true"');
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
