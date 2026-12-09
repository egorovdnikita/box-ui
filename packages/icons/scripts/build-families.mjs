/**
 * Builds the non-Solar icon families of Foundation – Core — Flags, Payments and
 * Brands.
 *
 * The Figma file is the source of truth for *what* belongs to each family (the
 * names and variant properties in `src/figma-families.json`) and for how each
 * entry looks: `figma/<family>/` holds every variant as exported by
 * `npm run icons:figma`, optimised. An entry is drawn from there whenever all
 * of its variants made it under the export's size budget; otherwise the build
 * falls back to the open distribution of the same artwork:
 *
 *   flags     flag-icons (MIT)              — 4x3 country flags by ISO 3166-1
 *   payments  @web3icons/core (MIT) +       — token logos by ticker
 *             cryptocurrency-icons (CC0)
 *   brands    simple-icons (CC0)            — brand marks by slug, with brand colour
 *
 * Emits src/data/families/<family>/<n>.json — the family's items in parts, each
 * `{ family, viewBoxDefault, items }` — and their loaders in
 * src/data/families/index.ts. Figma entries carry `variants`, keyed
 * the way `FamilyIcon` asks for them; fallbacks carry one `body` that the
 * component masks into the requested shape. Items found nowhere keep their
 * Figma name and get `body: null`, which the UI renders as a monogram.
 */

import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { importers, partition, writeParts } from './parts.mjs';

const require = createRequire(import.meta.url);
const pkg = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(pkg, 'src', 'data', 'families');
const figma = JSON.parse(readFileSync(join(pkg, 'src', 'figma-families.json'), 'utf8'));

/** Optimised Figma exports of one family, by file slug. */
function figmaArt(family) {
  const dir = join(pkg, 'figma', family);
  const manifest = JSON.parse(readFileSync(join(dir, 'manifest.json'), 'utf8'));
  const art = new Map();
  for (const { slug } of manifest.icons) art.set(slug, unwrap(readFileSync(join(dir, `${slug}.svg`), 'utf8')));
  return art;
}

/** Every variant of one entry, or `null` if any of them is missing. */
function variantsOf(art, base, keys) {
  const variants = {};
  for (const [key, file] of Object.entries(keys)) {
    const found = art.get(`${base}--${file}`);
    if (!found) return null;
    variants[key] = found;
  }
  return variants;
}

const nodeModules = (...parts) => join(pkg, '..', '..', 'node_modules', ...parts);
const normalise = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/\s*\(([^)]*)\)\s*$/, ' $1')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Pulls the viewBox and inner markup out of an `<svg>` document. */
function unwrap(svg) {
  const viewBox = svg.match(/viewBox="([^"]+)"/)?.[1] ?? '0 0 24 24';
  const body = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>[\s\S]*$/, '')
    .replace(/<title>[\s\S]*?<\/title>/g, '')
    // The accessible name lives on the <svg> FamilyIcon renders. Upstream
    // artwork sometimes labels its own shapes (San Marino in flag-icons puts
    // aria-label on <path>), which is invalid ARIA and doubles what is read out.
    .replace(/\s(?:aria-[a-z-]+|role)="[^"]*"/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return { viewBox, body };
}

// --- Flags -------------------------------------------------------------------

/** Figma spellings that `Intl.DisplayNames` does not resolve on its own. */
const FLAG_ALIASES = {
  'antigua and barbuda': 'ag',
  'bosnia and herzegovina': 'ba',
  'cabo verde': 'cv',
  'congo democratic': 'cd',
  'congo republic': 'cg',
  "cote d'ivoire": 'ci',
  'czech republic': 'cz',
  myanmar: 'mm',
  palestine: 'ps',
  'saint kitts and nevis': 'kn',
  'saint lucia': 'lc',
  'saint vincent and the grenadines': 'vc',
  'sao tome and principe': 'st',
  'trinidad and tobago': 'tt',
  turkey: 'tr',
  'united states of america': 'us',
  vatican: 'va',
};

