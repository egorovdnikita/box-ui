import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { addons } from 'storybook/preview-api';
import { SELECT_STORY } from 'storybook/internal/core-events';
import { Icon, ICON_STYLES, type IconStyle } from '@box-ui/icons';
import { model, type TokenCollection, type TokenVariable } from '@box-ui/tokens';
import docGroups from '../../../tokens/figma/docs.json';
import {
  Counts,
  Empty,
  MultiSelect,
  Page,
  ResetFilters,
  Scope,
  Search,
  Segmented,
  Select,
  ShareLink,
  ToolbarButton,
  counted,
  matches,
  useCopy,
} from './_ui';
import type { ModeGlobals } from './_ui';
import { FigmaIcon } from './_figma-icons';

/*
 * A token table in the spirit of Figma's variables table: a heading per group
 * with the path dimmed and its last segment bright,
 * a name column with the variable's type, one value column per mode, and a
 * button that opens the variable's details the way Figma's edit panel does —
 * description, values, code syntax on all three platforms and scopes. It is
 * drawn in Storybook's own chrome; only the swatches and previews are box-ui.
 */

type Value = TokenVariable['values'][string];
export type Kind = 'color' | 'number' | 'string';

export const collections = model.collections as Record<string, TokenCollection>;

/** Which `Scope` prop pins a collection's mode on a single cell. */
const SCOPE_PROP: Record<string, keyof ModeGlobals> = {
  'brand-color': 'accent',
  'brand-contrast': 'contrast',
  'brand-rounding': 'radius',
  'brand-type': 'font',
  'sys-theme': 'theme',
  'sys-status': 'status',
  'sys-appearance': 'appearance',
  'sys-state': 'state',
  'sys-responsive': 'device',
  'sys-position': 'position',
};

/** The story that documents each collection, for links between pages. */
export const STORY_OF: Record<string, string> = {
  'prim-color': 'tokens-primitives--color',
  'prim-type': 'tokens-primitives--typography',
  'prim-rounding': 'tokens-primitives--rounding',
  'prim-spacing': 'tokens-primitives--spacing',
  'prim-size': 'tokens-primitives--size',
  'brand-color': 'tokens-brand--color',
  'brand-contrast': 'tokens-brand--contrast',
  'brand-rounding': 'tokens-brand--rounding',
  'brand-type': 'tokens-brand--typography',
  'brand-icon': 'tokens-brand--icon',
  'sys-color': 'tokens-system--color',
  'sys-theme': 'tokens-system--themes',
  'sys-appearance': 'tokens-system--appearance',
  'sys-state': 'tokens-system--state',
  'sys-status': 'tokens-system--status',
  'sys-responsive': 'tokens-system--responsive',
  'sys-position': 'tokens-system--position',
};

/** Collections in the order of the sidebar and of the Figma spec cards. */
export const COLLECTION_ORDER = Object.keys(STORY_OF);

function find(alias: string): { collection: string; variable: TokenVariable } | null {
  const [collection, path] = [alias.slice(0, alias.indexOf(':')), alias.slice(alias.indexOf(':') + 1)];
  const variable = collections[collection]?.variables.find((v) => v.path === path);
  return variable ? { collection, variable } : null;
}

/** Follows aliases down to a literal to learn what kind of value a variable holds. */
export function kindOf(variable: TokenVariable, depth = 0): Kind {
  const first = Object.values(variable.values)[0];
  if (!first) return 'string';
  if (first.alias && depth < 12) {
    const target = find(first.alias);
    return target ? kindOf(target.variable, depth + 1) : 'string';
  }
  if (first.opacity !== undefined) return 'color';
  if (typeof first.value === 'number') return 'number';
  return typeof first.value === 'string' && first.value.startsWith('#') ? 'color' : 'string';
}

/** The literal a variable lands on in `mode`, following aliases across collections. */
function resolveLiteral(variable: TokenVariable, mode: string): string | number | undefined {
  let value: Value | undefined = variable.values[mode] ?? Object.values(variable.values)[0];
  for (let depth = 0; value?.alias && depth < 12; depth++) {
    const target: TokenVariable | undefined = find(value.alias)?.variable;
    value = target && (target.values[mode] ?? Object.values(target.values)[0]);
  }
  return value?.value;
}

/** The variable type icon from the Figma specs. */
export const KindIcon = ({ kind, size = 16 }: { kind: Kind; size?: number }) => <FigmaIcon name={kind} size={size} />;
const KIND_LABEL: Record<Kind, string> = { color: 'цвет', number: 'число', string: 'строка' };

const slug = (parts: string[]) =>
  parts
    .join('-')
    .replace(/[^a-z0-9-]+/gi, '-')
    .toLowerCase();
const groupId = (path: string[]) => `group-${slug(path)}`;
const rowId = (cssVar: string) => `row-${cssVar.replace(/^--/, '')}`;

const aliasPath = (alias?: string) => (alias ? alias.slice(alias.indexOf(':') + 1) : '');

/** `#00000014` -> `{ hex: '000000', opacity: 8 }` */
function splitHex(value: string) {
  const hex = value.replace('#', '').toUpperCase();
  const alpha = hex.length === 8 ? Math.round((parseInt(hex.slice(6), 16) / 255) * 100) : null;
  return { hex: hex.slice(0, 6), opacity: alpha };
}

function literal(value: string | number | undefined, path: string) {
  if (typeof value === 'number') return /font-weight\//.test(path) ? String(value) : `${value}px`;
  return String(value ?? '—');
}

// --- moving between tokens ---------------------------------------------------

/**
 * Switching stories keeps the preview iframe, so the token to land on can wait
 * here while the manager loads the page that documents it.
 */
let pending: string | null = null;
const openPages = new Map<string, (path: string) => void>();

/** Opens the page of `collection:path` and scrolls to that variable. */
export function goToToken(alias: string) {
  const collection = alias.slice(0, alias.indexOf(':'));
  const path = aliasPath(alias);
  const here = openPages.get(collection);
  if (here) return here(path);
  pending = alias;
  addons.getChannel().emit(SELECT_STORY, { storyId: STORY_OF[collection] });
}

/** Opens a collection's page at the top. */
export function goToCollection(collection: string) {
  pending = null;
  addons.getChannel().emit(SELECT_STORY, { storyId: STORY_OF[collection] });
}

