import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { Icon } from '@box-ui/icons';
import type { ControlAppearance, ControlPosition, ControlState } from './components';

export type InputSize = 'l' | 'm' | 's';

type AccessibleName =
  { label: string } | { label?: never; 'aria-label': string } | { label?: never; 'aria-labelledby': string };

export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'children'> &
  AccessibleName & {
    type?: 'text' | 'email' | 'tel' | 'url' | 'password' | 'search';
    size?: InputSize;
    appearance?: ControlAppearance;
    state?: ControlState;
    position?: ControlPosition;
    description?: string;
    error?: string;
    prefixText?: string;
    suffixText?: string;
    clearable?: boolean;
    passwordToggle?: boolean;
    showCounter?: boolean;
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
    appearance = 'solid',
    label,
    description,
    error,
    startIcon,
    endIcon,
    clearable,
    passwordToggle,
    showCounter,
    prefixText,
    suffixText,
    focus,
    disabled,
    state = 'default',
    position = 'single',
    className,
    style,
    placeholder,
    onChange,
    'aria-describedby': describedBy,
    'aria-labelledby': labelledBy,
    ...input
  },
  ref,
) {
  const id = useId();
  const node = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => node.current!, []);
  const [length, setLength] = useState(() => String(input.defaultValue ?? '').length);
  const [revealed, setRevealed] = useState(false);
  const inactive = disabled || state === 'disabled';
  const invalid = !inactive && !!error;
  const showPassword = type === 'password' && passwordToggle;
  const preview = focus && !inactive;
  const currentLength = input.value == null ? length : String(input.value).length;
  const details = [
    describedBy,
    description && id + '-description',
    invalid && id + '-error',
    showCounter && id + '-counter',
  ]
    .filter(Boolean)
    .join(' ');

  useEffect(() => {
    const field = node.current!;
    const form = field.form;
    const reset = (event: Event) =>
      queueMicrotask(() => {
        if (event.defaultPrevented) return;
        setLength(field.value.length);
        setRevealed(false);
      });
    form?.addEventListener('reset', reset);
    return () => form?.removeEventListener('reset', reset);
  }, [input.form]);
  useEffect(() => {
    if (!showPassword || inactive) setRevealed(false);
  }, [showPassword, inactive]);

  function clear() {
    const field = node.current!;
    field.focus();
    // Нативный setter и событие input передают очистку в обычный onChange, включая управляемые поля.
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
    setter.call(field, '');
    field.dispatchEvent(new Event('input', { bubbles: true }));
  }

  return (
    <div
      className={['box-input', 'box-input--' + size, className].filter(Boolean).join(' ')}
      style={style}
      data-box-control=""
      data-appearance="outline"
      data-status="negative"
      data-position={position}
      data-state={inactive ? 'disabled' : state}
      aria-disabled={inactive || undefined}
    >
      <div
        className="box-input__field"
        data-box-control=""
        data-appearance={appearance}
        data-state={inactive ? 'disabled' : state}
        data-focus={preview || undefined}
        data-invalid={invalid || undefined}
        aria-disabled={inactive || undefined}
      >
        <label className="box-input__body">
          {startIcon && (
            <span className="box-input__icon" aria-hidden="true">
              {startIcon}
            </span>
          )}
          {prefixText && <span className="box-input__affix">{prefixText}</span>}
          <span className="box-input__stack">
            {label && (
              <span className="box-input__label" id={id + '-label'}>
                {label}
                {input.required && <span aria-hidden="true"> *</span>}
              </span>
            )}
            <input
              {...input}
              ref={node}
              type={showPassword && revealed && !inactive ? 'text' : type}
              placeholder={placeholder || ' '}
              disabled={inactive}
              onChange={(e) => {
                if (input.value == null) setLength(e.currentTarget.value.length);
                onChange?.(e);
              }}
              aria-labelledby={labelledBy ?? (label && !input['aria-label'] ? id + '-label' : undefined)}
              aria-describedby={details || undefined}
              aria-invalid={invalid || input['aria-invalid']}
            />
          </span>
          {suffixText && <span className="box-input__affix">{suffixText}</span>}
          {endIcon && (
            <span className="box-input__icon" aria-hidden="true">
              {endIcon}
            </span>
          )}
        </label>
        {clearable && !inactive && !input.readOnly && (
          <button
            className="box-input__action box-input__clear"
            type="button"
            aria-label="Очистить поле"
            onMouseDown={(e) => e.preventDefault()}
            onClick={clear}
          >
            <Icon name="close-circle" size="3xs" />
          </button>
        )}
        {showPassword && (
          <button
            type="button"
            className="box-input__action"
            disabled={inactive}
            onMouseDown={(e) => e.preventDefault()}
            aria-label={revealed && !inactive ? 'Скрыть пароль' : 'Показать пароль'}
            onClick={() => setRevealed((v) => !v)}
          >
            <Icon name={revealed && !inactive ? 'eye-closed' : 'eye'} size="3xs" />
          </button>
        )}
      </div>
      {(description || invalid || showCounter) && (
        <div className="box-input__details">
          <div className="box-input__messages">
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
          </div>
          {showCounter && (
            <span id={id + '-counter'} className="box-input__counter">
              {currentLength}
              {input.maxLength != null && ' / ' + input.maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  );
});
