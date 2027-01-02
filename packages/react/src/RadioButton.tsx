import { forwardRef, useId, type InputHTMLAttributes } from 'react';
import type { ControlState } from './components';

export type RadioButtonSize = 's' | 'm' | 'l';

type AccessibleName =
  { label: string } | { label?: never; 'aria-label': string } | { label?: never; 'aria-labelledby': string };

export type RadioButtonProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'size' | 'children' | 'aria-checked' | 'value'
> &
  AccessibleName & {
    /** У всех вариантов одной группы одинаковое имя и разные значения. */
    name: string;
    value: string | number;
    size?: RadioButtonSize;
    state?: ControlState;
    labelPosition?: 'left' | 'right';
    description?: string;
    fullWidth?: boolean;
    focus?: boolean;
  };

export const RadioButton = forwardRef<HTMLInputElement, RadioButtonProps>(function RadioButton(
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
  const control = {
    'data-box-control': '',
    'data-state': inactive ? 'disabled' : state,
    'aria-disabled': inactive || undefined,
  };

  // У кольца и диска свои моды. Единственный источник выбора — нативный :checked.
  return (
    <label
      {...control}
      className={['box-radio', fullWidth && 'box-radio--fill', className].filter(Boolean).join(' ')}
      style={style}
      data-appearance="outline"
    >
      <span
        {...control}
        className={'box-radio__row box-radio--' + size}
        data-appearance="solid"
        data-label-position={labelPosition}
        data-focus={(focus && !inactive) || undefined}
      >
        <input
          {...input}
          ref={ref}
          type="radio"
          disabled={inactive}
          aria-labelledby={labelledBy ?? (label && !input['aria-label'] ? id + '-label' : undefined)}
          aria-describedby={details || undefined}
        />
        <span className="box-radio__indicator" aria-hidden="true" />
        {(label || description) && (
          <span className="box-radio__text">
            {label && <span id={id + '-label'}>{label}</span>}
            {description && (
              <span id={id + '-description'} className="box-radio__description">
                {description}
              </span>
            )}
          </span>
        )}
      </span>
    </label>
  );
});