/** `FamilyShape` -> the flag's `Style` variant in Figma. */
const FLAG_VARIANTS = { natural: 'shape', rounded: 'rounded', circle: 'circle' };

function buildFlags() {
  const art = figmaArt('flags');
  const dir = nodeModules('flag-icons', 'flags', '4x3');
  const codes = readdirSync(dir)
    .filter((f) => f.endsWith('.svg'))
    .map((f) => f.replace('.svg', ''));

  const byName = {};
  const display = new Intl.DisplayNames(['en'], { type: 'region' });
  for (const code of codes) {
    const region = code.toUpperCase();
    let name;
    try {
      name = display.of(region);
    } catch {
      continue;
    }
    if (name && name !== region) byName[normalise(name)] ??= code;
  }
  for (const [name, code] of Object.entries(FLAG_ALIASES)) byName[normalise(name)] = code;

  return figma.families.flags.items.map((name) => {
    const slug = slugify(name);
    const code = byName[normalise(name)] ?? null;
    const variants = variantsOf(art, slug, FLAG_VARIANTS);
    if (variants) return { slug, name, code, source: 'figma', variants, viewBox: null, body: null };
    if (!code) return { slug, name, code: null, source: null, viewBox: null, body: null };
    const { viewBox, body } = unwrap(readFileSync(join(dir, `${code}.svg`), 'utf8'));
    return { slug, name, code, source: 'flag-icons', viewBox, body };
  });
}

// --- Payments ----------------------------------------------------------------

function buildPayments() {
  const art = figmaArt('payments');
  const web3Dir = nodeModules('@web3icons', 'core', 'dist', 'svgs', 'tokens', 'branded');
  const web3 = new Map();
  for (const file of readdirSync(web3Dir)) {
    if (!file.endsWith('.svg.js')) continue;
    web3.set(file.replace('.svg.js', '').toLowerCase(), join(web3Dir, file));
  }

  const cryptoDir = nodeModules('cryptocurrency-icons', 'svg', 'color');
  const crypto = new Map();
  for (const file of readdirSync(cryptoDir)) {
    if (file.endsWith('.svg')) crypto.set(file.replace('.svg', '').toLowerCase(), join(cryptoDir, file));
  }

  const seen = new Set();
  const items = [];

  for (const label of figma.families.payments.items) {
    const ticker = label.match(/\(([^)]*)\)\s*$/)?.[1]?.trim() ?? null;
    const name = label.replace(/\s*\([^)]*\)\s*$/, '').trim();
    const slug = slugify(label);
    if (seen.has(slug)) continue;
    seen.add(slug);

    const drawn = art.get(slug);
    if (drawn) {
      items.push({ slug, name, ticker, ...drawn, source: 'figma' });
      continue;
    }

    const key = ticker?.toLowerCase();
    let svg = null;
    let source = null;

    if (key && web3.has(key)) {
      // `var TICKER = '<svg …>'` — take the string literal.
      const raw = readFileSync(web3.get(key), 'utf8');
      const literal = raw.match(/'([\s\S]*?)'\s*\n\nexport/) ?? raw.match(/=\s*\n?\s*'([\s\S]*)'/);
      if (literal) {
        svg = literal[1].replace(/\\n/g, '\n').replace(/\\'/g, "'");
        source = 'web3icons';
      }
    }
    if (!svg && key && crypto.has(key)) {
      svg = readFileSync(crypto.get(key), 'utf8');
      source = 'cryptocurrency-icons';
    }

    if (!svg) {
      items.push({ slug, name, ticker, viewBox: null, body: null, source: null });
      continue;
    }
    const { viewBox, body } = unwrap(svg);
    items.push({ slug, name, ticker, viewBox, body, source });
  }

  return items;
}

// --- Brands ------------------------------------------------------------------