// --- previews ----------------------------------------------------------------

/** A step of the type ramp in ❖ Responsive: `display-l`, `h1` … `h5`, `body-m`, `caption-l`. */
type TextVariant = string;

/**
 * The step set in its own tokens — family, weight, size, line height and
 * tracking from ❖ Responsive and ★ Typography, so the sample follows the font
 * and device modes. Headings and display use the heading face, semibold.
 */
function typeStyle(variant: TextVariant): CSSProperties {
  const heading = /^(display|h)/.test(variant);
  return {
    margin: 0,
    fontFamily: `var(--font-family-${heading ? 'heading' : 'body'})`,
    fontWeight: heading ? 'var(--type-font-weight-heading-semibold)' : 'var(--type-font-weight-medium)',
    fontSize: `var(--type-${variant}-font-size)`,
    lineHeight: `var(--type-${variant}-line-height)`,
    letterSpacing: `var(--type-${variant}-letter-spacing)`,
  };
}

/** `typography/heading/h1` -> `h1`, `typography/body/l` -> `body-l`. */
function textVariant(group: string[]): TextVariant | null {
  const [root, kind, step] = group;
  if (root !== 'typography' || !step) return null;
  const variant = kind === 'heading' ? step.toLowerCase() : `${kind}-${step}`;
  return /^(display-[lms]|h[1-5]|body-[lm]|caption-[lm])$/.test(variant) ? variant : null;
}

/**
 * What a value looks like, drawn from the variable itself so it resolves in the
 * cell's own mode. Kept to the height of a row: bars for lengths, a corner for
 * radii, "Aa" for weights and families, the glyph for the icon style.
 */
function Preview({ variable, kind, mode }: { variable: TokenVariable; kind: Kind; mode: string }) {
  const path = variable.path;
  const v = `var(${variable.cssVar})`;
  if (kind === 'string' && path === 'icon-style') {
    const style = (ICON_STYLES as string[]).includes(mode) ? (mode as IconStyle) : 'linear';
    return (
      <span className="sb-doc__preview">
        <Icon name="star" size={16} iconStyle={style} />
      </span>
    );
  }
  if (/font-family/.test(path)) {
    return (
      <span className="sb-doc__preview sb-doc__aa" style={{ fontFamily: v }}>
        Aa
      </span>
    );
  }
  if (/font-weight/.test(path)) {
    const fontFamily = path.includes('/heading/') ? 'var(--font-family-heading)' : 'var(--font-family-body)';
    return (
      <span className="sb-doc__preview sb-doc__aa" style={{ fontFamily, fontWeight: v }}>
        Aa
      </span>
    );
  }
  if (kind !== 'number') return null;
  if (/(^|\/)rounding\//.test(path)) {
    return (
      <span className="sb-doc__preview">
        <span className="sb-doc__corner" style={{ borderTopLeftRadius: v }} />
      </span>
    );
  }
  if (/(^|\/)(spacing|size)\//.test(path)) {
    return (
      <span className="sb-doc__preview sb-doc__preview--bar">
        <span className="sb-doc__bar" style={{ width: v }} />
      </span>
    );
  }
  return null;
}

// --- cells -------------------------------------------------------------------

