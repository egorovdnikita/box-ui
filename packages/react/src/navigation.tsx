import {
  cloneElement,
  forwardRef,
  useEffect,
  useId,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Icon } from '@box-ui/icons';
import type { ControlAppearance, ControlState } from './components';
import './navigation.css';

export type NavigationSize = 'l' | 'm' | 's';
type ActionProps = { state?: ControlState; disabled?: boolean; focus?: boolean };
type NavigationProps = ActionProps & { size?: NavigationSize; className?: string };
const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ');
function actionProps({ state = 'default', disabled, focus }: ActionProps, appearance: ControlAppearance = 'ghost') {
  const inactive = disabled || state === 'disabled';
  return {
    'data-box-control': '',
    'data-appearance': appearance,
    'data-state': inactive ? 'disabled' : state,
    'data-focus': (!inactive && focus) || undefined,
  };
}

export type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> &
  NavigationProps & {
    href: string;
    endIcon?: ReactNode;
  };
export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { href, size = 'm', className, state, disabled, focus, endIcon, children, onClick, ...rest },
  ref,
) {
  const inactive = disabled || state === 'disabled';
  return (
    <a
      {...rest}
      {...actionProps({ state, disabled, focus })}
      className={cx('box-nav-action box-link', className)}
      data-size={size}
      ref={ref}
      href={inactive ? undefined : href}
      role={inactive ? 'link' : rest.role}
      aria-disabled={inactive || undefined}
      tabIndex={inactive ? -1 : rest.tabIndex}
      onClick={inactive ? (e) => e.preventDefault() : onClick}
    >
      {children}
      {endIcon}
    </a>
  );
});

