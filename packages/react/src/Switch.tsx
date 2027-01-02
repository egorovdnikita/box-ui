import { forwardRef, useId, type InputHTMLAttributes } from 'react';
import type { ControlState } from './components';

export type SwitchSize = 's' | 'm' | 'l';

type AccessibleName =
  { label: string } | { label?: never; 'aria-label': string } | { label?: never; 'aria-labelledby': string };

export type SwitchProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'role' | 'size' | 'children' | 'aria-checked'
> &
  AccessibleName & {
    size?: SwitchSize;
    state?: ControlState;
    labelPosition?: 'left' | 'right';
    description?: string;
    fullWidth?: boolean;
    focus?: boolean;
  };

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(function Switch(
  {
    size = 'm',
    state = 'default',
    label,
    labelPosition = 'right',
    description,
    fullWidth,
    focus,
    disabled,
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
  const details = [describedBy, description && id + '-description'].filter(Boolean).join(' ');

  return (
    <label
      className={['box-switch', 'box-switch--' + size, fullWidth && 'box-switch--fill', className]
        .filter(Boolean)
        .join(' ')}
      style={style}
      data-box-control=""
      data-appearance="solid"
      data-state={inactive ? 'disabled' : state}
      data-label-position={labelPosition}
      data-focus={(focus && !inactive) || undefined}
      aria-disabled={inactive || undefined}
    >
      <input
        {...input}
        ref={ref}
        type="checkbox"
        role="switch"
        disabled={inactive}
        aria-labelledby={labelledBy ?? (label && !input['aria-label'] ? id + '-label' : undefined)}
        aria-describedby={details || undefined}
      />
      <span className="box-switch__indicator" aria-hidden="true" />
      {(label || description) && (
        <span className="box-switch__text">
          {label && <span id={id + '-label'}>{label}</span>}
          {description && (
            <span id={id + '-description'} className="box-switch__description">
              {description}
            </span>
          )}
        </span>
      )}
    </label>
  );
});