/** One mode of one variable, the way Figma's value column reads. */
function ValueCell({
  variable,
  value,
  kind,
  mode,
  scoped,
}: {
  variable: TokenVariable;
  value?: Value;
  kind: Kind;
  mode: string;
  /** Wraps a swatch or preview so it resolves in this column's mode, not the page's. */
  scoped: (node: ReactNode) => ReactNode;
}) {
  if (!value) return <span className="sb-doc__muted">—</span>;

  const swatch =
    kind === 'color'
      ? scoped(<span className="sb-doc__swatch" style={{ '--swatch': `var(${variable.cssVar})` } as CSSProperties} />)
      : null;
  const preview = kind === 'color' ? null : <Preview variable={variable} kind={kind} mode={mode} />;
  const after = preview && scoped(preview);

  // Alias (optionally at an opacity): a chip naming the variable it points at.
  if (value.alias) {
    const alias = value.alias;
    // В пяти колонках ★ Typography оставляем видимым шаг шкалы. Подсказка и переход сохраняют полный путь.
    const target =
      variable.cssVar.startsWith('--brand-') && alias.startsWith('prim-type:typography/')
        ? alias.slice('prim-type:typography/'.length)
        : aliasPath(alias);
    return (
      <>
        <button
          type="button"
          className="sb-doc__chip"
          title={`${alias} · перейти к переменной`}
          onClick={() => goToToken(alias)}
        >
          {swatch ?? <KindIcon kind={kind} size={14} />}
          <span className="sb-doc__chip-label">{target}</span>
          {value.opacity !== undefined && <span className="sb-doc__opacity">{value.opacity} %</span>}
        </button>
        {after}
      </>
    );
  }

  // Literal colour: swatch, hex, and the opacity when there is one.
  if (kind === 'color') {
    const { hex, opacity } = splitHex(String(value.value));
    // The last step of an alpha scale is stored opaque; it still reads as a step.
    const shown = value.opacity ?? opacity ?? (/\/alpha\//.test(variable.path) ? 100 : null);
    return (
      <span className="sb-doc__literal">
        {swatch}
        <span className="sb-doc__mono">{hex}</span>
        {shown !== null && shown !== undefined && <span className="sb-doc__opacity">{shown} %</span>}
      </span>
    );
  }

  return (
    <>
      <span className="sb-doc__mono">{literal(value.value, variable.path)}</span>
      {after}
    </>
  );
}

/** Figma's scope options per variable type, in the order of its Scope tab. */
const SCOPE_OPTIONS: Record<
  Kind,
  { title: string; items: { scope: string; label: string; children?: { scope: string; label: string }[] }[] }
> = {
  color: {
    title: 'Color scope',
    items: [
      {
        scope: 'ALL_FILLS',
        label: 'Fill',
        children: [
          { scope: 'FRAME_FILL', label: 'Frame' },
          { scope: 'SHAPE_FILL', label: 'Shape' },
          { scope: 'TEXT_FILL', label: 'Text' },
        ],
      },
      { scope: 'STROKE_COLOR', label: 'Stroke' },
      { scope: 'EFFECT_COLOR', label: 'Effects' },
    ],
  },
  number: {
    title: 'Number scope',
    items: [
      { scope: 'CORNER_RADIUS', label: 'Corner radius' },
      { scope: 'WIDTH_HEIGHT', label: 'Width and height' },
      { scope: 'GAP', label: 'Gap' },
      { scope: 'STROKE_FLOAT', label: 'Stroke' },
      { scope: 'OPACITY', label: 'Layer opacity' },
      { scope: 'EFFECT_FLOAT', label: 'Effects' },
      { scope: 'FONT_WEIGHT', label: 'Font weight' },
      { scope: 'FONT_SIZE', label: 'Font size' },
      { scope: 'LINE_HEIGHT', label: 'Line height' },
      { scope: 'LETTER_SPACING', label: 'Letter spacing' },
      { scope: 'PARAGRAPH_SPACING', label: 'Paragraph spacing' },
      { scope: 'PARAGRAPH_INDENT', label: 'Paragraph indent' },
    ],
  },
  string: {
    title: 'String scope',
    items: [
      { scope: 'FONT_FAMILY', label: 'Font family' },
      { scope: 'FONT_STYLE', label: 'Font weight or style' },
      { scope: 'TEXT_CONTENT', label: 'Text content' },
    ],
  },
};

/** A read-only Figma checkbox: checked, mixed (some children) or clear. */
function Check({ state, label, nested }: { state: boolean | 'mixed'; label: string; nested?: boolean }) {
  return (
    <div
      className={`sb-var__check${nested ? ' sb-var__check--nested' : ''}`}
      role="checkbox"
      aria-checked={state}
      aria-disabled="true"
    >
      <span className="sb-var__box" data-state={String(state)}>
        {state === true && <Icon name="check" size={12} iconStyle="linear" />}
        {state === 'mixed' && <span className="sb-var__dash" />}
      </span>
      <span>{label}</span>
    </div>
  );
}

function ScopeTab({ variable, kind }: { variable: TokenVariable; kind: Kind }) {
  const scopes = new Set(variable.scopes);
  const all = scopes.has('ALL_SCOPES');
  const has = (scope: string, parent?: string) => all || scopes.has(scope) || (parent ? scopes.has(parent) : false);
  const options = SCOPE_OPTIONS[kind];
  return (
    <div className="sb-var__section">
      <div className="sb-var__title">{options.title}</div>
      <Check state={all} label="Show in all supported properties" />
      {options.items.map((item) => {
        const children = item.children ?? [];
        const on = children.filter((c) => has(c.scope, item.scope)).length;
        const state =
          has(item.scope) || (children.length > 0 && on === children.length) ? true : on > 0 ? 'mixed' : false;
        return (
          <Fragment key={item.scope}>
            <Check state={state} label={item.label} />
            {children.map((c) => (
              <Check key={c.scope} state={has(c.scope, item.scope)} label={c.label} nested />
            ))}
          </Fragment>
        );
      })}
    </div>
  );
}

const PLATFORMS = [
  { key: 'web', label: 'Web', code: (v: TokenVariable) => v.codeSyntax },
  { key: 'android', label: 'Android', code: (v: TokenVariable) => v.codeSyntaxAndroid },
  { key: 'ios', label: 'iOS', code: (v: TokenVariable) => v.codeSyntaxIOS },
] as const;

function DetailsTab({
  variable,
  kind,
  modes,
  multi,
  scopedIn,
}: {
  variable: TokenVariable;
  kind: Kind;
  modes: TokenCollection['modes'];
  multi: boolean;
  scopedIn: (mode: string) => (node: ReactNode) => ReactNode;
}) {
  const copy = useCopy();
  const actual = `var(${variable.cssVar})`;
  return (
    <>
      <div className="sb-var__section">
        <div className="sb-var__row">
          <span className="sb-var__label">Name</span>
          <span className="sb-var__field sb-var__field--name">{variable.path}</span>
        </div>
        <div className="sb-var__row">
          <span className="sb-var__label">Description</span>
          <span className="sb-var__field sb-var__field--text">{variable.description || '—'}</span>
        </div>
      </div>
      <div className="sb-var__section">
        <div className="sb-var__title">Values</div>
        {modes.map((m) => (
          <div key={m.slug} className="sb-var__row">
            <span className="sb-var__label">{multi ? m.name : 'Value'}</span>
            <span className="sb-var__field sb-var__field--value">
              <ValueCell
                variable={variable}
                value={variable.values[m.slug]}
                kind={kind}
                mode={m.slug}
                scoped={scopedIn(m.slug)}
              />
            </span>
          </div>
        ))}
      </div>
      <div className="sb-var__section">
        <div className="sb-var__title">Code syntax</div>
        {PLATFORMS.map((p) => {
          const code = p.code(variable);
          return (
            <div key={p.key} className="sb-var__row">
              <span className="sb-var__label">{p.label}</span>
              <button
                type="button"
                className="sb-var__field sb-var__code"
                onClick={() => copy(code)}
                title={`Скопировать ${code}`}
              >
                <FigmaIcon name={p.key} size={16} />
                <span className="sb-var__code-label">{code}</span>
              </button>
            </div>
          );
        })}
        {actual !== variable.codeSyntax && (
          <p className="sb-var__note">
            В CSS переменная называется <span className="sb-doc__mono">{actual}</span>: имя из Figma занято другой
            переменной.
          </p>
        )}
      </div>
      <div className="sb-var__section">
        <Check state={false} label="Hide from publishing" />
      </div>
    </>
  );
}

/**
 * The row's button and the panel it opens: Figma's variable edit panel with
 * its Details and Scope tabs, read-only. One panel at a time; Escape, the
 * close button or a click outside closes it.
 */
function Details(props: {
  variable: TokenVariable;
  kind: Kind;
  modes: TokenCollection['modes'];
  multi: boolean;
  scopedIn: (mode: string) => (node: ReactNode) => ReactNode;
}) {
  const anchor = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  const [tab, setTab] = useState<'details' | 'scope'>('details');

  useLayoutEffect(() => {
    if (!at || !panel.current || !anchor.current) return;
    // Keep the panel on screen: below the button, or above when it does not fit.
    const rect = anchor.current.getBoundingClientRect();
    const box = panel.current.getBoundingClientRect();
    const left = Math.max(8, Math.min(rect.right - box.width, window.innerWidth - box.width - 8));
    const below = rect.bottom + 6;
    const top = below + box.height > window.innerHeight - 8 ? Math.max(8, rect.top - box.height - 6) : below;
    if (left !== at.left || top !== at.top) setAt({ left, top });
  }, [at, tab]);

  useEffect(() => {
    if (!at) return;
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== 'Escape') return;
      if (event.type === 'pointerdown') {
        const target = event.target as Node;
        if (panel.current?.contains(target) || anchor.current?.contains(target)) return;
      }
      setAt(null);
      if (event instanceof KeyboardEvent) anchor.current?.focus();
    };
    const away = () => setAt(null);
    document.addEventListener('pointerdown', close);
    document.addEventListener('keydown', close);
    window.addEventListener('scroll', away, true);
    window.addEventListener('resize', away);
    return () => {
      document.removeEventListener('pointerdown', close);
      document.removeEventListener('keydown', close);
      window.removeEventListener('scroll', away, true);
      window.removeEventListener('resize', away);
    };
  }, [at]);

  const open = () => {
    if (at) return setAt(null);
    const rect = anchor.current?.getBoundingClientRect();
    if (rect) setAt({ left: rect.right - 280, top: rect.bottom + 6 });
  };

  return (
    <>
      <button
        ref={anchor}
        type="button"
        className="sb-doc__details"
        aria-expanded={!!at}
        aria-haspopup="dialog"
        onClick={open}
        title={`${props.variable.path} — описание, значения, code syntax и scope`}
      >
        <Icon name="tuning-2" size={16} iconStyle="linear" />
        <span className="sb-visually-hidden">Подробнее о {props.variable.path}</span>
      </button>
      {at &&
        createPortal(
          <div
            ref={panel}
            className="sb-var"
            role="dialog"
            aria-label={props.variable.path}
            style={{ left: at.left, top: at.top }}
          >
            <div className="sb-var__head">
              <div className="sb-var__tabs" role="tablist">
                {(['details', 'scope'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={tab === t}
                    className="sb-var__tab"
                    onClick={() => setTab(t)}
                  >
                    {t === 'details' ? 'Details' : 'Scope'}
                  </button>
                ))}
              </div>
              <button type="button" className="sb-var__close" onClick={() => setAt(null)} title="Закрыть">
                <Icon name="close" size={16} iconStyle="linear" />
              </button>
            </div>
            {tab === 'details' ? <DetailsTab {...props} /> : <ScopeTab variable={props.variable} kind={props.kind} />}
          </div>,
          document.body,
        )}
    </>
  );
}

