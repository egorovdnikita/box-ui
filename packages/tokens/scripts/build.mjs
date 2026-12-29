/**
 * Builds @box-ui/tokens from the Figma Variables dumps.
 *
 *   tokens/figma/*.txt  ->  dist/css/*.css + dist/index.js + dist/index.d.ts + dist/tokens.json
 *
 * The Figma variable graph is preserved 1:1: every alias becomes a `var()`
 * reference, so switching a mode on an element re-resolves the whole chain
 * exactly the way switching a mode does in Figma.
 *
 *   ◉ Primitives            raw literals, one "Value" mode
 *     ^-- ❖ Color           named ramps over the palette
 *          ^-- ❖ Status          [data-status]      Positive Warning Negative Information
 *     ^-- ★ Contrast        [data-contrast]    Default Contrast (обе версии каждого цвета)
 *          ^-- ★ Color           [data-accent]      Indigo Teal Lime Fuchsia Yellow Monochrome
 *               ^-- ❖ Theme           [data-theme]       Light Dark
 *                    ^-- ❖ Appearance      [data-appearance]  Solid Soft Outline Ghost
 *                         ^-- ❖ State           [data-state]       Default Hover Active Disabled
 *     ^-- ★ Rounding        [data-radius]      Low Medium High Full
 *     ^-- ★ Typography      [data-font]        Inter, Inter Display, Inter Tight, Inter Variable, SF Pro Rounded
 *     ^-- ★ Icon            [data-icon-style]  Bold … Outline
 *          ^-- ❖ Responsive      [data-device]      LG MD SM XS (брейкпоинты)
 *               ^-- ❖ Position        [data-position]  Single, Row First, Row Last, Column First, Column Last, Middle
 */

import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { aliasesIn, parseDumps } from './parse-figma.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const pkg = join(here, '..');
const repo = join(pkg, '..', '..');
const dist = join(pkg, 'dist');

/** Not a Figma variable: the fallback stack appended to every brand typeface. */
const FONT_FALLBACK = '--font-fallback';
const SOURCE = 'https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core';

/**
 * How each collection is rendered.
 *   strip     — leading path segment dropped when nesting the JS token trees
 *   switch    — the HTML attribute that selects a mode, plus its default mode
 *   fontStack — string values get the fallback font stack appended
 *
 * CSS names are not invented here: each variable's Web code syntax in Figma is
 * its name, so what Dev Mode shows is what the stylesheet declares.
 */
const LAYERS = {
  'prim-color': { strip: 'color', label: 'Палитра' },
  'prim-spacing': { label: 'Отступы' },
  'prim-rounding': { label: 'Скругления' },
  'prim-size': { label: 'Размеры' },
  'prim-type': { strip: 'typography', label: 'Типографическая шкала' },

  'sys-color': { strip: 'color', label: 'Именованные шкалы' },

  'brand-contrast': {
    label: 'Контраст',
    switch: { attr: 'data-contrast', default: 'Default' },
  },
  'brand-color': {
    strip: 'color',
    label: 'Акцент',
    switch: { attr: 'data-accent', default: 'Indigo' },
  },
  'brand-rounding': {
    strip: 'rounding',
    label: 'Скругления',
    switch: { attr: 'data-radius', default: 'Low' },
  },
  'brand-type': {
    strip: 'font-family',
    label: 'Гарнитура',
    fontStack: true,
    switch: { attr: 'data-font', default: 'Inter' },
  },
  'brand-icon': { label: 'Стиль иконок', switch: { attr: 'data-icon-style', default: 'Bold' } },

  'sys-theme': { label: 'Тема', switch: { attr: 'data-theme', default: 'Light' } },
  'sys-responsive': { label: 'Устройство', switch: { attr: 'data-device', default: 'LG 1440+' } },
  'sys-status': {
    label: 'Статус',
    switch: { attr: 'data-status', default: 'Positive' },
  },
  'sys-appearance': {
    label: 'Вид контрола',
    switch: { attr: 'data-appearance', default: 'Solid' },
  },
  'sys-state': {
    label: 'Состояние контрола',
    switch: { attr: 'data-state', default: 'Default' },
  },
  'sys-position': {
    label: 'Место в группе',
    switch: { attr: 'data-position', default: 'Single' },
  },
};

