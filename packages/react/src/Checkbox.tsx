import { forwardRef, useEffect, useId, useImperativeHandle, useRef, useState, type InputHTMLAttributes } from 'react';
import { Icon } from '@box-ui/icons';
import type { RadiusMode } from './BoxUIProvider';
import type { ControlAppearance, ControlFamily, ControlPosition, ControlState, StatusTone } from './components';

export type CheckboxSize = 's' | 'm' | 'l';
export type CheckboxValue = boolean | 'mixed';

type AccessibleName =
  { label: string } | { label?: never; 'aria-label': string } | { label?: never; 'aria-labelledby': string };

export type CheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'checked' | 'children' | 'aria-checked'
> &
  AccessibleName & {
    checked?: CheckboxValue;
    size?: CheckboxSize;
    family?: ControlFamily;
    appearance?: ControlAppearance;
    state?: ControlState;
    status?: StatusTone;
    position?: ControlPosition;
    /** Без значения наследует ★ Rounding. */
    radius?: RadiusMode;
    labelPosition?: 'left' | 'right';
    description?: string;
    error?: string;
    fullWidth?: boolean;
    /** Показывает рамку в макете. Фокус с клавиатуры работает независимо. */
    focus?: boolean;
  };

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  {
    checked,
    defaultChecked = false,
    onChange,
    disabled,
    label,
    description,
    error,
    labelPosition = 'right',
    fullWidth,
    focus,
    size = 'm',
    radius,
    position = 'single',
    family = 'accent',
    appearance = 'solid',
    state = 'default',
    status = 'positive',
    className,
    style,
    'aria-describedby': describedBy,
    'aria-labelledby': labelledBy,
    ...input
  },
  ref,
) {
  const id = useId();
  const node = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => node.current!, []);
  const [local, setLocal] = useState(defaultChecked);
  const current = checked ?? local;
  const inactive = disabled || state === 'disabled';
  const invalid = !inactive && !!error;
  const tone = current || family === 'static' ? family : 'neutral';
  const details = [describedBy, description && id + '-description', invalid && id + '-error'].filter(Boolean).join(' ');

  useEffect(() => {
    const form = node.current?.form;
    if (!form || checked !== undefined) return;
    const reset = (event: Event) =>
      queueMicrotask(() => {
        if (!event.defaultPrevented) setLocal(defaultChecked);
      });
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [checked, defaultChecked, input.form]);

  return (
    <label
      className={[
        'box-checkbox',
        'box-checkbox--' + size,
        'box-control--' + tone,
        fullWidth && 'box-checkbox--fill',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      style={style}
      data-box-control=""
      data-appearance={current ? appearance : 'outline'}
      data-status={family === 'status' ? status : undefined}
      data-state={inactive ? 'disabled' : state}
      data-position={position}
      data-radius={radius}
      data-label-position={labelPosition}
      data-focus={(focus && !inactive) || undefined}
      aria-disabled={inactive || undefined}
    >
      <input
        {...input}
        ref={(el) => {
          node.current = el;
          if (el) el.indeterminate = current === 'mixed';
        }}
        type="checkbox"
        checked={current === true}
        disabled={inactive}
        aria-labelledby={labelledBy ?? (label && !input['aria-label'] ? id + '-label' : undefined)}
        aria-describedby={details || undefined}
        aria-invalid={invalid || input['aria-invalid']}
        onChange={(event) => {
          if (checked === undefined) setLocal(event.currentTarget.checked);
          onChange?.(event);
          // Нативный клик сбрасывает indeterminate, даже когда родитель сохраняет Mixed.
          if (checked === 'mixed') event.currentTarget.indeterminate = true;
        }}
      />
      <span className="box-checkbox__indicator" aria-hidden="true">
        {current && <Icon name={current === 'mixed' ? 'minus' : 'check'} style={{ width: '80%', height: '80%' }} />}
      </span>
      {(label || description || invalid) && (
        <span className="box-checkbox__text">
          {label && <span id={id + '-label'}>{label}</span>}
          {description && (
            <span id={id + '-description'} className="box-checkbox__description">
              {description}
            </span>
          )}
          {invalid && (
            <span id={id + '-error'} data-status="negative" className="box-checkbox__error">
              {error}
            </span>
          )}
        </span>
      )}
    </label>
  );
});