/** Path segments: every part dimmed, the last one bright — as in the Figma headings. */
function GroupHeading({
  path,
  count,
  collapsed,
  onToggle,
}: {
  path: string[];
  count: number;
  collapsed: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="sb-doc__heading"
      id={groupId(path)}
      aria-expanded={!collapsed}
      onClick={onToggle}
      title={collapsed ? 'Развернуть группу' : 'Свернуть группу'}
    >
      {/* Pinned to the left edge, so the heading stays in view in a table scrolled sideways. */}
      <span className="sb-doc__heading-inner">
        <span className="sb-doc__chevron" data-collapsed={collapsed}>
          <Icon name="alt-arrow-down" size={14} iconStyle="linear" />
        </span>
        {path.map((part, i) => (
          <Fragment key={i}>
            {i > 0 && <span className="sb-doc__sep">/</span>}
            <span className={i === path.length - 1 ? 'sb-doc__strong' : undefined}>{part}</span>
          </Fragment>
        ))}
        <span className="sb-doc__heading-count">{count}</span>
      </span>
    </button>
  );
}

/**
 * A text style at table size — "Aa" and its size / line height — with the real
 * thing in a popover on hover or focus, so a 72px display style does not blow
 * up the row it sits in.
 */
function Specimen({
  group,
  variant,
  mode,
  scoped,
}: {
  group: DocGroup;
  variant: TextVariant;
  mode: string;
  scoped: (node: ReactNode) => ReactNode;
}) {
  const anchor = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState<{ left: number; top: number } | null>(null);
  const metric = (leaf: string) => {
    const v = group.variables.find((x) => x.path.endsWith(`/${leaf}`));
    return v ? resolveLiteral(v, mode) : undefined;
  };
  const show = () => {
    const rect = anchor.current?.getBoundingClientRect();
    if (rect) setAt({ left: rect.left, top: rect.bottom + 6 });
  };

  return (
    <>
      <button
        ref={anchor}
        type="button"
        className="sb-doc__specimen"
        onMouseEnter={show}
        onMouseLeave={() => setAt(null)}
        onFocus={show}
        onBlur={() => setAt(null)}
      >
        {/* The name is the visible text plus a hidden tail, so it always
            contains what is on screen (WCAG 2.5.3, label in name). */}
        <span className="sb-doc__aa">Aa</span>
        <span className="sb-doc__mono sb-doc__muted">
          {metric('font-size')} / {metric('line-height')}
        </span>
        <span className="sb-visually-hidden"> — образец {variant}</span>
      </button>
      {at &&
        createPortal(
          <div className="sb-popover" style={{ left: at.left, top: at.top }} role="tooltip">
            {scoped(
              <div style={{ ...typeStyle(variant), color: 'var(--sb-text)' }}>
                {/^(display|h)/.test(variant) ? 'Съешь ещё булок' : 'Съешь же ещё этих мягких французских булок'}
              </div>,
            )}
          </div>,
          document.body,
        )}
    </>
  );
}

// --- table -------------------------------------------------------------------

export interface DocGroup {
  path: string[];
  variables: TokenVariable[];
}

/**
 * The group paths of each collection's table, kept by hand in
 * tokens/figma/docs.json next to the value dumps. tests/tokens.test.ts fails
 * when a variable lands in no group.
 */
const DOC_GROUPS = docGroups as Record<string, string[]>;

/**
 * Groups variables by docs.json: each one goes to the deepest
 * group whose heading is a prefix of its path, groups keep docs.json's order,
 * rows keep the variables' order.
 */