/** Emission order. `var()` resolves at use time, so this is for readability. */
const ORDER = [
  'prim-color',
  'prim-spacing',
  'prim-rounding',
  'prim-size',
  'prim-type',
  'sys-color',
  'brand-contrast',
  'brand-color',
  'brand-rounding',
  'brand-type',
  'brand-icon',
  'sys-status',
  'sys-theme',
  'sys-responsive',
  'sys-position',
  'sys-appearance',
  'sys-state',
];

const UNITLESS = /font-weight\//;

const slug = (s) =>
  s
    .toLowerCase()
    .replace(/[\s/]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-');

// ---------------------------------------------------------------------------

const collections = parseDumps(join(repo, 'tokens', 'figma'));
const byId = Object.fromEntries(collections.map((c) => [c.id, c]));

for (const id of Object.keys(LAYERS)) if (!byId[id]) throw new Error(`No dump for collection "${id}"`);
for (const c of collections) if (!LAYERS[c.id]) throw new Error(`Dump "${c.id}" has no entry in LAYERS`);
if (ORDER.length !== collections.length) throw new Error('ORDER does not cover every collection');

/**
 * Descriptions, code syntax on all three platforms and scopes, exported
 * verbatim from Figma next to the value dumps:
 * `{ [collection]: { d: [description…], s: [[scope…]…], v: [[path, cssName, d-index, android, ios, s-index]…] } }`.
 */
const meta = JSON.parse(readFileSync(join(repo, 'tokens', 'figma', 'meta.json'), 'utf8'));
const info = {};
for (const c of collections) {
  const m = meta[c.id];
  if (!m) throw new Error(`tokens/figma/meta.json has no entry for "${c.id}"`);
  for (const [path, css, d, android, ios, s] of m.v)
    info[`${c.id}/${path}`] = { css, description: m.d[d], android, ios, scopes: m.s[s] };
  for (const path of Object.keys(c.variables))
    if (!info[`${c.id}/${path}`]) throw new Error(`${c.id}/${path} has no code syntax in meta.json`);
  if (m.v.length !== Object.keys(c.variables).length)
    throw new Error(
      `meta.json lists ${m.v.length} variables for "${c.id}", the dump has ${Object.keys(c.variables).length}`,
    );
}

/** css var name -> "<collection>/<path>", so a clash is a build failure. */
const owners = new Map();

function varName(collectionId, path) {
  const owner = `${collectionId}/${path}`;
  const name = info[owner].css;
  const existing = owners.get(name);
  if (existing && existing !== owner) throw new Error(`"${name}" is claimed by both ${existing} and ${owner}`);
  owners.set(name, owner);
  return name;
}

// Name everything up front so a clash fails before any file is written.
for (const id of ORDER) for (const path of Object.keys(byId[id].variables)) varName(id, path);

for (const c of collections)
  for (const [path, v] of Object.entries(c.variables))
    for (const value of Object.values(v.values))
      for (const alias of aliasesIn(value))
        if (!byId[alias.collection].variables[alias.ref])
          throw new Error(`${c.id}/${path} aliases "${alias.collection}:${alias.ref}", which does not exist`);

function cssValue(collectionId, path, value) {
  switch (value.type) {
    case 'color':
      return value.value;
    case 'number':
      return UNITLESS.test(path) ? String(value.value) : `${value.value}px`;
    case 'string':
      return LAYERS[collectionId].fontStack ? `"${value.value}", var(${FONT_FALLBACK})` : `"${value.value}"`;
    case 'alias':
      return `var(${varName(value.collection, value.ref)})`;
    case 'alpha':
      // Figma stores "this colour, at N% opacity"; color-mix() is the CSS spelling.
      return `color-mix(in srgb, ${cssValue(collectionId, path, value.base)} ${value.opacity}%, transparent)`;
    default:
      throw new Error(`Unsupported value type "${value.type}" in ${collectionId}/${path}`);
  }
}

const declaration = (collectionId, path, value) =>
  `  ${varName(collectionId, path)}: ${cssValue(collectionId, path, value)};`;

const block = (selectors, lines) => `${selectors.join(',\n')} {\n${lines.join('\n')}\n}\n`;

// A breakpoint mode carries its width range in Figma (`XS 360–767`); the attribute
// value is the name alone (`data-device="xs"`), so the range can change freely.
const modeSlug = (m) => slug(m.replace(/\s+\d+(\s*[–-]\s*\d+|\+)$/, ''));

const header = (title) =>
  `/* ${title}\n * Generated by packages/tokens/scripts/build.mjs from tokens/figma/*.txt.\n * Do not edit by hand — edit the Figma Variables, re-export the dumps and re-run\n * \`npm run build -w @box-ui/tokens\`. See tokens/figma/README.md.\n */\n\n`;

// --- primitives.css: every collection with a single "Value" mode ------------

const primitiveCss = [header('box-ui — примитивы и именованные шкалы')];
const primitiveLines = [`  ${FONT_FALLBACK}: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;`];

for (const id of ORDER) {
  const c = byId[id];
  if (LAYERS[id].switch) continue;
  primitiveLines.push(`\n  /* ${c.figmaName} */`);
  for (const [path, v] of Object.entries(c.variables)) primitiveLines.push(declaration(id, path, v.values[c.modes[0]]));
}
primitiveCss.push(block([':root'], primitiveLines));

// --- theme.css: one block per Figma mode ------------------------------------

const themeCss = [header('box-ui — переключаемые коллекции, по блоку на моду Figma')];

for (const id of ORDER) {
  const c = byId[id];
  const layer = LAYERS[id];
  if (!layer.switch) continue;

  themeCss.push(`/* ${c.figmaName} — [${layer.switch.attr}] */\n`);

  for (const mode of c.modes) {
    const lines = Object.entries(c.variables).map(([path, v]) => declaration(id, path, v.values[mode]));
    const selectors = [`[${layer.switch.attr}="${modeSlug(mode)}"]`];
    // The default mode also lands on :root, at zero specificity so that an
    // explicit attribute anywhere in the tree always wins.
    if (mode === layer.switch.default) selectors.unshift(':where(:root)');
    themeCss.push(block(selectors, lines));
  }
}

/*
 * A mode set on its own somewhere in the tree — `<div data-accent="teal">`,
 * which is what `<BoxUIProvider accent="teal">` renders, or `data-status` on a
 * control — changed nothing by itself: the upper-layer variables that read that
 * collection are declared on the element that carries `data-theme` /
 * `data-device` (usually <html>), and a custom property is substituted where it
 * is declared. Its children inherited the already-resolved Indigo colour, Low
 * radius, Inter font, Positive status.
 *
 * So the upper-layer variables that reach a lower collection are re-declared,
 * per upper mode, on every element that sets the lower attribute without setting
 * the upper one itself (an element that sets both is covered by the blocks
 * above). The sets are transitive closures over the alias graph, not
 * hand-written lists, and they cross collections: ★ Contrast is reached by
 * ★ Color directly and by ❖ Theme through ★ Color, so an element with
 * its own [data-contrast] re-declares both. adaptive.css repeats the same sets
 * for the modes it picks from the platform.
 *
 * Limit: with opposite upper modes nested (light inside dark inside light) the
 * rule emitted last wins, because CSS has no notion of the nearest ancestor.
 */
const LOWERS = {
  'brand-contrast': ['brand-color', 'sys-theme', 'sys-responsive'],
  'brand-color': ['sys-theme', 'sys-responsive'],
  'brand-rounding': ['sys-theme', 'sys-responsive'],
  'brand-type': ['sys-theme', 'sys-responsive'],
  'brand-icon': ['sys-theme', 'sys-responsive'],
  'sys-status': ['sys-theme'],
};

/** `{ [lower]: { [upper]: [path…] } }` — upper variables that lead into the lower collection. */
const REACH = {};
for (const [lowerId, uppers] of Object.entries(LOWERS)) {
  const reach = new Set();
  for (let grew = true; grew;) {
    grew = false;
    for (const upperId of uppers)
      for (const [path, v] of Object.entries(byId[upperId].variables)) {
        const key = `${upperId}:${path}`;
        if (reach.has(key)) continue;
        const hit = Object.values(v.values).some((value) =>
          [...aliasesIn(value)].some((a) => a.collection === lowerId || reach.has(`${a.collection}:${a.ref}`)),
        );
        if (hit) {
          reach.add(key);
          grew = true;
        }
      }
  }
  REACH[lowerId] = {};
  for (const upperId of uppers) {
    const paths = [...reach]
      .filter((k) => k.startsWith(`${upperId}:`))
      .map((k) => k.slice(upperId.length + 1))
      .sort();
    if (paths.length) REACH[lowerId][upperId] = paths;
  }
}
if (!REACH['sys-status']['sys-theme']) throw new Error('No ❖ Theme variable reaches ❖ Status');

/** `[data-accent]:not([data-theme])` — the lower attribute set without the upper one. */
const ownLower = (lowerId, upperId) => `[${LAYERS[lowerId].switch.attr}]:not([${LAYERS[upperId].switch.attr}])`;

/** Declarations of the upper variables that reach `lowerId`, in one upper mode. */
const reachLines = (lowerId, upperId, mode) =>
  REACH[lowerId][upperId].map((path) => declaration(upperId, path, byId[upperId].variables[path].values[mode]));

for (const [lowerId, byUpper] of Object.entries(REACH))
  for (const [upperId, paths] of Object.entries(byUpper)) {
    const upper = byId[upperId];
    const upperAttr = LAYERS[upperId].switch.attr;
    themeCss.push(
      `/* ${paths.length} переменных «${upper.figmaName}», ведущих в «${byId[lowerId].figmaName}» —\n * переобъявлены на элементе с собственным [${LAYERS[lowerId].switch.attr}]. */\n`,
    );
    const own = ownLower(lowerId, upperId);
    for (const mode of upper.modes) {
      const selectors = [`[${upperAttr}="${modeSlug(mode)}"] ${own}`];
      if (mode === LAYERS[upperId].switch.default) selectors.unshift(`:where(:root) ${own}`);
      themeCss.push(block(selectors, reachLines(lowerId, upperId, mode)));
    }
  }

// --- controls.css: the State collection, driven by CSS instead of attributes -

const stateCss = [
  header('box-ui — состояния контролов через псевдоклассы'),
  `/* The Figma "State" collection is a mode, so [data-state] switches it. CSS cannot
 * set an attribute on hover, so this file maps the same modes onto the matching
 * pseudo-classes for any element carrying [data-box-control]. Opt in with:
 *   @import "@box-ui/tokens/css/controls.css";
 */\n`,
];
{
  const c = byId['sys-state'];
  const lines = (mode) =>
    Object.entries(c.variables).map(([path, v]) => declaration('sys-state', path, v.values[mode]));
  const enabled = ':not(:disabled):not([aria-disabled="true"])';
  stateCss.push(
    `@media (hover: hover) {\n${block(
      [`  [data-box-control]:hover${enabled}`],
      lines('Hover').map((l) => `  ${l}`),
    )}}\n`,
  );
  stateCss.push(block([`[data-box-control]:active${enabled}`], lines('Active')));
  stateCss.push(block([`[data-box-control]:disabled`, `[data-box-control][aria-disabled="true"]`], lines('Disabled')));
}

// --- adaptive.css: let the platform pick a mode when the author has not ------

const adaptive = [header('box-ui — автоматический выбор моды (подключается отдельно)')];

/*
 * The re-declarations of theme.css, in the mode the platform picked. `:where()`
 * keeps them at the specificity of the default-mode rules they replace, and this
 * file loads after theme.css, so an explicit upper attribute on an ancestor
 * (`[data-theme="light"]`) still wins.
 */
const redeclared = (upperId, mode) => {
  const upperAttr = LAYERS[upperId].switch.attr;
  return Object.entries(REACH)
    .filter(([, byUpper]) => byUpper[upperId])
    .map(([lowerId]) =>
      block(
        [`  :where(:root:not([${upperAttr}])) ${ownLower(lowerId, upperId)}`],
        reachLines(lowerId, upperId, mode).map((l) => `  ${l}`),
      ),
    )
    .join('');
};
{
  const dark = Object.entries(byId['sys-theme'].variables).map(([p, v]) => declaration('sys-theme', p, v.values.Dark));
  adaptive.push(
    `@media (prefers-color-scheme: dark) {\n${block(
      ['  :root:not([data-theme="light"])'],
      dark.map((l) => `  ${l}`),
    )}${redeclared('sys-theme', 'Dark')}}\n`,
  );

  // Breakpoints of ❖ Responsive: LG 1440+ is the default mode, the others
  // take over by viewport width unless the document names a device itself.
  const BREAKPOINTS = [
    ['XS 360–767', '(max-width: 767px)'],
    ['SM 768–1023', '(min-width: 768px) and (max-width: 1023px)'],
    ['MD 1024–1439', '(min-width: 1024px) and (max-width: 1439px)'],
  ];
  for (const [mode, query] of BREAKPOINTS) {
    const lines = Object.entries(byId['sys-responsive'].variables).map(([p, v]) =>
      declaration('sys-responsive', p, v.values[mode]),
    );
    adaptive.push(
      `@media ${query} {\n${block(
        ['  :root:not([data-device])'],
        lines.map((l) => `  ${l}`),
      )}${redeclared('sys-responsive', mode)}}\n`,
    );
  }
}

const indexCss = `${header('box-ui — все токены')}@import "./primitives.css";\n@import "./theme.css";\n`;

// --- JS / TS ----------------------------------------------------------------

const model = { $source: { figma: SOURCE }, collections: {} };

for (const id of ORDER) {
  const c = byId[id];
  const layer = LAYERS[id];
  model.collections[id] = {
    figmaName: c.figmaName,
    label: layer.label,
    attribute: layer.switch?.attr ?? null,
    defaultMode: layer.switch ? modeSlug(layer.switch.default) : null,
    modes: c.modes.map((m) => ({ name: m, slug: modeSlug(m) })),
    variables: Object.entries(c.variables).map(([path, v]) => ({
      path,
      cssVar: varName(id, path),
      /** The Web code syntax exactly as Figma shows it in Dev Mode. */
      codeSyntax: `var(${info[`${id}/${path}`].css})`,
      codeSyntaxAndroid: info[`${id}/${path}`].android,
      codeSyntaxIOS: info[`${id}/${path}`].ios,
      description: info[`${id}/${path}`].description,
      scopes: info[`${id}/${path}`].scopes,
      values: Object.fromEntries(
        c.modes.map((m) => {
          const value = v.values[m];
          if (value.type === 'alias')
            return [
              modeSlug(m),
              { alias: `${value.collection}:${value.ref}`, cssVar: varName(value.collection, value.ref) },
            ];
          if (value.type === 'alpha') {
            const base = value.base;
            return [
              modeSlug(m),
              base.type === 'alias'
                ? {
                    alias: `${base.collection}:${base.ref}`,
                    cssVar: varName(base.collection, base.ref),
                    opacity: value.opacity,
                  }
                : { value: base.value, opacity: value.opacity },
            ];
          }
          return [modeSlug(m), { value: value.value }];
        }),
      ),
    })),
  };
}

const switchable = Object.entries(model.collections).filter(([, c]) => c.attribute);
const modeLists = Object.fromEntries(switchable.map(([id, c]) => [id, c.modes.map((m) => m.slug)]));

/** `surface/base/fill/page` -> `tokens.surface.base.fill.page` */
function nest(id) {
  const tree = {};
  for (const v of model.collections[id].variables) {
    const parts = (LAYERS[id].strip ? v.path.replace(new RegExp(`^${LAYERS[id].strip}/`), '') : v.path).split('/');
    let node = tree;
    parts.forEach((part, i) => {
      const key = part.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      if (i === parts.length - 1) node[key] = `var(${v.cssVar})`;
      else node = node[key] ??= {};
    });
  }
  return tree;
}

const TREES = {
  palette: 'sys-color',
  theme: 'sys-theme',
  accent: 'brand-color',
  status: 'sys-status',
  control: 'sys-appearance',
  state: 'sys-state',
  layout: 'sys-responsive',
  radius: 'brand-rounding',
  typeface: 'brand-type',
};

const js = `${header('box-ui — API токенов')}export const modes = ${JSON.stringify(modeLists, null, 2)};

export const attributes = ${JSON.stringify(Object.fromEntries(switchable.map(([id, c]) => [id, c.attribute])), null, 2)};

export const defaults = ${JSON.stringify(Object.fromEntries(switchable.map(([id, c]) => [id, c.defaultMode])), null, 2)};

/** Токены как готовые \`var()\`-ссылки. */
${Object.entries(TREES)
  .map(([name, id]) => `export const ${name} = ${JSON.stringify(nest(id), null, 2)};`)
  .join('\n\n')}

/** Полный граф переменных Figma — для документации и инструментов. */
export { default as model } from './model.js';
`;

const dts = `${header('box-ui — API токенов')}export declare const modes: {
${Object.entries(modeLists)
  .map(([k, v]) => `  "${k}": ${v.map((m) => `"${m}"`).join(' | ')}[];`)
  .join('\n')}
};
${Object.entries(modeLists)
  .map(
    ([k, v]) =>
      `export type ${k.replace(/(^|-)([a-z])/g, (_, __, ch) => ch.toUpperCase())}Mode = ${v.map((m) => `"${m}"`).join(' | ')};`,
  )
  .join('\n')}

export declare const attributes: Record<string, string>;
export declare const defaults: Record<string, string>;

type TokenTree = { [key: string]: string | TokenTree };
${Object.keys(TREES)
  .map((name) => `export declare const ${name}: TokenTree;`)
  .join('\n')}

export interface TokenVariable {
  path: string;
  cssVar: string;
  /** Web code syntax as Figma shows it, e.g. \`var(--surface-base-fill-page)\`. */
  codeSyntax: string;
  /** Android code syntax as Figma shows it, e.g. \`surfaceBaseFillPage\`. */
  codeSyntaxAndroid: string;
  /** iOS code syntax as Figma shows it, e.g. \`Color.surfaceBaseFillPage\`. */
  codeSyntaxIOS: string;
  /** The variable's description in Figma. */
  description: string;
  /** Figma scopes (where the variable is offered in pickers); empty = hidden wiring. */
  scopes: string[];
  values: Record<string, { value?: string | number; alias?: string; cssVar?: string; opacity?: number }>;
}
export interface TokenCollection {
  figmaName: string;
  label: string;
  attribute: string | null;
  defaultMode: string | null;
  modes: { name: string; slug: string }[];
  variables: TokenVariable[];
}
export declare const model: { $source: Record<string, string>; collections: Record<string, TokenCollection> };
`;

// --- write ------------------------------------------------------------------

mkdirSync(join(dist, 'css'), { recursive: true });
writeFileSync(join(dist, 'css', 'primitives.css'), primitiveCss.join(''));
writeFileSync(join(dist, 'css', 'theme.css'), themeCss.join(''));
writeFileSync(join(dist, 'css', 'controls.css'), stateCss.join(''));
writeFileSync(join(dist, 'css', 'adaptive.css'), adaptive.join(''));
writeFileSync(join(dist, 'css', 'index.css'), indexCss);
writeFileSync(join(dist, 'tokens.json'), `${JSON.stringify(model, null, 2)}\n`);
// One module per collection, assembled by model.js: a single module of the
// whole graph is over half a megabyte, which a bundler cannot split, so an app
// (or Storybook) that ships the model would carry one oversized chunk.
rmSync(join(dist, 'model'), { recursive: true, force: true });
mkdirSync(join(dist, 'model'), { recursive: true });
const modelIds = Object.keys(model.collections);
const modelVar = (id) => `c_${id.replace(/-/g, '_')}`;
for (const id of modelIds) {
  writeFileSync(
    join(dist, 'model', `${id}.js`),
    `${header(`box-ui — коллекция «${model.collections[id].figmaName}»`)}export default ${JSON.stringify(model.collections[id], null, 2)};\n`,
  );
}
writeFileSync(
  join(dist, 'model.js'),
  `${header('box-ui — граф переменных Figma')}${modelIds.map((id) => `import ${modelVar(id)} from './model/${id}.js';\n`).join('')}\nexport default {\n  $source: ${JSON.stringify(model.$source)},\n  collections: {\n${modelIds.map((id) => `    '${id}': ${modelVar(id)},\n`).join('')}  },\n};\n`,
);
writeFileSync(join(dist, 'index.js'), js);
writeFileSync(join(dist, 'index.d.ts'), dts);

console.log(
  `@box-ui/tokens built — ${collections.length} коллекций, ${owners.size} переменных\n  ` +
    ORDER.map((id) => {
      const c = byId[id];
      const attr = LAYERS[id].switch ? ` [${LAYERS[id].switch.attr}]` : '';
      return `${c.figmaName}${attr}: ${Object.keys(c.variables).length} × ${c.modes.length}`;
    }).join('\n  '),
);
