import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Input } from '../packages/react/src/components';

type Tag = { name: string; attrs: Record<string, string>; text: string };

/**
 * Renders to static markup and lists its tags with their attributes. vitest runs
 * in node and these components render no effects, so markup is all a test needs.
 */
function render(element: ReactElement): Tag[] {
  const html = renderToStaticMarkup(element);
  const tags: Tag[] = [];
  for (const m of html.matchAll(/<([a-z]+)((?:\s+[a-z-]+(?:="[^"]*")?)*)\s*\/?>([^<]*)/g)) {
    const attrs: Record<string, string> = {};
    for (const a of m[2].matchAll(/([a-z-]+)(?:="([^"]*)")?/g)) attrs[a[1]] = decode(a[2] ?? '');
    tags.push({ name: m[1], attrs, text: decode(m[3]) });
  }
  return tags;
}

const decode = (s: string) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&');

const byId = (tags: Tag[], id: string) => tags.filter((t) => t.attrs.id === id);

describe('Input', () => {
  it('gives fields that share a label different ids, and each label its own field', () => {
    const tags = render(
      h('div', null, h('form', null, h(Input, { label: 'Email' })), h('form', null, h(Input, { label: 'Email' }))),
    );
    const inputs = tags.filter((t) => t.name === 'input');
    expect(inputs).toHaveLength(2);
    expect(inputs[0].attrs.id).not.toBe(inputs[1].attrs.id);
    for (const label of tags.filter((t) => t.name === 'label')) {
      expect(byId(tags, label.attrs.for)).toHaveLength(1);
    }
  });

  it('links the error and the hint to the field', () => {
    const tags = render(
      h(
        'div',
        null,
        h(Input, { label: 'Email', error: 'Неверный адрес' }),
        h(Input, { label: 'Имя', hint: 'Как в паспорте' }),
      ),
    );
    const inputs = tags.filter((t) => t.name === 'input');
    const read = inputs.map((input) => byId(tags, input.attrs['aria-describedby'])[0]?.text);
    expect(read).toEqual(['Неверный адрес', 'Как в паспорте']);
    expect(inputs[0].attrs['aria-invalid']).toBe('true');
    expect(inputs[1].attrs['aria-invalid']).toBeUndefined();
  });

  it('keeps an explicit id and adds the message to an explicit aria-describedby', () => {
    const [input] = render(h(Input, { id: 'email', 'aria-describedby': 'rules', error: 'Ошибка' })).filter(
      (t) => t.name === 'input',
    );
    expect(input.attrs.id).toBe('email');
    expect(input.attrs['aria-describedby']).toBe('rules email-message');
  });

  it('renders no aria-describedby without a message', () => {
    const [input] = render(h(Input, { label: 'Email' })).filter((t) => t.name === 'input');
    expect(input.attrs['aria-describedby']).toBeUndefined();
  });
});