export function groupVariables(collectionId: string, variables: TokenVariable[]): DocGroup[] {
  const defs = DOC_GROUPS[collectionId] ?? [];
  const groups = defs.map((path) => ({ path: path.split('/'), variables: [] as TokenVariable[] }));
  for (const v of variables) {
    let best = -1;
    defs.forEach((path, i) => {
      if ((v.path === path || v.path.startsWith(`${path}/`)) && (best < 0 || path.length > defs[best].length)) best = i;
    });
    if (best >= 0) groups[best].variables.push(v);
  }
  return groups.filter((g) => g.variables.length);
}

/** A row's name relative to its group heading, e.g. `static/content/default` under `color`. */
const nameIn = (group: DocGroup, v: TokenVariable) => {
  const head = group.path.join('/');
  return v.path === head ? v.path.split('/').pop()! : v.path.slice(head.length + 1);
};

/**
 * Lets a table scroll sideways only when it is wider than its canvas, so the
 * header keeps sticking to the page whenever it fits. Marks the scroller with
 * `data-overflow`, plus `data-scrolled` / `data-end` for the pinned name
 * column's shadow and the fade at the far edge.
 */
function useSideScroll(layout: string) {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!node) return;
    const table = node.firstElementChild as HTMLElement | null;
    const edges = () => {
      const wide = node.hasAttribute('data-overflow');
      node.toggleAttribute('data-scrolled', wide && node.scrollLeft > 0);
      node.toggleAttribute('data-end', !wide || node.scrollLeft + node.clientWidth >= node.scrollWidth - 1);
    };
    const measure = () => {
      // Measured in the normal layout: the scrolling one is wider by design and
      // would never let go. An overflowing grid still reports its full width.
      node.removeAttribute('data-overflow');
      node.toggleAttribute('data-overflow', (table?.scrollWidth ?? 0) > node.clientWidth + 1);
      edges();
    };
    measure();
    // The header cells change width whenever a column does, even when the
    // table as a whole keeps its width.
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    for (const head of table?.querySelectorAll('.sb-doc__head') ?? []) observer.observe(head);
    node.addEventListener('scroll', edges, { passive: true });
    return () => {
      observer.disconnect();
      node.removeEventListener('scroll', edges);
    };
  }, [node, layout]);
  return setNode;
}

/** How many of the widest entries the Sizer lays out per column. */
const SIZER_PICKS = 6;

/**
 * Width of a line of text in the docs font. The font is proportional —
 * "emerald" outruns "neutral" — so counting characters picks the wrong ones.
 */
const textWidth = (() => {
  let context: CanvasRenderingContext2D | null = null;
  const cache = new Map<string, number>();
  return (text: string) => {
    let width = cache.get(text);
    if (width === undefined) {
      context ??= document.createElement('canvas').getContext('2d');
      if (context) context.font = `12px ${getComputedStyle(document.body).fontFamily}`;
      width = context ? context.measureText(text).width : text.length;
      cache.set(text, width);
    }
    return width;
  };
})();

/** The `count` items whose `text` runs widest. */
const longest = <T,>(items: T[], text: (item: T) => string, count = SIZER_PICKS) =>
  [...items].sort((a, b) => textWidth(text(b)) - textWidth(text(a))).slice(0, count);

/**
 * How a value is drawn — alias chip or literal, of which kind, with an
 * opacity or not (its own, an 8-digit hex, a step of an alpha scale) — since
 * that sets its width as much as its length does.
 */
const shapeOf = ({ v, value }: { v: TokenVariable; value?: Value }) =>
  [
    value?.alias ? 'alias' : 'literal',
    kindOf(v),
    value?.opacity !== undefined || /^#?[0-9a-f]{8}$/i.test(String(value?.value ?? '')) || /\/alpha\//.test(v.path),
  ].join(':');

/** Values grouped by shapeOf. */
function byShape<T extends { v: TokenVariable; value?: Value }>(items: T[]): T[][] {
  const groups = new Map<string, T[]>();
  for (const item of items) {
    const key = shapeOf(item);
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }
  return [...groups.values()];
}

/** The section a collection belongs to — Primitives, Brand or System — by its id's prefix. */
const sectionOf = (collectionId: string) => collectionId.split('-')[0];

/**
 * An invisible first row holding the longest names and values of every
 * collection in the section (Primitives, Brand or
 * System) — so the `max-content` columns come out the same on every page of
 * the section and keep their width while the reader filters.
 * Every mode column gets the longest values of any mode, so they are equal.
 * Besides the longest overall, each collection gives its longest value of
 * every shape: a short value with a preview or an opacity can be wider than
 * a long plain one.
 */
function Sizer({ collectionId, modes }: { collectionId: string; modes: TokenCollection['modes'] }) {
  const section = sectionOf(collectionId);
  const { names, values } = useMemo(() => {
    const ids = Object.keys(collections).filter((id) => sectionOf(id) === section);
    const groupsOf = ids.map((id) => groupVariables(id, collections[id].variables));
    const named = groupsOf.flat().flatMap((g) => g.variables.map((v) => ({ v, name: nameIn(g, v) })));
    const shownIn = (id: string) =>
      collections[id].variables.flatMap((v) =>
        collections[id].modes.map((m) => {
          const value = v.values[m.slug];
          const text = `${value?.alias ? aliasPath(value.alias) : (value?.value ?? '')} ${value?.opacity ?? ''}`;
          return { v, mode: m.slug, value, text };
        }),
      );
    const shown = ids.map(shownIn);
    return {
      names: longest(named, (n) => n.name),
      // Width depends on what a value is drawn as as much as on its length,
      // so each collection gives its longest of every shape (see shapeOf).
      values: [
        ...new Set([
          ...longest(shown.flat(), (x) => x.text),
          ...shown.flatMap((x) => byShape(x).flatMap((same) => longest(same, (y) => y.text, 2))),
        ]),
      ],
    };
  }, [section]);

  return (
    <>
      <div className="sb-doc__sizer" aria-hidden="true">
        {names.map(({ v, name }) => (
          <div key={v.cssVar} className="sb-doc__cell sb-doc__name">
            {/* Room for the kind icon, which a table shows when it mixes kinds. */}
            <KindIcon kind={kindOf(v)} />
            <span className="sb-doc__name-label">{name}</span>
          </div>
        ))}
      </div>
      {modes.map((m) => (
        <div key={m.slug} className="sb-doc__sizer" aria-hidden="true">
          {values.map((x) => (
            <div key={`${x.v.cssVar}-${x.mode}`} className="sb-doc__cell">
              <ValueCell variable={x.v} value={x.value} kind={kindOf(x.v)} mode={x.mode} scoped={(node) => node} />
            </div>
          ))}
        </div>
      ))}
      {/* The details button's column. */}
      <div className="sb-doc__sizer" aria-hidden="true">
        <div className="sb-doc__cell sb-doc__cell--details">
          <span className="sb-doc__details" />
        </div>
      </div>
    </>
  );
}

