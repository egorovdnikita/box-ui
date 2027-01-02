import { useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { Icon } from '@box-ui/icons';
import type { ControlAppearance, StatusTone } from './components';
import './display.css';

export type DisplaySize = 'l' | 'm' | 's';
type Sized = { size?: DisplaySize };
type SpanProps = Omit<ComponentPropsWithoutRef<'span'>, 'children'>;
type PanelProps = Omit<ComponentPropsWithoutRef<'div'>, 'title'> &
  Sized & {
    title?: ReactNode;
    description?: ReactNode;
  };

const classes = (...names: (string | undefined)[]) => names.filter(Boolean).join(' ');

export type AvatarProps = SpanProps &
  Sized & {
    /** Пустая строка для декоративной фотографии рядом с именем. */
    alt: string;
    src?: string;
    initials?: string;
  };

function Portrait({ src, fallback }: { src: string; fallback: ReactNode }) {
  const [failed, setFailed] = useState(false);
  return failed ? fallback : <img src={src} alt="" onError={() => setFailed(true)} />;
}

export function Avatar({ size = 'm', alt, src, initials, className, ...rest }: AvatarProps) {
  const fallback = Array.from(initials?.trim() ?? '')
    .slice(0, 2)
    .join('') || <Icon name="user-rounded" size={size === 'l' ? 'xs' : size === 'm' ? '3xs' : 'min'} />;
  return (
    <span
      {...rest}
      className={classes('box-avatar', className)}
      data-size={size}
      role={alt ? 'img' : undefined}
      aria-label={alt || undefined}
      aria-hidden={!alt || undefined}
    >
      {src ? <Portrait key={src} src={src} fallback={fallback} /> : fallback}
    </span>
  );
}

export type BadgeProps = SpanProps &
  Sized & { status?: StatusTone; appearance?: ControlAppearance } & (
    { dot?: false; children: ReactNode } | { dot: true; children?: never }
  );

/** Для самостоятельной точки задайте aria-label. Рядом с текстом она декоративная. */
export function Badge({
  size = 'm',
  status = 'information',
  appearance = 'soft',
  dot,
  children,
  className,
  ...rest
}: BadgeProps) {
  const name = rest['aria-label'] || rest['aria-labelledby'];
  return (
    <span
      {...rest}
      className={classes('box-badge', className)}
      data-size={size}
      data-status={status}
      data-appearance={!dot ? appearance : undefined}
      data-state={!dot ? 'default' : undefined}
      data-dot={dot || undefined}
      role={dot && name ? 'img' : undefined}
      aria-hidden={(dot && !name) || undefined}
    >
      {!dot && <span>{children}</span>}
    </span>
  );
}

function Dismiss({
  label,
  activate,
  focus,
  small,
}: {
  label: string;
  activate: () => void;
  focus?: boolean;
  small?: boolean;
}) {
  return (
    <button
      type="button"
      className="box-display-action"
      aria-label={label}
      data-focus={focus || undefined}
      onClick={activate}
    >
      <Icon name="close-circle" size={small ? 'min' : '3xs'} />
    </button>
  );
}

export type TagProps = SpanProps &
  Sized & {
    label: string;
    startIcon?: ReactNode;
    appearance?: ControlAppearance;
    onRemove?: () => void;
    removeLabel?: string;
    focus?: boolean;
  };

export function Tag({
  label,
  size = 'm',
  appearance = 'solid',
  startIcon,
  onRemove,
  removeLabel,
  focus,
  className,
  ...rest
}: TagProps) {
  return (
    <span
      {...rest}
      className={classes('box-tag', className)}
      data-size={size}
      data-appearance={appearance}
      data-state="default"
    >
      {startIcon && (
        <span className="box-tag__icon" aria-hidden="true">
          {startIcon}
        </span>
      )}
      <span className="box-tag__label">{label}</span>
      {onRemove && (
        <Dismiss
          activate={onRemove}
          label={removeLabel || 'Удалить метку «' + label + '»'}
          focus={focus}
          small={size !== 'l'}
        />
      )}
    </span>
  );
}

export type DividerProps = SpanProps & { orientation?: 'horizontal' | 'vertical' };
export function Divider({ orientation = 'horizontal', className, ...rest }: DividerProps) {
  return (
    <span {...rest} className={classes('box-divider', className)} role="separator" aria-orientation={orientation} />
  );
}

export type CardProps = PanelProps & { surface?: 'raised' | 'outline' };
export function Card({ title, description, children, size = 'm', surface = 'raised', className, ...rest }: CardProps) {
  return (
    <div {...rest} className={classes('box-card', className)} data-size={size} data-surface={surface}>
      {title != null && <div className="box-card__title">{title}</div>}
      {description != null && <div className="box-card__description">{description}</div>}
      {children}
    </div>
  );
}

export type ProgressProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> &
  Sized & {
    label: string;
    value: number;
    max?: number;
    showLabel?: boolean;
    showValue?: boolean;
  };

export function Progress({
  size = 'm',
  value,
  max = 100,
  label,
  showLabel,
  showValue,
  className,
  ...rest
}: ProgressProps) {
  const total = Number.isFinite(max) && max > 0 ? max : 100;
  const amount = Number.isFinite(value) ? Math.max(0, Math.min(total, value)) : 0;
  const percent = (amount / total) * 100;
  return (
    <div
      {...rest}
      className={classes('box-progress', className)}
      data-size={size}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={total}
      aria-valuenow={amount}
    >
      {(showLabel || showValue) && (
        <div className="box-progress__line">
          {showLabel && <span>{label}</span>}
          {showValue && <span className="box-progress__value">{Math.round(percent)}%</span>}
        </div>
      )}
      <div className="box-progress__track">
        <div style={{ width: percent + '%' }} />
      </div>
    </div>
  );
}

export type SpinnerProps = SpanProps & Sized & { label?: string };
export function Spinner({ size = 'm', label = 'Загрузка', className, ...rest }: SpinnerProps) {
  return (
    <span
      {...rest}
      className={classes('box-spinner', className)}
      data-size={size}
      role={label ? 'status' : undefined}
      aria-label={label || undefined}
      aria-hidden={!label || undefined}
    />
  );
}

export type SkeletonProps = SpanProps & { shape?: 'line' | 'circle' | 'block'; animated?: boolean };
export function Skeleton({ shape = 'line', animated = true, className, ...rest }: SkeletonProps) {
  return (
    <span
      {...rest}
      className={classes('box-skeleton', className)}
      data-shape={shape}
      data-animated={animated || undefined}
      aria-hidden="true"
    />
  );
}

export type AlertProps = PanelProps & {
  status?: StatusTone;
  showIcon?: boolean;
  onDismiss?: () => void;
  dismissLabel?: string;
  focus?: boolean;
};

/** Для срочного сообщения, которое должно прервать чтение, передайте role="alert". */
export function Alert({
  size = 'm',
  status = 'information',
  title,
  description,
  showIcon = true,
  onDismiss,
  dismissLabel = 'Закрыть сообщение',
  focus,
  role = 'status',
  className,
  children,
  ...rest
}: AlertProps) {
  return (
    <div {...rest} className={classes('box-alert', className)} data-size={size} data-status={status} role={role}>
      {showIcon && (
        <span className="box-alert__icon">
          <Icon name="info-circle" size="3xs" />
        </span>
      )}
      <div className="box-alert__body">
        {title != null && <div className="box-alert__title">{title}</div>}
        {description != null && <div>{description}</div>}
        {children}
      </div>
      {onDismiss && <Dismiss activate={onDismiss} label={dismissLabel} focus={focus} />}
    </div>
  );
}
