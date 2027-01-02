import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Switch, type SwitchProps } from '../packages/react/src/Switch';

const render = (props: SwitchProps) => renderToStaticMarkup(createElement(Switch, props));

describe('Switch', () => {
  it('использует нативное двоичное поле с ролью switch, по умолчанию Off', () => {
    const html = render({ label: 'Уведомления', name: 'notifications', value: 'email' });
    expect(html).toContain('type="checkbox"');
    expect(html).toContain('role="switch"');
    expect(html).toContain('name="notifications"');
    expect(html).toContain('value="email"');
    expect(html).toContain('box-switch--m');
    expect(html).toContain('data-label-position="right"');
    expect(html).not.toMatch(/checked=|data-radius|data-position|mixed/);
  });

  it('связывает пояснение и внешнюю подсказку с полем, сохраняя имя при переключении', () => {
    for (const checked of [false, true]) {
      const html = render({
        label: 'Уведомления',
        checked,
        onChange: () => {},
        description: 'О новых сообщениях',
        'aria-describedby': 'hint',
      });
      const id = html.match(/aria-labelledby="([^"]+)"/)?.[1];
      const detail = html.match(/aria-describedby="hint ([^"]+)"/)?.[1];
      expect(html).toContain(`id="${id}">Уведомления`);
      expect(html).toContain(`id="${detail}" class="box-switch__description">О новых сообщениях`);
      expect(html.includes('checked=""')).toBe(checked);
    }
  });

  it('сохраняет On и доступное имя без видимой подписи в Disabled', () => {
    const html = render({ 'aria-label': 'Звук', defaultChecked: true, state: 'disabled', focus: true });
    expect(html).toContain('aria-label="Звук"');
    expect(html).toContain('checked=""');
    expect(html).toContain(' disabled=""');
    expect(html).not.toMatch(/data-focus|box-switch__text/);
  });

  it('поддерживает размер, левую подпись, Fill и фокус', () => {
    const html = render({ label: 'Звук', size: 'l', labelPosition: 'left', fullWidth: true, focus: true });
    for (const s of ['box-switch--l', 'box-switch--fill', 'data-label-position="left"', 'data-focus="true"'])
      expect(html).toContain(s);
  });
});
