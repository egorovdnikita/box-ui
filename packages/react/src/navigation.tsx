import {
  cloneElement,
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Icon } from '@box-ui/icons';
import type { ControlAppearance, ControlState } from './components';
import { Badge, Counter } from './display';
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

type NavigationOption = { value: string; label: string; disabled?: boolean; state?: ControlState; focus?: boolean };
function enabledOption(item: NavigationOption) {
  return !item.disabled && item.state !== 'disabled';
}
type SingleSelection = NavigationProps & {
  'aria-label': string;
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};
function useSelection(items: readonly NavigationOption[], { value, defaultValue, onValueChange }: SingleSelection) {
  const [current, setCurrent] = useState(defaultValue);
  const enabled = items.filter(enabledOption);
  const selected = enabled.find((i) => i.value === (value ?? current)) ?? enabled[0];
  return {
    selected,
    choose: (item: NavigationOption) => {
      if (!enabledOption(item)) return;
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

type NavigationIndicator = { badge?: string; counter?: never } | { badge?: never; counter?: number | 'dot' };
type NavigationContent = NavigationIndicator & { startIcon?: ReactNode; sublabel?: string };
function Indicator({ badge, counter }: NavigationIndicator) {
  if (badge) return <Badge size="s">{badge}</Badge>;
  if (counter === 'dot') return <Counter dot aria-label="Новое" size="m" />;
  if (counter != null) return <Counter value={counter} size="s" />;
  return null;
}
export type TabItemProps = NavigationProps &
  NavigationContent &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'> & {
    label: string;
    selected?: boolean;
  };
/** В группе роль tab и порядок Tab задаёт Tabs. Отдельно это кнопка с состоянием выбора. */
export const TabItem = forwardRef<HTMLButtonElement, TabItemProps>(function TabItem(
  {
    size = 'm',
    className,
    label,
    selected = false,
    state,
    focus,
    disabled,
    startIcon,
    sublabel,
    badge,
    counter,
    role,
    ...rest
  },
  ref,
) {
  const tab = role === 'tab';
  return (
    <button
      type="button"
      ref={ref}
      role={role}
      aria-selected={tab ? selected : undefined}
      aria-pressed={tab ? undefined : selected}
      className={cx('box-nav-action box-tabs__tab', className)}
      data-size={size}
      {...rest}
      disabled={disabled || state === 'disabled'}
      {...actionProps({ state, focus, disabled })}
    >
      {startIcon && (
        <span className="box-nav-icon" aria-hidden="true">
          {startIcon}
        </span>
      )}
      <span className="box-nav-text">
        {label}
        {sublabel && <span className="box-nav-sublabel">{sublabel}</span>}
      </span>
      {counter != null ? <Indicator counter={counter} /> : <Indicator badge={badge} />}
    </button>
  );
});
export type TabsProps = SingleSelection & {
  items: readonly (NavigationOption & NavigationContent & { panel?: ReactNode })[];
};
export function Tabs(props: TabsProps) {
  const { className, items, size = 'm', state, focus, disabled } = props;
  const { selected, choose } = useSelection(items, props);
  const id = useId();
  if (!items.length) return null;
  return (
    <div className={cx('box-tabs', className)} data-size={size}>
      <div role="tablist" aria-label={props['aria-label']}>
        {items.map(({ panel, value, ...item }, i) => {
          const active = items[i] === selected;
          return (
            <TabItem
              {...item}
              key={value}
              id={id + '-tab-' + i}
              role="tab"
              selected={active}
              size={size}
              tabIndex={active ? 0 : -1}
              aria-controls={panel != null ? id + '-panel-' + i : undefined}
              disabled={disabled || item.disabled || state === 'disabled'}
              state={item.state ?? state}
              focus={item.focus ?? (active && focus)}
              onKeyDown={(e) => move(e, 'horizontal')}
              onClick={() => choose(items[i])}
            />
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

export type PaginationItemProps = NavigationProps &
  (
    | { type: 'ellipsis' }
    | ((
        | { type: 'previous' | 'next'; page?: never; selected?: never }
        | { type: 'page'; page: number; selected?: boolean }
      ) &
        Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type' | 'aria-current'>)
  );
export function PaginationItem(props: PaginationItemProps) {
  const { size = 'm', className } = props;
  if (props.type === 'ellipsis')
    return (
      <span
        className={cx('box-pagination-item box-pagination__ellipsis', className)}
        data-size={size}
        aria-hidden="true"
      >
        …
      </span>
    );
  const { type, page, selected = false, state, disabled, focus, 'aria-label': name, ...rest } = props;
  const previous = type === 'previous';
  return (
    <button
      {...rest}
      type="button"
      className={cx('box-nav-action box-pagination-item', className)}
      data-size={size}
      {...actionProps({ state, disabled, focus }, selected ? 'solid' : 'ghost')}
      disabled={disabled || state === 'disabled'}
      aria-label={
        name ?? (type === 'page' ? 'Страница ' + page : previous ? 'Предыдущая страница' : 'Следующая страница')
      }
      aria-current={selected ? 'page' : undefined}
    >
      {type === 'page' ? (
        page
      ) : (
        <Icon name={previous ? 'alt-arrow-left' : 'alt-arrow-right'} iconStyle="linear" size="min" />
      )}
    </button>
  );
}

// Не больше семи позиций независимо от pageCount. Пропуск одной страницы заменяем её номером.
function pageRange(total: number, current: number): (number | 'start' | 'end')[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  if (current <= 4) return [1, 2, 3, 4, 5, 'end', total];
  if (current >= total - 3) return [1, 'start', total - 4, total - 3, total - 2, total - 1, total];
  return [1, 'start', current - 1, current, current + 1, 'end', total];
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
  const pages = pageRange(total, current);
  const inactive = disabled || state === 'disabled';
  function choose(n: number) {
    if (n === current || n < 1 || n > total) return;
    if (page === undefined) setInternal(n);
    onPageChange?.(n);
  }
  return (
    <nav className={cx('box-pagination', className)} aria-label={name} data-size={size}>
      <PaginationItem
        type="previous"
        size={size}
        state={state}
        disabled={inactive || current === 1}
        onClick={() => choose(current - 1)}
      />
      <ol className="box-pagination__pages">
        {pages.map((n) => (
          <li key={n} aria-hidden={typeof n !== 'number' || undefined}>
            {typeof n === 'number' ? (
              <PaginationItem
                type="page"
                page={n}
                size={size}
                selected={n === current}
                state={state}
                focus={n === current && focus}
                disabled={inactive}
                onClick={() => choose(n)}
              />
            ) : (
              <PaginationItem type="ellipsis" size={size} />
            )}
          </li>
        ))}
      </ol>
      <PaginationItem
        type="next"
        size={size}
        state={state}
        disabled={inactive || current === total}
        onClick={() => choose(current + 1)}
      />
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
  NavigationContent &
  ButtonHTMLAttributes<HTMLButtonElement> & {
    selected?: boolean;
  };
export const MenuItem = forwardRef<HTMLButtonElement, MenuItemProps>(function MenuItem(
  {
    size = 'm',
    state,
    disabled,
    focus,
    selected,
    startIcon,
    sublabel,
    counter,
    badge,
    children,
    className,
    role,
    ...rest
  },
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
      {startIcon && (
        <span className="box-nav-icon" aria-hidden="true">
          {startIcon}
        </span>
      )}
      <span className="box-nav-text">
        {children}
        {sublabel && <span className="box-nav-sublabel">{sublabel}</span>}
      </span>
      {counter != null ? <Indicator counter={counter} /> : <Indicator badge={badge} />}
      {selected && <Icon name="check" iconStyle="linear" size="3xs" />}
    </button>
  );
});

export type MenuProps = SingleSelection & {
  items: readonly (NavigationOption & NavigationContent)[];
  onDismiss?: () => void;
};
export function Menu(props: MenuProps) {
  const { items, className, focus, state, disabled, size, onDismiss } = props;
  const { selected, choose } = useSelection(items, props);
  // Стрелки перемещают точку входа Tab, не меняя выбор до подтверждения.
  const [focused, setFocused] = useState<string>();
  const tabStop = items.find((item) => item.value === focused && enabledOption(item)) ?? selected;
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
          state={item.state ?? state}
          selected={item === selected}
          disabled={disabled || item.disabled || state === 'disabled'}
          tabIndex={item === tabStop ? 0 : -1}
          onFocus={() => setFocused(item.value)}
          focus={item.focus ?? (focus && item === selected)}
          startIcon={item.startIcon}
          sublabel={item.sublabel}
          {...(item.counter != null ? { counter: item.counter } : { badge: item.badge })}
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
  const leaveTimer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);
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
        window.clearTimeout(leaveTimer.current);
        setInitial(false);
        setDismissed(false);
        setHover(true);
      }}
      onMouseLeave={() => {
        // Оставляем время провести указатель от кнопки к тексту подсказки.
        window.clearTimeout(leaveTimer.current);
        leaveTimer.current = window.setTimeout(() => {
          setInitial(false);
          setHover(false);
        }, 120);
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