export interface BreadcrumbsProps extends NavigationProps {
  items: readonly { label: string; href: string }[];
  'aria-label'?: string;
  onNavigate?: (href: string, event: React.MouseEvent<HTMLAnchorElement>) => void;
}
export function Breadcrumbs({
  items,
  size = 'm',
  state,
  disabled,
  focus,
  className,
  'aria-label': name = 'Навигационная цепочка',
  onNavigate,
}: BreadcrumbsProps) {
  if (!items.length) return null;
  return (
    <nav className={cx('box-breadcrumbs', className)} aria-label={name} data-size={size}>
      <ol>
        {items.map(({ href, label }, i) => (
          <li key={href}>
            {i > 0 && <Icon name="alt-arrow-right" iconStyle="linear" size="min" />}
            {i === items.length - 1 ? (
              <span aria-current="page">{label}</span>
            ) : (
              <Link
                size={size}
                href={href}
                state={state}
                disabled={disabled}
                focus={i === 0 && focus}
                onClick={(e) => onNavigate?.(href, e)}
              >
                {label}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

type NavigationOption = { value: string; label: string; disabled?: boolean };
type SingleSelection = NavigationProps & {
  'aria-label': string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};
function useSelection(items: readonly NavigationOption[], { value, defaultValue, onValueChange }: SingleSelection) {
  const [current, setCurrent] = useState(defaultValue);
  const enabled = items.filter((i) => !i.disabled);
  const selected = enabled.find((i) => i.value === (value ?? current)) ?? enabled[0];
  return {
    selected,
    choose: (item: NavigationOption) => {
      if (item.disabled) return;
      if (value === undefined) setCurrent(item.value);
      onValueChange?.(item.value);
    },
  };
}

// Вкладки выбираются сразу, меню переносит только фокус до Enter или пробела.
function move(event: KeyboardEvent<HTMLButtonElement>, orientation: 'horizontal' | 'vertical') {
  const current = event.currentTarget;
  const nodes = Array.from(current.parentElement!.querySelectorAll<HTMLButtonElement>(':scope > button:enabled'));
  const index = nodes.indexOf(current);
  const vertical = orientation === 'vertical';
  const rtl = !vertical && getComputedStyle(current).direction === 'rtl';
  const previous = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
  const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
  let target: number;
  if (event.key === 'Home') target = 0;
  else if (event.key === 'End') target = nodes.length - 1;
  else if (event.key === previous) target = (index + nodes.length - 1) % nodes.length;
  else if (event.key === next) target = (index + 1) % nodes.length;
  else if (
    vertical &&
    event.key.length === 1 &&
    event.key.trim() &&
    !event.altKey &&
    !event.ctrlKey &&
    !event.metaKey
  ) {
    const match = nodes
      .slice(index + 1)
      .concat(nodes.slice(0, index + 1))
      .find((n) => n.textContent?.trim().toLocaleLowerCase().startsWith(event.key.toLocaleLowerCase()));
    if (!match) return;
    target = nodes.indexOf(match);
  } else return;
  event.preventDefault();
  nodes[target]?.focus();
  if (!vertical) nodes[target]?.click();
}

export type TabsProps = SingleSelection & { items: readonly (NavigationOption & { panel?: ReactNode })[] };
export function Tabs(props: TabsProps) {
  const { className, items, size = 'm', state, focus, disabled } = props;
  const { selected, choose } = useSelection(items, props);
  const id = useId();
  if (!items.length) return null;
  return (
    <div className={cx('box-tabs', className)} data-size={size}>
      <div role="tablist" aria-label={props['aria-label']}>
        {items.map((item, i) => {
          const active = item === selected;
          const inactive = disabled || item.disabled || state === 'disabled';
          return (
            <button
              type="button"
              key={item.value}
              id={id + '-tab-' + i}
              role="tab"
              aria-selected={active}
              className="box-nav-action box-tabs__tab"
              tabIndex={active ? 0 : -1}
              disabled={inactive}
              aria-controls={item.panel != null ? id + '-panel-' + i : undefined}
              {...actionProps({ state, disabled: inactive, focus: active && focus })}
              onKeyDown={(e) => move(e, 'horizontal')}
              onClick={() => choose(item)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {items.map(
        (item, i) =>
          item.panel != null && (
            <div
              key={item.value}
              role="tabpanel"
              id={id + '-panel-' + i}
              aria-labelledby={id + '-tab-' + i}
              hidden={item !== selected}
              tabIndex={0}
            >
              {item.panel}
            </div>
          ),
      )}
    </div>
  );
}

export interface PaginationProps extends NavigationProps {
  pageCount: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  'aria-label'?: string;
}
export function Pagination({
  pageCount,
  page,
  defaultPage = 1,
  onPageChange,
  'aria-label': name = 'Страницы',
  className,
  size = 'm',
  disabled,
  state,
  focus,
}: PaginationProps) {
  const [internal, setInternal] = useState(defaultPage);
  const total = Math.trunc(pageCount);
  if (!Number.isSafeInteger(total) || total < 1) return null;
  const requested = page ?? internal;
  const current = Math.max(1, Math.min(total, Number.isFinite(requested) ? Math.trunc(requested) : 1));
  // При большом количестве страниц оставляем постоянное число кнопок.
  const start = Math.max(1, Math.min(total - 2, current - 1));
  const pages = Array.from({ length: Math.min(3, total) }, (_, i) => start + i);
  const inactive = disabled || state === 'disabled';
  function choose(n: number) {
    if (n === current || n < 1 || n > total) return;
    if (page === undefined) setInternal(n);
    onPageChange?.(n);
  }
  function arrow(previous: boolean) {
    const blocked = inactive || (previous ? current === 1 : current === total);
    return (
      <button
        type="button"
        {...actionProps({ state, disabled: blocked })}
        disabled={blocked}
        className="box-nav-action"
        aria-label={previous ? 'Предыдущая страница' : 'Следующая страница'}
        onClick={() => choose(current + (previous ? -1 : 1))}
      >
        <Icon name={previous ? 'alt-arrow-left' : 'alt-arrow-right'} iconStyle="linear" size="min" />
      </button>
    );
  }
  return (
    <nav className={cx('box-pagination', className)} aria-label={name} data-size={size}>
      {arrow(true)}
      {pages.map((n) => (
        <button
          type="button"
          key={n}
          className="box-nav-action"
          aria-label={'Страница ' + n}
          aria-current={n === current ? 'page' : undefined}
          {...actionProps(
            { state, disabled: inactive, focus: n === current && focus },
            n === current ? 'solid' : 'ghost',
          )}
          disabled={inactive}
          onClick={() => choose(n)}
        >
          {n}
        </button>
      ))}
      {arrow(false)}
    </nav>
  );
}

export interface AccordionProps extends ActionProps {
  label: string;
  children: ReactNode;
  className?: string;
  expanded?: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}
export function Accordion({
  label,
  children,
  className,
  expanded,
  defaultExpanded = false,
  onExpandedChange,
  state,
  disabled,
  focus,
}: AccordionProps) {
  const id = useId();
  const [internal, setInternal] = useState(defaultExpanded);
  const open = expanded ?? internal;
  return (
    <div className={cx('box-accordion', className)}>
      <h3>
        <button
          type="button"
          className="box-nav-action"
          {...actionProps({ state, disabled, focus })}
          id={id + '-label'}
          aria-expanded={open}
          aria-controls={id}
          disabled={disabled || state === 'disabled'}
          onClick={() => {
            if (expanded === undefined) setInternal(!open);
            onExpandedChange?.(!open);
          }}
        >
          <span>{label}</span>
          <Icon name={open ? 'alt-arrow-up' : 'alt-arrow-down'} iconStyle="linear" size="3xs" />
        </button>
      </h3>
      <div className="box-accordion__panel" id={id} aria-labelledby={id + '-label'} role="region" hidden={!open}>
        {children}
      </div>
    </div>
  );
}

export type MenuItemProps = NavigationProps &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    selected?: boolean;
    startIcon?: ReactNode;
  };
export const MenuItem = forwardRef<HTMLButtonElement, MenuItemProps>(function MenuItem(
  { size = 'm', state, disabled, focus, selected, startIcon, children, className, role, ...rest },
  ref,
) {
  const radio = role === 'menuitemradio';
  return (
    <button
      type="button"
      {...rest}
      ref={ref}
      role={role}
      className={cx('box-nav-action box-menu-item', className)}
      data-size={size}
      {...actionProps({ state, disabled, focus }, selected ? 'soft' : 'ghost')}
      aria-pressed={radio ? undefined : selected}
      aria-checked={radio ? !!selected : undefined}
      disabled={disabled || state === 'disabled'}
    >
      {startIcon}
      <span>{children}</span>
      {selected && <Icon name="check" iconStyle="linear" size="3xs" />}
    </button>
  );
});

export type MenuProps = SingleSelection & {
  items: readonly (NavigationOption & { startIcon?: ReactNode })[];
  onDismiss?: () => void;
};
export function Menu(props: MenuProps) {
  const { items, className, focus, state, disabled, size, onDismiss } = props;
  const { selected, choose } = useSelection(items, props);
  // Стрелки перемещают точку входа Tab, не меняя выбор до подтверждения.
  const [focused, setFocused] = useState<string>();
  const tabStop = items.find((item) => item.value === focused && !item.disabled) ?? selected;
  if (!items.length) return null;
  return (
    <div
      className={cx('box-menu', className)}
      role="menu"
      aria-label={props['aria-label']}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(undefined);
      }}
    >
      {items.map((item) => (
        <MenuItem
          key={item.value}
          role="menuitemradio"
          size={size}
          state={state}
          selected={item === selected}
          disabled={disabled || item.disabled}
          tabIndex={item === tabStop ? 0 : -1}
          onFocus={() => setFocused(item.value)}
          focus={focus && item === selected}
          startIcon={item.startIcon}
          onClick={() => choose(item)}
          onKeyDown={(event) => {
            if (event.key === 'Escape' && onDismiss) {
              event.preventDefault();
              event.stopPropagation();
              onDismiss();
            } else move(event, 'vertical');
          }}
        >
          {item.label}
        </MenuItem>
      ))}
    </div>
  );
}

export interface TooltipProps {
  /** Один фокусируемый элемент, который передаёт aria-describedby в DOM. */
  children: ReactElement<{ 'aria-describedby'?: string }>;
  description: string;
  placement?: 'top' | 'bottom';
  className?: string;
  defaultOpen?: boolean;
}
export function Tooltip({ children, description, placement = 'top', className, defaultOpen = false }: TooltipProps) {
  const id = useId();
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [initial, setInitial] = useState(defaultOpen);
  const open = !!description && !dismissed && (initial || hover || focus);
  useEffect(() => {
    if (!open) return;
    function close(event: globalThis.KeyboardEvent) {
      if (event.key === 'Escape' && !event.defaultPrevented && !event.isComposing) {
        event.preventDefault();
        setDismissed(true);
        setInitial(false);
      }
    }
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);
  return (
    <span
      className={cx('box-tooltip', className)}
      data-placement={placement}
      onMouseEnter={() => {
        setInitial(false);
        setDismissed(false);
        setHover(true);
      }}
      onMouseLeave={() => {
        setInitial(false);
        setHover(false);
      }}
      onFocus={() => {
        setInitial(false);
        setDismissed(false);
        setFocus(true);
      }}
      onBlur={() => {
        setInitial(false);
        setFocus(false);
      }}
    >
      {cloneElement(children, {
        'aria-describedby': [children.props['aria-describedby'], open && id].filter(Boolean).join(' ') || undefined,
      })}
      {open && (
        <span className="box-tooltip__anchor">
          <span role="tooltip" id={id}>
            {description}
          </span>
        </span>
      )}
    </span>
  );
}