/** Roughly the narrowest canvas a table fits without scrolling — only decides where the outline goes. */
const tableWidth = (modes: number) => 120 + modes * 220 + 40;

/**
 * Least width of a column, in px. On a phone no table of several modes fits
 * whatever is cut, so there columns stay readable and the table scrolls.
 */
const columnFloor = (room: number) => (room < 640 ? 140 : 72);

/**
 * Widths that fit `room`: every column keeps its natural width if it can,
 * and when they do not all fit only the widest give way, down to one shared
 * cap — so no column is starved while another sprawls.
 */
function fitColumns(natural: number[], room: number): number[] {
  let rest = room;
  let left = natural.length;
  let cap = Infinity;
  for (const width of [...natural].sort((a, b) => a - b)) {
    const share = rest / left;
    if (width > share) {
      cap = share;
      break;
    }
    rest -= width;
    left -= 1;
  }
  return natural.map((width) => Math.max(Math.min(width, columnFloor(room)), Math.floor(Math.min(width, cap))));
}

/**
 * Measures each column's natural width off the Sizer row and lays the
 * columns out to fit the table's canvas (see fitColumns). When everything
 * fits, the room left over is shared evenly. Re-runs when the canvas resizes
 * or the set of mode columns changes.
 */
function useFittedColumns(layout: string) {
  const [node, setNode] = useState<HTMLDivElement | null>(null);
  const [template, setTemplate] = useState<string | null>(null);
  useLayoutEffect(() => {
    const canvas = node?.parentElement;
    if (!node || !canvas) return;
    const update = () => {
      const sizers = [...node.querySelectorAll<HTMLElement>(':scope > .sb-doc__sizer')];
      const natural = sizers.map((sizer) =>
        Math.ceil(Math.max(0, ...[...sizer.children].map((cell) => cell.getBoundingClientRect().width))),
      );
      // 1px between columns and 1px each side of the table.
      const room = canvas.clientWidth - (sizers.length + 1);
      const widths = fitColumns(natural, room);
      // Room left over is shared by every column but the details button's.
      const spare = Math.max(0, room - widths.reduce((sum, width) => sum + width, 0));
      const each = Math.floor(spare / (widths.length - 1));
      setTemplate(widths.map((width, i) => `${i === widths.length - 1 ? width : width + each}px`).join(' '));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(canvas);
    void document.fonts?.ready.then(update);
    return () => observer.disconnect();
  }, [node, layout]);
  return [setNode, template] as const;
}

export function DocTable({
  collectionId,
  groups,
  globals,
  modes,
  collapsed,
  onToggle,
  focused,
}: {
  collectionId: string;
  groups: DocGroup[];
  globals: ModeGlobals;
  /** The mode columns to show, in the collection's order. */
  modes: TokenCollection['modes'];
  collapsed: Set<string>;
  onToggle: (key: string) => void;
  /** cssVar of the row to flash after landing on it. */
  focused: string | null;
}) {
  const collection = collections[collectionId];
  const multi = collection.modes.length > 1;
  const scopeProp = SCOPE_PROP[collectionId];

  // The table fits its canvas: each column wants its section's natural width
  // (see Sizer) and only the widest give way when they do not all fit (see
  // fitColumns); what still does not fit is cut at the column's edge.
  const layoutKey = modes.map((m) => m.slug).join();
  const [table, fitted] = useFittedColumns(layoutKey);
  const columns = fitted ?? `repeat(${modes.length + 1}, minmax(0, 1fr)) 40px`;
  const scroller = useSideScroll(layoutKey);

  const scopedIn = (mode: string) => (node: ReactNode) =>
    multi && scopeProp ? (
      <Scope globals={globals} {...{ [scopeProp]: mode }} style={{ display: 'contents' }}>
        {node}
      </Scope>
    ) : (
      node
    );

  return (
    <div className="sb-doc__scroller" ref={scroller}>
      {/* No role="table": this is a flat CSS grid of cells with no rows, and a
          table role without rows (and with buttons as direct children) is
          invalid ARIA — worse for a screen reader than plain content. */}
      <div className="sb-doc" ref={table} style={{ gridTemplateColumns: columns }}>
        <Sizer collectionId={collectionId} modes={modes} />
        <div className="sb-doc__head sb-doc__head--name">Name</div>
        {modes.map((m) => (
          <div key={m.slug} className="sb-doc__head">
            {multi ? m.name : 'Value'}
          </div>
        ))}
        <div className="sb-doc__head">
          <span className="sb-visually-hidden">Подробнее</span>
        </div>

        {groups.map((group) => {
          const key = group.path.join('/');
          const isCollapsed = collapsed.has(key);
          const variant = textVariant(group.path);
          return (
            <Fragment key={key}>
              <GroupHeading
                path={group.path}
                count={group.variables.length}
                collapsed={isCollapsed}
                onToggle={() => onToggle(key)}
              />
              {!isCollapsed && (
                <>
                  {variant && (
                    <>
                      <div className="sb-doc__cell sb-doc__name sb-doc__muted">
                        <Icon name="eye" size={16} iconStyle="linear" />
                        <span>образец</span>
                      </div>
                      {modes.map((m) => (
                        <div key={m.slug} className="sb-doc__cell">
                          <Specimen group={group} variant={variant} mode={m.slug} scoped={scopedIn(m.slug)} />
                        </div>
                      ))}
                      <div className="sb-doc__cell sb-doc__cell--details" />
                    </>
                  )}
                  {group.variables.map((v) => {
                    const kind = kindOf(v);
                    const flash = focused === v.cssVar ? ' sb-doc__cell--focused' : '';
                    return (
                      <Fragment key={v.cssVar}>
                        <div
                          id={rowId(v.cssVar)}
                          className={`sb-doc__cell sb-doc__name${flash}`}
                          title={`${v.path} · ${KIND_LABEL[kind]}`}
                        >
                          <KindIcon kind={kind} />
                          <span className="sb-doc__name-label">{nameIn(group, v)}</span>
                        </div>
                        {modes.map((m) => (
                          <div key={m.slug} className={`sb-doc__cell${flash}`}>
                            <ValueCell
                              variable={v}
                              value={v.values[m.slug]}
                              kind={kind}
                              mode={m.slug}
                              scoped={scopedIn(m.slug)}
                            />
                          </div>
                        ))}
                        <div className={`sb-doc__cell sb-doc__cell--details${flash}`}>
                          <Details
                            variable={v}
                            kind={kind}
                            modes={collection.modes}
                            multi={multi}
                            scopedIn={scopedIn}
                          />
                        </div>
                      </Fragment>
                    );
                  })}
                </>
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}

// --- outline -----------------------------------------------------------------

/**
 * The groups beside the table, in the table's order and spelled like its
 * headings — one line each, the path dimmed and its last segment bright —
 * under a label for each section. The group in view is highlighted.
 */
function Outline({
  groups,
  depth,
  onJump,
}: {
  groups: DocGroup[];
  /** Path depth that names the sections, from the section filter. */
  depth: number | null;
  onJump: (group: DocGroup) => void;
}) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const headings = groups.map((g) => document.getElementById(groupId(g.path))).filter(Boolean) as HTMLElement[];
    if (!headings.length) return;
    const update = () => {
      const top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sb-sticky-top')) || 0;
      let current = headings[0].id;
      for (const h of headings) {
        if (h.getBoundingClientRect().top - top - 48 <= 0) current = h.id;
        else break;
      }
      setActive(current);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [groups]);

  // Keep the highlighted item in view inside a long outline.
  useEffect(() => {
    if (!active) return;
    document.querySelector(`[data-outline="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const items: ReactNode[] = [];
  let section: string | null = null;
  for (const group of groups) {
    const cut = depth !== null && group.path.length > depth + 1 ? depth + 1 : 0;
    const name = group.path.slice(0, cut).join(' / ');
    if (cut && name !== section) {
      items.push(
        <button key={`${name}#section`} type="button" className="sb-outline__section" onClick={() => onJump(group)}>
          {name}
        </button>,
      );
    }
    section = cut ? name : null;
    const rest = group.path.slice(cut);
    const id = groupId(group.path);
    items.push(
      <button
        key={id}
        type="button"
        data-outline={id}
        className="sb-outline__item"
        aria-current={active === id ? 'true' : undefined}
        title={group.path.join(' / ')}
        onClick={() => onJump(group)}
      >
        <span className="sb-outline__path">
          {rest.slice(0, -1).map((part, i) => (
            <span key={i} className="sb-outline__muted">
              {part} /{' '}
            </span>
          ))}
          {rest[rest.length - 1]}
        </span>
        <span className="sb-outline__count">{group.variables.length}</span>
      </button>,
    );
  }

  return (
    <nav className="sb-outline" aria-label="Группы на странице">
      <div className="sb-label sb-outline__title">На странице</div>
      <div className="sb-outline__list">{items}</div>
    </nav>
  );
}

/** Previous and next collection, in the sidebar's order. */
function Pager({ collectionId }: { collectionId: string }) {
  const index = COLLECTION_ORDER.indexOf(collectionId);
  const links = [
    { id: COLLECTION_ORDER[index - 1], label: 'Предыдущая', icon: 'alt-arrow-left' },
    { id: COLLECTION_ORDER[index + 1], label: 'Следующая', icon: 'alt-arrow-right' },
  ];
  return (
    <nav className="sb-pager" aria-label="Соседние коллекции">
      {links.map((link, i) =>
        link.id ? (
          <button
            key={link.label}
            type="button"
            className={`sb-pager__link${i ? ' sb-pager__link--next' : ''}`}
            onClick={() => goToCollection(link.id)}
          >
            <span className="sb-caption">{link.label}</span>
            <span className="sb-pager__name">
              {i === 0 && <Icon name={link.icon} size={14} iconStyle="linear" />}
              {collections[link.id].figmaName}
              {i === 1 && <Icon name={link.icon} size={14} iconStyle="linear" />}
            </span>
          </button>
        ) : (
          <span key={link.label} />
        ),
      )}
    </nav>
  );
}

// --- page --------------------------------------------------------------------

/** The path depth at which a collection first branches, for the section filter. */
function sectionDepth(variables: TokenVariable[]): number | null {
  for (let depth = 0; depth < 4; depth++) {
    if (!variables.every((v) => v.path.split('/').length > depth + 1)) return null;
    if (new Set(variables.map((v) => v.path.split('/')[depth])).size > 1) return depth;
  }
  return null;
}

const OUTLINE_WIDTH = 220;

const scrollTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

export interface TokenFilters {
  query: string;
  section: string;
  kind: string;
}

/**
 * A whole collection as one page: what the Figma page says about it, filters,
 * an outline of its groups, and the table.
 */
export function TokenPage({
  collectionId,
  title,
  lead,
  globals,
  filters,
  onFilters,
}: {
  collectionId: string;
  title: string;
  lead: ReactNode;
  globals: ModeGlobals;
  filters: TokenFilters;
  onFilters: (next: Partial<TokenFilters>) => void;
}) {
  const collection = collections[collectionId];
  const { query, section, kind } = filters;

  const depth = useMemo(() => sectionDepth(collection.variables), [collection]);
  const sections = useMemo(() => {
    if (depth === null) return [];
    const counts = new Map<string, number>();
    for (const v of collection.variables) {
      const part = v.path.split('/')[depth];
      counts.set(part, (counts.get(part) ?? 0) + 1);
    }
    return [...counts];
  }, [collection, depth]);
  const kinds = useMemo(() => {
    const counts = new Map<Kind, number>();
    for (const v of collection.variables) counts.set(kindOf(v), (counts.get(kindOf(v)) ?? 0) + 1);
    return [...counts];
  }, [collection]);

  const [hiddenModes, setHiddenModes] = useState<Set<string>>(new Set());
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [focused, setFocused] = useState<string | null>(null);

  const modes = collection.modes.filter((m) => !hiddenModes.has(m.slug));

  const groups = useMemo(() => {
    const q = query.trim();
    const variables = collection.variables.filter(
      (v) =>
        (!q || matches(q, `${v.path} ${v.cssVar} ${v.description}`)) &&
        (!section || depth === null || v.path.split('/')[depth] === section) &&
        (!kind || kindOf(v) === kind),
    );
    return groupVariables(collectionId, variables);
  }, [collection, collectionId, query, section, kind, depth]);
  const total = groups.reduce((n, g) => n + g.variables.length, 0);
  const filtered = Boolean(query || section || kind || hiddenModes.size);

  const reveal = (group: DocGroup) => {
    const key = group.path.join('/');
    setCollapsed((prev) => {
      if (!prev.has(key)) return prev;
      const next = new Set(prev);
      next.delete(key);
      return next;
    });
    requestAnimationFrame(() => scrollTo(groupId(group.path)));
  };

  // Landing on a variable: clear whatever hides it, open its group, flash it.
  const land = (path: string) => {
    const variable = collection.variables.find((v) => v.path === path);
    if (!variable) return;
    if (query || section || kind) onFilters({ query: '', section: '', kind: '' });
    setHiddenModes(new Set());
    setCollapsed(new Set());
    setFocused(variable.cssVar);
    // Instant, and twice: the story re-renders with the cleared filters, and
    // Storybook resets the scroll of a freshly selected story after mounting it.
    const jump = () =>
      document.getElementById(rowId(variable.cssVar))?.scrollIntoView({ behavior: 'instant', block: 'center' });
    setTimeout(jump, 50);
    setTimeout(jump, 350);
  };

  useEffect(() => {
    openPages.set(collectionId, land);
    // An alias on another page left a variable to land on. It comes from
    // outside React (the click before navigation), so it is applied in a
    // callback, as an external store's update would be, not in the effect body.
    if (pending?.startsWith(`${collectionId}:`)) {
      const path = aliasPath(pending);
      pending = null;
      queueMicrotask(() => land(path));
    }
    return () => {
      openPages.delete(collectionId);
    };
  });

  useEffect(() => {
    if (!focused) return;
    const timer = setTimeout(() => setFocused(null), 2400);
    return () => clearTimeout(timer);
  }, [focused]);

  const toggle = (key: string) =>
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  const allCollapsed = groups.length > 0 && groups.every((g) => collapsed.has(g.path.join('/')));

  // The outline goes beside the table only when both fit; otherwise the
  // toolbar carries a "go to group" select instead.
  const layout = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  useEffect(() => {
    const node = layout.current;
    if (!node) return;
    const observer = new ResizeObserver(() => setWidth(node.clientWidth));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  // Widths at which nothing in the table needs cutting, not its minimums.
  const tableComfort = tableWidth(modes.length);
  const navigable = groups.length > 3;
  const outline = navigable && width >= tableComfort + OUTLINE_WIDTH + 24;

  return (
    <Page
      title={title}
      lead={lead}
      toolbar={
        <>
          <Search value={query} onChange={(value) => onFilters({ query: value })} placeholder="Имя или var(--…)" />
          {sections.length > 1 && (
            <Select
              label="Раздел"
              value={section}
              onChange={(value) => onFilters({ section: value })}
              options={[
                { value: '', label: 'все' },
                ...sections.map(([name, count]) => ({ value: name, label: `${name} · ${count}` })),
              ]}
            />
          )}
          {kinds.length > 1 && (
            <Segmented
              label="Тип"
              value={kind}
              onChange={(value) => onFilters({ kind: value })}
              options={[
                { value: '', label: 'все' },
                ...kinds.map(([k]) => ({ value: k, label: KIND_LABEL[k], icon: <KindIcon kind={k} size={14} /> })),
              ]}
            />
          )}
          {collection.modes.length > 1 && (
            <MultiSelect
              label="Колонки"
              options={collection.modes.map((m) => ({ value: m.slug, label: m.name }))}
              hidden={hiddenModes}
              onChange={setHiddenModes}
            />
          )}
          {navigable && !outline && (
            <Select
              label="Перейти"
              value=""
              onChange={(value) => {
                const group = groups.find((g) => groupId(g.path) === value);
                if (group) reveal(group);
              }}
              options={[
                { value: '', label: 'к группе…' },
                ...groups.map((g) => ({ value: groupId(g.path), label: g.path.join(' / ') })),
              ]}
            />
          )}
          <Counts>
            <span className="sb-caption">
              {counted(total, ['переменная', 'переменные', 'переменных'])}
              {collection.attribute && ` · [${collection.attribute}]`}
            </span>
            {groups.length > 1 && (
              <ToolbarButton
                icon={allCollapsed ? 'alt-arrow-down' : 'alt-arrow-up'}
                onClick={() => setCollapsed(allCollapsed ? new Set() : new Set(groups.map((g) => g.path.join('/'))))}
                title={allCollapsed ? 'Развернуть все группы' : 'Свернуть все группы'}
              />
            )}
            {/* With nothing found, the empty state carries the one reset. */}
            {filtered && total > 0 && (
              <ResetFilters
                onReset={() => {
                  onFilters({ query: '', section: '', kind: '' });
                  setHiddenModes(new Set());
                }}
              />
            )}
            <ShareLink />
          </Counts>
        </>
      }
    >
      {total === 0 ? (
        <Empty query={query} onClear={() => onFilters({ query: '', section: '', kind: '' })} />
      ) : (
        <div
          ref={layout}
          className="sb-doc-layout"
          style={{ gridTemplateColumns: outline ? `minmax(0, 1fr) ${OUTLINE_WIDTH}px` : 'minmax(0, 1fr)' }}
        >
          <DocTable
            collectionId={collectionId}
            groups={groups}
            globals={globals}
            modes={modes}
            collapsed={collapsed}
            onToggle={toggle}
            focused={focused}
          />
          {outline && <Outline groups={groups} depth={depth} onJump={reveal} />}
        </div>
      )}
      <Pager collectionId={collectionId} />
    </Page>
  );
}