/** Figma brand name -> simple-icons slug, where they differ. */
const BRAND_ALIASES = {
  Twitter: 'x',
  Github: 'github',
  imo: null,
  Signal: 'signal',
  'Facebook Messenger': 'messenger',
};

/** `${tone}` or `${tone}-circle` -> the brand's `Style, Circle Shape` variant in Figma. */
const BRAND_VARIANTS = {
  original: 'original-circle-shape-false',
  'original-circle': 'original-circle-shape-true',
  solid: 'solid-circle-shape-false',
  'solid-circle': 'solid-circle-shape-true',
};

/**
 * Monochrome marks are filled with `surface/base/content/strong` in Figma; the
 * export bakes that to #FAFAFA. `currentColor` hands it back to the theme.
 */
const themed = ({ viewBox, body }) => ({ viewBox, body: body.replace(/#fafafa\b/gi, 'currentColor') });

function brandVariants(art, slug) {
  // Apple, GitHub and Medium are monochrome and have no separate Solid variant.
  const keys = { ...BRAND_VARIANTS };
  if (!art.has(`${slug}--${keys.solid}`)) {
    keys.solid = keys.original;
    keys['solid-circle'] = keys['original-circle'];
  }
  const variants = variantsOf(art, slug, keys);
  return variants && Object.fromEntries(Object.entries(variants).map(([key, v]) => [key, themed(v)]));
}

function buildBrands() {
  const art = figmaArt('brands');
  const si = require('simple-icons');
  const bySlug = new Map();
  for (const icon of Object.values(si)) {
    if (icon && typeof icon === 'object' && icon.slug) bySlug.set(icon.slug, icon);
  }

  return figma.families.brands.items.map((name) => {
    const slug = slugify(name);
    const variants = brandVariants(art, slug);
    if (variants) return { slug, name, source: 'figma', variants, viewBox: null, body: null, color: null };
    const target = name in BRAND_ALIASES ? BRAND_ALIASES[name] : slug;
    const icon = target ? bySlug.get(target) : null;
    if (!icon) return { slug, name, source: null, viewBox: null, body: null, color: null };
    const { viewBox, body } = unwrap(icon.svg);
    return { slug, name, source: 'simple-icons', viewBox, body, color: `#${icon.hex}` };
  });
}

// --- Emit --------------------------------------------------------------------

const builders = { flags: buildFlags, payments: buildPayments, brands: buildBrands };

mkdirSync(out, { recursive: true });
const index = {};
const loaders = [];

for (const [family, build] of Object.entries(builders)) {
  const items = build();
  const meta = figma.families[family];
  const resolved = items.filter((i) => i.body || i.variants).length;
  const fromFigma = items.filter((i) => i.source === 'figma').length;

  const files = writeParts(
    join(out, family),
    partition(items).map((part) => ({ family, viewBoxDefault: '0 0 24 24', items: part })),
  );
  loaders.push(`  ${family}: [${importers(family, files)}],`);

  index[family] = {
    figmaPage: meta.figmaPage,
    figmaNaming: meta.figmaNaming,
    variantProperty: meta.variantProperty ?? null,
    variants: meta.variants ?? null,
    variantProperties: meta.variantProperties ?? null,
    note: meta.note ?? null,
    total: items.length,
    resolved,
    fromFigma,
  };

  console.log(`${family.padEnd(9)} ${resolved}/${items.length} with geometry, ${fromFigma} from Figma`);
}

writeFileSync(join(pkg, 'src', 'families.json'), `${JSON.stringify(index, null, 2)}\n`);
writeFileSync(
  join(out, 'index.ts'),
  `// Generated by scripts/build-families.mjs — do not edit.\nimport type { IconFamily } from '../../families';\n\n/** Each family's parts (see scripts/parts.mjs): loaded together, merged by \`familyStore.ts\`. */\nexport const familyParts: Record<IconFamily, (() => Promise<unknown>)[]> = {\n${loaders.join('\n')}\n};\n`,
);
