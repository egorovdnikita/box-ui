import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { MODE_CONTROLS } from '../apps/storybook/.storybook/modes';
import { aliasesIn, parseDumps } from '../packages/tokens/scripts/parse-figma.mjs';

const root = join(import.meta.dirname, '..');
const css = (name: string) => readFileSync(join(root, 'packages/tokens/dist/css', name), 'utf8');

const DEFINITION = /^\s*(--[a-z][a-z0-9-]*)\s*:/gim;
const REFERENCE = /var\(\s*(--[a-z][a-z0-9-]*)/gi;

/** Every attribute the generated CSS is expected to switch on. */
const ATTRIBUTES = [
  'data-theme',
  'data-accent',
  'data-contrast',
  'data-radius',
  'data-font',
  'data-device',
  'data-status',
  'data-appearance',
  'data-state',
  'data-position',
  'data-icon-style',
];

const names = (source: string, pattern: RegExp) => {
  const found = new Set<string>();
  for (const match of source.matchAll(pattern)) found.add(match[1]);
  return found;
};

describe('generated CSS', () => {
  const all = css('primitives.css') + css('theme.css') + css('controls.css');

  it('resolves every var() it references', () => {
    // The whole point of the pipeline is that a Figma alias becomes a var()
    // hop. A hop that lands nowhere is a silently transparent colour or a
    // collapsed length, which is invisible until someone looks at the page.
    const defined = names(all, DEFINITION);
    const referenced = names(all, REFERENCE);
    const dangling = [...referenced].filter((name) => !defined.has(name));

    // Guard the guard: a regex that matched nothing would pass silently.
    expect(defined.size).toBeGreaterThan(1000);
    expect(referenced.size).toBeGreaterThan(400);
    expect(dangling).toEqual([]);
  });

  it('defines every primitive on :root, with no mode attribute', () => {
    const primitives = css('primitives.css');
    expect(primitives).toContain(':root');
    expect(primitives).not.toMatch(new RegExp(`\\[(${ATTRIBUTES.join('|')})`));
  });

  it('emits a block for every mode of every switchable collection', () => {
    const theme = css('theme.css');
    for (const attribute of ATTRIBUTES) {
      expect(theme, `${attribute} has no block`).toContain(`[${attribute}=`);
    }
  });

  it('puts the default mode on :root at zero specificity', () => {
    // `:where(:root)` so an explicit attribute deeper in the tree always wins,
    // whichever order the two rules happen to be emitted in.
    expect(css('theme.css')).toContain(':where(:root),\n[data-theme="light"]');
  });

  it('переключает веса заголовков, основного текста и трекинг вместе с гарнитурой', () => {
    const theme = css('theme.css');
    const rounded = theme.split('[data-font="sf-pro-rounded"] {')[1]?.split('}')[0] ?? '';
    expect(rounded).toContain('--brand-font-weight-heading-medium: var(--font-weight-semibold);');
    expect(rounded).toContain('--brand-font-weight-heading-semibold: var(--font-weight-bold);');
    expect(rounded).toContain('--brand-font-weight-body-medium: var(--font-weight-medium);');
    expect(rounded).toContain('--brand-font-weight-body-semibold: var(--font-weight-semibold);');
    expect(rounded.match(/--brand-letter-spacing-[\w-]+: var\(--letter-spacing-0\);/g)).toHaveLength(12);
    for (const device of ['lg', 'md', 'sm', 'xs']) {
      const local = theme.split(`[data-device="${device}"] [data-font]:not([data-device]) {`)[1]?.split('}')[0] ?? '';
      expect(local).toContain('--type-font-weight-heading-semibold: var(--brand-font-weight-heading-semibold);');
      expect(local).toContain('--type-font-weight-medium: var(--brand-font-weight-body-medium);');
      expect(local.match(/--type-[\w-]+-letter-spacing: var\(--brand-letter-spacing-/g)).toHaveLength(12);
    }
  });

  it('spells an opacity override as color-mix rather than a flattened hex', () => {
    // Figma stores these as "that ramp step, at N%". Flattening them would
    // break the alias chain: changing the ramp would no longer move the tint.
    expect(css('primitives.css')).toContain(
      '--color-neutral-alpha-16: color-mix(in srgb, var(--color-neutral-500) 16%, transparent);',
    );
  });

  it('re-declares the theme hops that reach Status on any element with its own [data-status]', () => {
    // Those hops are declared inside the [data-theme] blocks, on <html>. A text
    // or a field with data-status="negative" (not only a control) kept the
    // ancestor's Positive colour until this block existed.
    const theme = css('theme.css');
    const own = '[data-status]:not([data-theme])';
    for (const selector of [`:where(:root) ${own}`, `[data-theme="light"] ${own}`, `[data-theme="dark"] ${own}`])
      expect(theme, `${selector} is missing`).toContain(selector);
    // Each theme block carries its own hop: the dark theme sits one step lighter.
    for (const [mode, step] of [
      ['light', 'base'],
      ['dark', 'low'],
    ]) {
      const block = theme.split(`[data-theme="${mode}"] ${own} {`)[1]?.split('}')[0] ?? '';
      expect(block, `${mode} block`).toContain(`--status-fill-solid: var(--status-color-solid-${step});`);
      expect(block, `${mode} block`).toContain(
        `--status-content-on-surface-default: var(--status-color-content-on-${mode});`,
      );
    }
    // The control rules no longer need their own copy.
    expect(css('controls.css')).not.toContain('--status-fill-solid');
  });

  it('re-declares the upper-layer hops on an element that sets only a Brand mode', () => {
    // <BoxUIProvider accent="teal"> renders <div data-accent="teal">. The
    // Theme and Responsive hops into Brand are declared where data-theme /
    // data-device sit, so without these blocks such a div changed nothing.
    const theme = css('theme.css');
    const ruleFor = (selector: string) => {
      const start = theme.indexOf(`${selector} {`);
      expect(start, `${selector} is missing`).toBeGreaterThan(-1);
      return theme.slice(start, theme.indexOf('}', start));
    };
    const cases: [string, string][] = [
      ['[data-theme="light"] [data-accent]:not([data-theme])', '--accent-fill-solid:'],
      ['[data-theme="dark"] [data-accent]:not([data-theme])', '--accent-fill-solid:'],
      ['[data-accent="indigo"] [data-contrast]:not([data-accent])', '--brand-color-solid-500:'],
      ['[data-theme="dark"] [data-contrast]:not([data-theme])', '--accent-fill-solid:'],
      ['[data-device="md"] [data-radius]:not([data-device])', '--rounding-m:'],
      ['[data-device="xs"] [data-radius]:not([data-device])', '--rounding-m:'],
      ['[data-device="md"] [data-font]:not([data-device])', '--font-family-heading:'],
      ['[data-device="xs"] [data-font]:not([data-device])', '--font-family-heading:'],
    ];
    for (const [selector, property] of cases) expect(ruleFor(selector)).toContain(property);
    // The default modes also apply when no ancestor names one.
    expect(theme).toContain(':where(:root) [data-accent]:not([data-theme])');
    expect(theme).toContain(':where(:root) [data-contrast]:not([data-accent])');
    expect(theme).toContain(':where(:root) [data-radius]:not([data-device])');
    expect(theme).toContain(':where(:root) [data-font]:not([data-device])');
  });

  it('drives control states from pseudo-classes as well as the attribute', () => {
    // CSS cannot set an attribute on hover, so the State collection would be
    // unreachable without this bridge.
    const controls = css('controls.css');
    expect(controls).toContain('[data-box-control]:hover');
    expect(controls).toContain('[data-box-control]:active');
    expect(controls).toContain('[data-box-control]:disabled');
  });
});

describe('Figma dumps', () => {
  const collections = parseDumps(join(root, 'tokens/figma'));
  const byId = Object.fromEntries(collections.map((c) => [c.id, c]));

  it('сохраняет круг Full на всех стыках и шкалу 4, 6, 8 на внешних углах', () => {
    const brand = byId['brand-rounding'].variables;
    for (const [index, mode] of ['Low', 'Medium', 'High', 'Full'].entries()) {
      for (const [role, expected] of [
        ['compact', ['4', '6', '8', 'full'][index]],
        ['compact-inner', index === 3 ? 'full' : '0'],
      ]) {
        expect(brand['rounding/' + role].values[mode]).toEqual({
          type: 'alias',
          collection: 'prim-rounding',
          ref: 'rounding/' + expected,
        });
        for (const value of Object.values(byId['sys-responsive'].variables['rounding/base/' + role].values))
          expect(value).toMatchObject({ collection: 'brand-rounding', ref: 'rounding/' + role });
      }
    }
    const pos = byId['sys-position'];
    for (const corner of ['top-left', 'top-right', 'bottom-left', 'bottom-right']) {
      for (const mode of pos.modes) {
        const outer =
          mode === 'Single' ||
          (mode === 'Row First' && corner.endsWith('left')) ||
          (mode === 'Row Last' && corner.endsWith('right')) ||
          (mode === 'Column First' && corner.startsWith('top')) ||
          (mode === 'Column Last' && corner.startsWith('bottom'));
        expect(pos.variables['rounding/compact/' + corner].values[mode]).toMatchObject({
          collection: 'sys-responsive',
          ref: 'rounding/base/compact' + (outer ? '' : '-inner'),
        });
      }
    }
  });

  it('показывает все гарнитуры Figma в тулбаре Storybook', () => {
    const font = MODE_CONTROLS.find((control) => control.attribute === 'data-font');
    expect(font?.items).toEqual(
      byId['brand-type'].modes.map((title) => ({ title, value: title.toLowerCase().replaceAll(' ', '-') })),
    );
  });

  it('quotes the current variable and collection counts in the docs', () => {
    // These numbers went stale twice; the dumps are the source of truth.
    const total = collections.reduce((n, c) => n + Object.keys(c.variables).length, 0);
    for (const file of ['README.md', 'packages/tokens/README.md']) {
      const text = readFileSync(join(root, file), 'utf8').replace(/\s+/g, ' ');
      expect(text, file).toContain(`${total} переменных в ${collections.length} коллекциях`);
    }
    const table = readFileSync(join(root, 'tokens/figma/README.md'), 'utf8');
    for (const c of collections) {
      const row = table.match(new RegExp(`\\| \`${c.id}\\.txt\`\\s*\\|[^|]*\\|\\s*(\\d+)\\s*\\|`));
      expect(row?.[1], `${c.id} in tokens/figma/README.md`).toBe(String(Object.keys(c.variables).length));
    }
  });

  it('parses every collection in the Figma file', () => {
    expect(collections.map((c) => c.id).sort()).toEqual([
      'brand-color',
      'brand-contrast',
      'brand-icon',
      'brand-rounding',
      'brand-type',
      'prim-color',
      'prim-rounding',
      'prim-size',
      'prim-spacing',
      'prim-type',
      'sys-appearance',
      'sys-color',
      'sys-position',
      'sys-responsive',
      'sys-state',
      'sys-status',
      'sys-theme',
    ]);
  });

  it('gives every variable a value in every mode of its collection', () => {
    const gaps: string[] = [];
    for (const collection of collections) {
      for (const [path, variable] of Object.entries(collection.variables)) {
        for (const mode of collection.modes) {
          if (variable.values[mode] === undefined) gaps.push(`${collection.id}/${path} has no ${mode}`);
        }
      }
    }
    expect(gaps).toEqual([]);
  });

  it('points every alias at a variable that exists in the collection it names', () => {
    // `color/alpha/16` is a real variable in both brand-color and sys-status,
    // so an alias is only resolvable together with its collection prefix.
    const broken: string[] = [];
    for (const collection of collections) {
      for (const [path, variable] of Object.entries(collection.variables)) {
        for (const value of Object.values(variable.values)) {
          for (const alias of aliasesIn(value)) {
            if (!byId[alias.collection]?.variables[alias.ref])
              broken.push(`${collection.id}/${path} -> @${alias.collection}:${alias.ref}`);
          }
        }
      }
    }
    expect(broken).toEqual([]);
  });

  it('names every CSS variable after its Web code syntax in Figma', () => {
    // A developer copies the name from Figma's Dev Mode; it has to exist in the
    // stylesheet, with no exceptions.
    const model = JSON.parse(readFileSync(join(root, 'packages/tokens/dist/tokens.json'), 'utf8')) as {
      collections: Record<string, { variables: { path: string; cssVar: string; codeSyntax: string }[] }>;
    };
    const differ: string[] = [];
    let total = 0;
    for (const [id, collection] of Object.entries(model.collections)) {
      for (const v of collection.variables) {
        total++;
        if (`var(${v.cssVar})` !== v.codeSyntax) differ.push(`${id}/${v.path}`);
      }
    }
    expect(total).toBe(collections.reduce((n, c) => n + Object.keys(c.variables).length, 0));
    expect(differ).toEqual([]);
  });

  it('carries code syntax for Android and iOS and the scopes of every variable', () => {
    // The Storybook details panel shows all three platforms and the scopes, as
    // Figma's edit panel does; Android and iOS follow the Web name (AGENTS.md).
    const meta = JSON.parse(readFileSync(join(root, 'tokens/figma/meta.json'), 'utf8')) as Record<
      string,
      { s: string[][]; v: [string, string, number, string, string, number][] }
    >;
    const camel = (css: string) => css.slice(2).replace(/-([a-z0-9])/g, (_, c: string) => c.toUpperCase());
    const off: string[] = [];
    for (const [id, { s, v }] of Object.entries(meta)) {
      for (const [path, css, , android, ios, scope] of v) {
        if (android !== camel(css) || ios.slice(ios.indexOf('.') + 1) !== camel(css) || !Array.isArray(s[scope]))
          off.push(`${id}/${path}`);
      }
    }
    expect(off).toEqual([]);
  });

  it('puts every variable into a Storybook documentation group', () => {
    // docs.json is kept by hand; a variable outside every group silently drops
    // out of the Storybook table (size/min-width/* once did).
    const meta = JSON.parse(readFileSync(join(root, 'tokens/figma/meta.json'), 'utf8')) as Record<
      string,
      { v: [string, string, number][] }
    >;
    const docs = JSON.parse(readFileSync(join(root, 'tokens/figma/docs.json'), 'utf8')) as Record<string, string[]>;
    const orphans: string[] = [];
    for (const [id, { v }] of Object.entries(meta)) {
      const groups = docs[id] ?? [];
      for (const [path] of v) {
        if (!groups.some((g) => path === g || path.startsWith(`${g}/`))) orphans.push(`${id}/${path}`);
      }
    }
    expect(orphans).toEqual([]);
  });

  it('has at least one path that two collections both use', () => {
    // Guards the reason aliases carry a collection at all: if this ever stops
    // being true, the prefix is no longer load-bearing and the test above is
    // not testing what it claims to.
    const owners = new Map<string, string[]>();
    for (const collection of collections) {
      for (const path of Object.keys(collection.variables)) {
        owners.set(path, [...(owners.get(path) ?? []), collection.id]);
      }
    }
    const shared = [...owners].filter(([, ids]) => ids.length > 1);
    expect(shared.length).toBeGreaterThan(0);
  });
});

describe('adaptive.css', () => {
  const adaptive = css('adaptive.css');
  const media = (query: string) => adaptive.split(`@media ${query} {`)[1]?.split('@media')[0] ?? '';

  it('re-declares the hops into a lower mode in the theme the platform picked', () => {
    // <html> without data-theme in a dark OS: a control with its own status or a
    // <div data-accent="teal"> got the light theme's colours from the
    // `:where(:root)` re-declarations in theme.css.
    const dark = media('(prefers-color-scheme: dark)');
    for (const attr of ['data-status', 'data-accent', 'data-contrast']) {
      const selector = `:where(:root:not([data-theme])) [${attr}]:not([data-theme]) {`;
      expect(dark, selector).toContain(selector);
    }
    const status = dark.split('[data-status]:not([data-theme]) {')[1]?.split('}')[0] ?? '';
    expect(status).toContain('--status-fill-solid: var(--status-color-solid-low);');
    expect(status).toContain('--status-content-on-surface-default: var(--status-color-content-on-dark);');
  });

  it('re-declares the hops into a lower mode on the breakpoint the viewport picked', () => {
    for (const query of [
      '(max-width: 767px)',
      '(min-width: 768px) and (max-width: 1023px)',
      '(min-width: 1024px) and (max-width: 1439px)',
    ])
      for (const attr of ['data-radius', 'data-font']) {
        const selector = `:where(:root:not([data-device])) [${attr}]:not([data-device]) {`;
        expect(media(query), `${query} ${attr}`).toContain(selector);
      }
  });
});

describe('adaptive.css breakpoints', () => {
  // ❖ Responsive: LG 1440+ (по умолчанию) · MD 1024–1439 · SM 768–1023 · XS 360–767.
  it('switches XS, SM and MD by viewport width and leaves LG as the default', () => {
    const adaptive = css('adaptive.css');
    expect(adaptive).toContain('@media (max-width: 767px)');
    expect(adaptive).toContain('@media (min-width: 768px) and (max-width: 1023px)');
    expect(adaptive).toContain('@media (min-width: 1024px) and (max-width: 1439px)');
    expect(adaptive).not.toContain('1279px');
  });

  it('declares the new modes as attribute values', () => {
    const theme = css('theme.css');
    for (const selector of ['[data-device="lg"]', '[data-radius="full"]', '[data-appearance="ghost"]']) {
      expect(theme).toContain(selector);
    }
  });
});
