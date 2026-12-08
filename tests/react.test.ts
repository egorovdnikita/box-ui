import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement as h, type ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { FamilyIcon } from '../packages/icons/src/FamilyIcon';
import type { FamilyIconEntry } from '../packages/icons/src/families';
import { Icon } from '../packages/icons/src/Icon';
import { IconStyleProvider } from '../packages/icons/src/IconStyleProvider';
import { BoxUIProvider } from '../packages/react/src/BoxUIProvider';
import {
  Badge,
  Button,
  Card,
  IconButton,
  Input,
  Stack,
  Text,
  type ButtonProps,
  type IconButtonProps,
} from '../packages/react/src/components';

type Tag = { name: string; attrs: Record<string, string>; text: string };

/**
 * Renders to static markup and lists its tags with their attributes. vitest runs
 * in node and these components render no effects, so markup is all a test needs.
 */
function render(element: ReactElement): Tag[] {
  const html = renderToStaticMarkup(element);
  const tags: Tag[] = [];
  for (const m of html.matchAll(/<([a-z][a-z0-9]*)((?:\s+[a-zA-Z:-]+(?:="[^"]*")?)*)\s*\/?>([^<]*)/g)) {
    const attrs: Record<string, string> = {};
    for (const a of m[2].matchAll(/([a-zA-Z:-]+)(?:="([^"]*)")?/g)) attrs[a[1]] = decode(a[2] ?? '');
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

describe('Button', () => {
  const button = (props: Parameters<typeof Button>[0] = {}) =>
    render(h(Button, props, props.children ?? 'Купить')).find((t) => t.name === 'button')!;

  it('defaults to a Priority · Solid · XXL button (as in Figma) that does not submit a form', () => {
    const { attrs } = button();
    expect(attrs.type).toBe('button');
    expect(attrs.class.split(' ')).toEqual(['box-button', 'box-control--accent', 'box-button--xxl']);
    expect(attrs['data-box-control']).toBe('');
    expect(attrs['data-appearance']).toBe('solid');
    expect(attrs['data-state']).toBe('default');
  });

  it('maps every prop onto the Figma variant and mode it stands for', () => {
    const { attrs } = button({ family: 'static', appearance: 'outline', state: 'hover', size: 'xxl' });
    expect(attrs.class).toContain('box-control--static');
    expect(attrs.class).toContain('box-button--xxl');
    expect(attrs['data-appearance']).toBe('outline');
    expect(attrs['data-state']).toBe('hover');
  });

  it('sets data-status only on the Status type', () => {
    expect(button({ family: 'status', status: 'warning' }).attrs['data-status']).toBe('warning');
    expect(button({ family: 'accent', status: 'warning' }).attrs['data-status']).toBeUndefined();
  });

  it('has no icon-only Button: that is IconButton, whose accessible name is required', () => {
    // @ts-expect-error — Button rendered without its label would have no accessible name.
    const iconOnly: ButtonProps = { iconOnly: true };
    // @ts-expect-error — IconButton without aria-label.
    const nameless: IconButtonProps = { icon: null };
    expect([iconOnly, nameless]).toHaveLength(2);
  });

  it('IconButton is the icon-only button: icon, accessible name, size and type, no label', () => {
    const tags = render(
      h(IconButton, {
        icon: h('svg', { 'data-icon': 'add' }),
        'aria-label': 'Добавить',
        size: 's',
        family: 'neutral',
      }),
    );
    const root = tags.find((t) => t.name === 'button')!;
    expect(root.attrs.class).toContain('box-button--icon-only');
    expect(root.attrs.class).toContain('box-button--s');
    expect(root.attrs.class).toContain('box-control--neutral');
    expect(root.attrs.class).not.toContain('box-button--full-width');
    expect(root.attrs['aria-label']).toBe('Добавить');
    expect(tags.some((t) => t.attrs.class === 'box-button__text')).toBe(false);
    expect(tags.some((t) => t.name === 'svg' && t.attrs['data-icon'] === 'add')).toBe(true);
  });

  it('maps Text Justify and Text Wrap onto classes, centred and cut by default', () => {
    expect(button({}).attrs.class).not.toMatch(/box-button--justify|box-button--wrap/);
    expect(button({ textJustify: 'left' }).attrs.class).toContain('box-button--justify-left');
    expect(button({ textJustify: 'right', textWrap: true }).attrs.class).toContain('box-button--wrap');
    const css = readFileSync(join(__dirname, '../packages/react/src/styles.css'), 'utf8');
    // Wrapping lets the button grow from the size token, as Figma's min height.
    expect(css).toMatch(/\.box-button--wrap \{\s*height: auto;\s*min-height: var\(--box-button-height\);/);
  });

  it('sets data-position only when the button is placed in a group', () => {
    expect(button({ position: 'row-first' }).attrs['data-position']).toBe('row-first');
    expect(button({}).attrs['data-position']).toBeUndefined();
    const css = readFileSync(join(__dirname, '../packages/react/src/styles.css'), 'utf8');
    // Every size takes its corners from System · Position, so the mode reaches all four.
    expect(css.match(/border-radius: var\(--position-rounding-/g)?.length).toBe(7);
  });

  it('marks the sides that carry an icon, for the tighter padding there', () => {
    const svg = h('svg');
    expect(button({ startIcon: svg }).attrs.class).toContain('box-button--start-icon');
    expect(button({ startIcon: svg }).attrs.class).not.toContain('box-button--end-icon');
    expect(button({ endIcon: svg }).attrs.class).toContain('box-button--end-icon');
    expect(render(h(IconButton, { icon: svg, 'aria-label': 'x' }))[0].attrs.class).not.toContain(
      'box-button--start-icon',
    );
  });

  it('wraps the label so a long one is cut with an ellipsis', () => {
    const label = render(h(Button, {}, 'Купить')).find((t) => t.attrs.class === 'box-button__label')!;
    expect(label.text).toBe('Купить');
  });

  it('shows a spinner and marks the button busy while loading', () => {
    const tags = render(h(Button, { loading: true, startIcon: h('svg', { 'data-icon': 'add' }) }, 'Купить'));
    const root = tags.find((t) => t.name === 'button')!;
    expect(root.attrs.class).toContain('box-button--loading');
    expect(root.attrs['aria-busy']).toBe('true');
    expect(tags.some((t) => t.attrs.class === 'box-button__spinner')).toBe(true);
    // The label stays in the DOM: it keeps the width and the accessible name.
    expect(tags.some((t) => t.attrs.class === 'box-button__label')).toBe(true);
    expect(render(h(Button, {}, 'Купить')).some((t) => t.attrs.class === 'box-button__spinner')).toBe(false);
  });

  it('does not call onClick while loading', () => {
    let calls = 0;
    const onClick = () => {
      calls += 1;
    };
    // forwardRef keeps the component in .render: call it to read the props it gives <button>.
    // Button renders the shared ButtonBase, so the <button> is one level down.
    type Rendered = {
      type: { render?: (props: object, ref: null) => Rendered };
      props: { onClick: (event: { preventDefault: () => void }) => void; 'aria-disabled'?: boolean };
    };
    const outer = (Button as unknown as { render: (props: object, ref: null) => Rendered }).render(
      { loading: true, onClick, children: 'Купить' },
      null,
    );
    const element = outer.type.render!(outer.props, null);
    let prevented = false;
    element.props.onClick({ preventDefault: () => (prevented = true) });
    expect(calls).toBe(0);
    expect(prevented).toBe(true);
    // Not aria-disabled: controls.css would paint it as Disabled, Figma keeps the colours.
    expect(element.props['aria-disabled']).toBeUndefined();
  });

  it('puts a Sublabel under the label, and drops it when empty', () => {
    const tags = render(h(Button, { sublabel: 'от 990 ₽' }, 'Купить'));
    const sub = tags.find((t) => t.name === 'span' && t.attrs.class === 'box-button__sublabel')!;
    expect(sub.text).toBe('от 990 ₽');
    expect(tags.some((t) => t.attrs.class === 'box-button__label')).toBe(true);
    expect(render(h(Button, {}, 'Купить')).some((t) => t.attrs.class === 'box-button__sublabel')).toBe(false);
  });

  it('cuts a long label at the button edge, not only at 240 px', () => {
    // No layout engine here: guard the rule itself. A 240 px cap on the lines let a
    // label stay 240 px wide inside a 150 px button; the cap sits on the text block,
    // which shrinks with the button, and the lines take its width.
    const css = readFileSync(join(__dirname, '../packages/react/src/styles.css'), 'utf8');
    const rule = (selector: string) => css.match(new RegExp(`\\n${selector} \\{([^}]*)\\}`))?.[1] ?? '';
    expect(rule('\\.box-button__text')).toMatch(/min-width: 0;[\s\S]*max-width: 240px;/);
    expect(rule('\\.box-button__label,\\n\\.box-button__sublabel')).toContain('max-width: 100%;');
  });

  it('stretches to the container when fullWidth', () => {
    expect(button({ fullWidth: true }).attrs.class).toContain('box-button--full-width');
    expect(button().attrs.class).not.toContain('box-button--full-width');
  });

  it('drops the icon slot with the icon when fullWidth, as Icon Left / Icon Right in Figma', () => {
    const css = readFileSync(join(__dirname, '../packages/react/src/styles.css'), 'utf8');
    expect(css).not.toMatch(/\.box-button--full-width[^{]*::(before|after)/);
  });

  it('takes the min width from ❖ Responsive size/min-width per size, as in Figma, but keeps IconButton square', () => {
    const css = readFileSync(join(__dirname, '../packages/react/src/styles.css'), 'utf8');
    expect(css).toMatch(/\.box-button\s*\{[^}]*min-width:\s*var\(--box-button-min-width\)/);
    const map = { xxs: 's', xs: 'm', s: 'l', m: 'xl', l: '2xl', xl: '3xl', xxl: 'max' };
    for (const [size, step] of Object.entries(map))
      expect(css).toMatch(
        new RegExp(`\\.box-button--${size}\\s*\\{[^}]*--box-button-min-width:\\s*var\\(--size-min-width-${step}\\)`),
      );
    expect(css).toMatch(/\.box-button--icon-only\s*\{[^}]*min-width:\s*0/);
  });

  it('moves the content by textJustify in any button wider than it, as in Figma', () => {
    const css = readFileSync(join(__dirname, '../packages/react/src/styles.css'), 'utf8');
    expect(css).toMatch(/\.box-button--justify-left\s*\{[^}]*justify-content:\s*flex-start/);
    expect(css).toMatch(/\.box-button--justify-right\s*\{[^}]*justify-content:\s*flex-end/);
  });

  it('passes native attributes through, and an explicit type wins', () => {
    const { attrs } = button({ type: 'submit', disabled: true, className: 'own' });
    expect(attrs.type).toBe('submit');
    expect('disabled' in attrs).toBe(true);
    expect(attrs.class.endsWith(' own')).toBe(true);
  });
});

describe('Badge', () => {
  const badge = (props: Parameters<typeof Badge>[0] = {}) =>
    render(h(Badge, props, props.children ?? 'Активна')).find((t) => t.name === 'span')!;

  it('defaults to a Neutral · Soft badge', () => {
    const { attrs, text } = badge();
    expect(attrs.class.split(' ')).toEqual(['box-badge', 'box-control--neutral']);
    expect(attrs['data-appearance']).toBe('soft');
    expect(attrs['data-state']).toBe('default');
    expect(text).toBe('Активна');
  });

  it('takes the same default status as Button — Positive, the default mode of System · Status', () => {
    expect(badge({ family: 'status' }).attrs['data-status']).toBe('positive');
    expect(render(h(Button, { family: 'status' }, 'Ок')).find((t) => t.name === 'button')!.attrs['data-status']).toBe(
      'positive',
    );
    expect(badge({ family: 'status', status: 'negative' }).attrs['data-status']).toBe('negative');
    expect(badge({ family: 'neutral', status: 'negative' }).attrs['data-status']).toBeUndefined();
  });
});

describe('Text', () => {
  const text = (props: Parameters<typeof Text>[0]) => render(h(Text, props, 'Оплата'))[0];

  it('picks a semantic tag for each step of the type ramp', () => {
    const expected: Record<string, string> = {
      'display-l': 'h1',
      'display-m': 'h1',
      'display-s': 'h1',
      h1: 'h1',
      h2: 'h2',
      h3: 'h3',
      h4: 'h4',
      h5: 'h5',
      'body-l': 'p',
      'body-m': 'p',
      'caption-l': 'span',
      'caption-m': 'span',
    };
    for (const [variant, tag] of Object.entries(expected)) {
      const { name, attrs } = text({ variant: variant as never });
      expect(name, variant).toBe(tag);
      expect(attrs.class.split(' ')).toEqual(['box-text', `box-text--${variant}`]);
    }
  });

  it('lets `as` override the tag without changing the style', () => {
    const { name, attrs } = text({ variant: 'h2', as: 'div' });
    expect(name).toBe('div');
    expect(attrs.class).toContain('box-text--h2');
  });

  it('adds a tone class, except for the default primary', () => {
    expect(text({ tone: 'secondary' }).attrs.class).toContain('box-text--secondary');
    expect(text({ tone: 'primary' }).attrs.class.split(' ')).toEqual(['box-text', 'box-text--body-m']);
  });

  it('turns a status tone into data-status on the element', () => {
    const { attrs } = text({ tone: 'warning' });
    expect(attrs.class).toContain('box-text--status');
    expect(attrs['data-status']).toBe('warning');
    expect(text({ tone: 'accent' }).attrs['data-status']).toBeUndefined();
  });
});

/** Inline style as a map: `gap: var(--spacing-xs)` → { gap: 'var(--spacing-xs)' }. */
const styleOf = (tag: Tag) =>
  Object.fromEntries(
    (tag.attrs.style ?? '')
      .split(';')
      .filter(Boolean)
      .map((rule) => {
        const at = rule.indexOf(':');
        return [rule.slice(0, at).trim(), rule.slice(at + 1).trim()];
      }),
  );

describe('Stack', () => {
  const stack = (props: Parameters<typeof Stack>[0] = {}) => render(h(Stack, props, h('span', null, 'a')))[0];

  it('is a column with an xs gap by default, spaced by the Responsive token', () => {
    const tag = stack();
    expect(tag.attrs.class.split(' ')).toEqual(['box-stack', 'box-stack--column']);
    expect(styleOf(tag)).toEqual({ gap: 'var(--spacing-xs)' });
  });

  it('maps direction, gap, alignment and wrap onto flex', () => {
    const tag = stack({ direction: 'row', gap: 'max', align: 'center', justify: 'space-between', wrap: true });
    expect(tag.attrs.class).toContain('box-stack--row');
    expect(styleOf(tag)).toEqual({
      gap: 'var(--spacing-max)',
      'align-items': 'center',
      'justify-content': 'space-between',
      'flex-wrap': 'wrap',
    });
  });

  it('lets an own style override the computed one', () => {
    expect(styleOf(stack({ gap: 's', style: { gap: 0 } })).gap).toBe('0');
  });
});

describe('Card', () => {
  const card = (props: Parameters<typeof Card>[0] = {}) => render(h(Card, props, 'Оплата'))[0];

  it('is a raised surface with the stylesheet padding by default', () => {
    const tag = card();
    expect(tag.attrs.class).toBe('box-card');
    expect(tag.attrs.style).toBeUndefined();
  });

  it('adds a class for the flat and outline variants', () => {
    expect(card({ variant: 'flat' }).attrs.class).toBe('box-card box-card--flat');
    expect(card({ variant: 'outline' }).attrs.class).toBe('box-card box-card--outline');
  });

  it('takes padding from the spacing scale', () => {
    expect(styleOf(card({ padding: 'l' }))).toEqual({ padding: 'var(--spacing-l)' });
  });
});

describe('Icon', () => {
  const icon = (props: Parameters<typeof Icon>[0], style?: Parameters<typeof IconStyleProvider>[0]['style']) =>
    render(style ? h(IconStyleProvider, { style }, h(Icon, props)) : h(Icon, props)).find((t) => t.name === 'svg')!;

  it('is hidden from assistive tech without a title, and an image with one', () => {
    const decorative = icon({ name: 'home-smile' });
    expect(decorative.attrs['aria-hidden']).toBe('true');
    expect(decorative.attrs.role).toBeUndefined();

    const named = icon({ name: 'home-smile', title: 'Главная' });
    expect(named.attrs.role).toBe('img');
    expect(named.attrs['aria-label']).toBe('Главная');
    expect(named.attrs['aria-hidden']).toBeUndefined();
  });

  it('sizes itself with a size/base token, a pixel number, or the button it sits in', () => {
    expect(styleOf(icon({ name: 'add', size: '3xs' })).width).toBe('var(--size-3xs)');

    const pixels = icon({ name: 'add', size: 18 });
    expect(styleOf(pixels).width).toBe('18px');
    expect(pixels.attrs.width).toBe('18');

    expect(styleOf(icon({ name: 'add' })).width).toBe('var(--box-button-icon-size, var(--size-2xs))');
  });

  it('takes the Figma Style from the nearest provider unless it names its own', () => {
    // Without a provider: Bold, the default mode of the Figma Icon collection.
    expect(icon({ name: 'add' }).attrs['data-icon-style']).toBe('bold');
    expect(icon({ name: 'add' }, 'linear').attrs['data-icon-style']).toBe('linear');
    expect(icon({ name: 'add', iconStyle: 'broken' }, 'bold').attrs['data-icon-style']).toBe('broken');
  });

  it('marks the geometry as pending until its style has loaded', () => {
    expect(icon({ name: 'add' }).attrs['data-icon-pending']).toBe('true');
  });
});

describe('BoxUIProvider', () => {
  it('wraps the children in a div carrying only the modes it was given', () => {
    const tags = render(h(BoxUIProvider, { accent: 'bright', className: 'zone' }, h(Icon, { name: 'add' })));
    const wrapper = tags[0];
    expect(wrapper.name).toBe('div');
    expect(wrapper.attrs).toEqual({ class: 'zone', 'data-accent': 'bright' });
  });

  it('maps every mode onto the attribute of its Figma collection', () => {
    const [wrapper] = render(
      h(
        BoxUIProvider,
        {
          theme: 'dark',
          accent: 'monochrome',
          radius: 'high',
          font: 'inter-tight',
          device: 'xs',
          status: 'warning',
          appearance: 'outline',
          state: 'hover',
          iconStyle: 'broken',
        },
        'x',
      ),
    );
    expect(wrapper.attrs).toEqual({
      'data-theme': 'dark',
      'data-accent': 'monochrome',
      'data-radius': 'high',
      'data-font': 'inter-tight',
      'data-device': 'xs',
      'data-status': 'warning',
      'data-appearance': 'outline',
      'data-state': 'hover',
      'data-icon-style': 'broken',
    });
  });

  it('hands the icon style to the icons inside', () => {
    const tags = render(h(BoxUIProvider, { iconStyle: 'bold-duotone' }, h(Icon, { name: 'add' })));
    expect(tags.find((t) => t.name === 'svg')!.attrs['data-icon-style']).toBe('bold-duotone');
  });

  it('defaults the icons inside to Bold, like the Figma Icon collection', () => {
    const tags = render(h(BoxUIProvider, { theme: 'dark' }, h(Icon, { name: 'add' })));
    expect(tags.find((t) => t.name === 'svg')!.attrs['data-icon-style']).toBe('bold');
  });

  it('renders no wrapper with target="root" — the attributes go on <html> in an effect', () => {
    const tags = render(h(BoxUIProvider, { target: 'root', theme: 'dark' }, h('main', null, 'x')));
    expect(tags[0].name).toBe('main');
  });
});

describe('FamilyIcon', () => {
  const art = (tag: string) => ({ viewBox: '0 0 24 24', body: `<path data-variant="${tag}"/>` });
  const figmaFlag: FamilyIconEntry = {
    slug: 'albania',
    name: 'Albania',
    code: 'al',
    source: 'figma',
    variants: { natural: art('natural'), rounded: art('rounded'), circle: art('circle') },
    viewBox: '0 0 24 24',
    body: null,
  };
  const figmaBrand: FamilyIconEntry = {
    slug: 'figma',
    name: 'Figma',
    source: 'figma',
    variants: {
      original: art('original'),
      solid: art('solid'),
      'original-circle': art('original-circle'),
      'solid-circle': art('solid-circle'),
    },
    body: null,
  };
  const drawn = (props: Parameters<typeof FamilyIcon>[0]) =>
    renderToStaticMarkup(h(FamilyIcon, props)).match(/data-variant="([a-z-]+)"/)?.[1];

  it('shows the Figma variant for the flag shape asked for', () => {
    expect(drawn({ entry: figmaFlag })).toBe('natural');
    expect(drawn({ entry: figmaFlag, shape: 'rounded' })).toBe('rounded');
    expect(drawn({ entry: figmaFlag, shape: 'circle' })).toBe('circle');
  });

  it('keys brand variants by tone, with a -circle twin', () => {
    expect(drawn({ entry: figmaBrand })).toBe('original');
    expect(drawn({ entry: figmaBrand, tone: 'solid' })).toBe('solid');
    expect(drawn({ entry: figmaBrand, tone: 'solid', shape: 'circle' })).toBe('solid-circle');
  });

  it('names itself for assistive tech and sizes by token', () => {
    const tags = render(h(FamilyIcon, { entry: figmaFlag, size: 'l' }));
    const svg = tags.find((t) => t.name === 'svg')!;
    expect(svg.attrs.role).toBe('img');
    expect(svg.attrs['aria-label']).toBe('Albania');
    expect(styleOf(tags[0]).width).toBe('var(--size-l)');
  });

  it('falls back to a monogram tile, with a Russian tooltip, when there is no artwork', () => {
    const coin: FamilyIconEntry = { slug: 'x', name: 'Example Coin', ticker: 'exc', body: null };
    const [tile] = render(h(FamilyIcon, { entry: coin }));
    expect(tile.text).toBe('EXC');
    expect(tile.attrs.title).toBe('Example Coin — нет графики');
    expect(render(h(FamilyIcon, { entry: { slug: 'y', name: 'Two Words', body: null } }))[0].text).toBe('TW');
  });

  it('keeps a fallback flag 4:3 inside the square, except as a circle', () => {
    const flag: FamilyIconEntry = { slug: 'z', name: 'Z', code: 'zz', body: '<rect/>', viewBox: '0 0 4 3' };
    expect(styleOf(render(h(FamilyIcon, { entry: flag, size: 'm' }))[0]).height).toBe('calc(var(--size-m) * 3 / 4)');
    expect(styleOf(render(h(FamilyIcon, { entry: flag, size: 'm', shape: 'circle' }))[0]).height).toBe('var(--size-m)');
  });
});
