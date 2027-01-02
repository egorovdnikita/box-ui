import { forwardRef, useId, type InputHTMLAttributes, type ReactNode } from 'react';
import type { ControlPosition, ControlState } from './components';

export type InputSize = 'l' | 'm' | 's';

type AccessibleName =
  { label: string } | { label?: never; 'aria-label': string } | { label?: never; 'aria-labelledby': string };

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'children'> &
  AccessibleName & {
    type?: 'text' | 'email' | 'tel' | 'url' | 'password' | 'search';
    size?: InputSize;
    state?: ControlState;
    position?: ControlPosition;
    description?: string;
    error?: string;
    /** Декоративные иконки. Не помещайте в эти слоты кнопки и ссылки. */
    startIcon?: ReactNode;
    endIcon?: ReactNode;
    /** Показывает рамку в макете без переноса фокуса ввода. */
    focus?: boolean;
  };

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    type = 'text',
    size = 'm',
    label,
    description,
    error,
    startIcon,
    endIcon,
    focus,
    disabled,
    state = 'default',
    position = 'single',
    className,
    style,
    'aria-describedby': describedBy,
    'aria-labelledby': labelledBy,
    ...input
  },
  ref,
) {
  const id = useId();
  const inactive = disabled || state === 'disabled';
  const invalid = !inactive && !!error;
  const details = [describedBy, description && id + '-description', invalid && id + '-error'].filter(Boolean).join(' ');
  return (
    <label
      className={['box-input', 'box-input--' + size, className].filter(Boolean).join(' ')}
      style={style}
      data-appearance="outline"
      data-status="negative"
      data-position={position}
      data-state={inactive ? 'disabled' : state}
      aria-disabled={inactive || undefined}
    >
      {label && <span id={id + '-label'}>{label}</span>}
      <span
        className="box-input__field"
        data-box-control=""
        data-focus={(focus && !inactive) || undefined}
        data-invalid={invalid || undefined}
        aria-disabled={inactive || undefined}
      >
        {startIcon && (
          <span className="box-input__icon" aria-hidden="true">
            {startIcon}
          </span>
        )}
        <input
          {...input}
          ref={ref}
          type={type}
          disabled={inactive}
          aria-labelledby={labelledBy ?? (label && !input['aria-label'] ? id + '-label' : undefined)}
          aria-describedby={details || undefined}
          aria-invalid={invalid || input['aria-invalid']}
        />
        {endIcon && (
          <span className="box-input__icon" aria-hidden="true">
            {endIcon}
          </span>
        )}
      </span>
      {description && (
        <span id={id + '-description'} className="box-input__description">
          {description}
        </span>
      )}
      {invalid && (
        <span id={id + '-error'} className="box-input__error">
          {error}
        </span>
      )}
    </label>
  );
});
