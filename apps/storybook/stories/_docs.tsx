import type { ReactNode } from 'react';
import { attributes, defaults } from '@box-ui/tokens';
import { COLLECTION_ORDER, collections } from './_doctable';
import { catalog, families } from '@box-ui/icons';
import { ChromeIcon, plural, useCopy } from './_ui';

/*
 * Blocks for the Overview page and the token pages. Lists here are read from
 * the token model, so the overview cannot drift from what the packages ship.
 */

const switchable = COLLECTION_ORDER.filter((id) => collections[id].modes.length > 1);

/** A card of prose: icon, title, text. With `href` the whole card is a link to that file. */
export function InfoCard({
  icon,
  title,
  href,
  children,
}: {
  icon: string;
  title: string;
  href?: string;
  children: ReactNode;
}) {
  const body = (
    <>
      <span className="sb-card__top">
        <span className="sb-card__icon">
          <ChromeIcon name={icon} size={18} />
        </span>
        {href && (
          <span className="sb-card__arrow" aria-hidden="true">
            <ChromeIcon name="square-top-down" size={16} />
          </span>
        )}
      </span>
      <span className="sb-card__title">{title}</span>
      <span className="sb-caption">{children}</span>
    </>
  );
  return href ? (
    <a className="sb-card sb-card--link" href={href} target="_blank" rel="noreferrer">
      {body}
    </a>
  ) : (
    <div className="sb-card">{body}</div>
  );
}

/** One numbered step of setup: title, a line of text, then its code. */
export function Step({ n, title, text, children }: { n: number; title: string; text: ReactNode; children: ReactNode }) {
  return (
    <div className="sb-card sb-step">
      <span className="sb-step__head">
        <span className="sb-step__n">{n}</span>
        <span className="sb-card__title">{title}</span>
      </span>
      <span className="sb-caption">{text}</span>
      <div className="sb-step__code">{children}</div>
    </div>
  );
}

/** Headline numbers of the packages, counted from the token model and the icon catalog. */
export function Stats({ componentCount }: { componentCount: number }) {
  const all = COLLECTION_ORDER.map((id) => collections[id]);
  const variables = all.reduce((sum, c) => sum + c.variables.length, 0);
  const familyIcons = Object.values(families.families).reduce((sum, f) => sum + f.items.length, 0);
  const items = [
    { value: all.length, label: plural(all.length, ['коллекция', 'коллекции', 'коллекций']) },
    { value: variables, label: plural(variables, ['переменная', 'переменные', 'переменных']) },
    { value: switchable.length, label: plural(switchable.length, ['атрибут мод', 'атрибута мод', 'атрибутов мод']) },
    {
      value: catalog.icons.length + familyIcons,
      label: plural(catalog.icons.length + familyIcons, ['иконка', 'иконки', 'иконок']),
    },
    { value: componentCount, label: plural(componentCount, ['компонент', 'компонента', 'компонентов']) },
  ];
  return (
    <div className="sb-stats">
      {items.map((item) => (
        <div key={item.label} className="sb-stat">
          <span className="sb-stat__value">{item.value.toLocaleString('ru-RU')}</span>
          <span className="sb-caption">{item.label}</span>
        </div>
      ))}
    </div>
  );
}

/** Every switchable collection with its attribute, modes and default — from the model. */
export function ModeTable() {
  return (
    <div className="sb-modes">
      <div className="sb-modes__row sb-modes__row--head">
        <span>Атрибут</span>
        <span>Коллекция Figma</span>
        <span>Значения</span>
      </div>
      {switchable.map((id) => {
        const c = collections[id];
        return (
          <div key={id} className="sb-modes__row">
            <code className="sb-code">{attributes[id]}</code>
            <span>{c.figmaName.replace(/^\S+\s+/, '')}</span>
            <span className="sb-modes__values">
              {c.modes.map((m) => (
                <code
                  key={m.slug}
                  className={m.slug === defaults[id] ? 'sb-modes__value is-default' : 'sb-modes__value'}
                >
                  {m.slug}
                </code>
              ))}
            </span>
          </div>
        );
      })}
    </div>
  );
}

// --- prose -------------------------------------------------------------------

/** A paragraph of running text, in the page's own type. */
export function P({ children }: { children: ReactNode }) {
  return <p className="sb-prose">{children}</p>;
}

/** Inline code inside prose. */
export function C({ children }: { children: ReactNode }) {
  return <code className="sb-inline">{children}</code>;
}

/** A block of code with a copy button, drawn in the chrome like the token tables. */
export function CodeBlock({ code, label }: { code: string; label?: string }) {
  const copy = useCopy();
  return (
    <div className="sb-codeblock">
      {label && <span className="sb-codeblock__label">{label}</span>}
      <pre>{code}</pre>
      <button type="button" className="sb-codeblock__copy" onClick={() => copy(code, 'код')}>
        Копировать
      </button>
    </div>
  );
}
