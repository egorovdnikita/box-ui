import {
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
  type ForwardedRef,
  type ReactNode,
  type AriaAttributes,
} from 'react';
import { Icon } from '@box-ui/icons';
import type { ControlAppearance, ControlPosition, ControlState } from './components';

export type FieldSize = 'l' | 'm' | 's';
export type FieldProps = (
  { label: string } | { label?: never; 'aria-label': string } | { label?: never; 'aria-labelledby': string }
) & {
  size?: FieldSize;
  appearance?: ControlAppearance;
  state?: ControlState;
  position?: ControlPosition;
  description?: string;
  error?: string;
  clearable?: boolean;
  showCounter?: boolean;
  /** Декоративные иконки. Не помещайте в эти слоты кнопки и ссылки. */
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  /** Показывает рамку в макете без переноса фокуса ввода. */
  focus?: boolean;
};

type NativeField = HTMLInputElement | HTMLTextAreaElement;
type CommonProps<T extends NativeField> = FieldProps &
  AriaAttributes & {
    form?: string;
    className?: string;
    style?: CSSProperties;
    required?: boolean;
    disabled?: boolean;
    readOnly?: boolean;
    maxLength?: number;
    placeholder?: string;
    defaultValue?: string | number | readonly string[];
    value?: string | number | readonly string[];
    onChange?: (event: ChangeEvent<T>) => void;
  };

// Корпус и нативный элемент используют одни и те же состояния и идентификаторы.
export function useTextField<T extends NativeField, Props extends CommonProps<T>>(
  props: Props,
  ref: ForwardedRef<T>,
  onReset?: () => void,
) {
  const {
    size = 'm',
    appearance = 'solid',
    state = 'default',
    position = 'single',
    label,
    description,
    error,
    clearable,
    showCounter,
    startIcon,
    endIcon,
    focus,
    disabled,
    className,
    style,
    placeholder,
    onChange,
    'aria-describedby': describedBy,
    'aria-labelledby': labelledBy,
    ...input
  } = props;
  const id = useId();
  const node = useRef<T>(null);
  useImperativeHandle(ref, () => node.current!, []);
  const [length, setLength] = useState(() => String(input.defaultValue ?? '').replace(/\r\n?/g, '\n').length);
  const inactive = disabled || state === 'disabled';
  const invalid = !inactive && !!error;
  const preview = focus && !inactive;
  const currentLength = input.value == null ? length : String(input.value).replace(/\r\n?/g, '\n').length;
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
        onReset?.();
      });
    form?.addEventListener('reset', reset);
    return () => form?.removeEventListener('reset', reset);
  }, [input.form, onReset]);
  function clear() {
    const field = node.current!;
    field.focus();
    // Нативный setter и событие input передают очистку в обычный onChange, включая управляемые поля.
    const setter = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(field), 'value')!.set!;
    setter.call(field, '');
    field.dispatchEvent(new Event('input', { bubbles: true }));
  }

  const control = {
    ...input,
    ref: node,
    placeholder: placeholder || ' ',
    disabled: inactive,
    onChange: (e: ChangeEvent<T>) => {
      if (input.value == null) setLength(e.currentTarget.value.length);
      onChange?.(e);
    },
    'aria-labelledby': labelledBy ?? (label && !input['aria-label'] ? id + '-label' : undefined),
    'aria-describedby': details || undefined,
    'aria-invalid': invalid || input['aria-invalid'],
  };
  const frame = {
    id,
    size,
    appearance,
    state,
    position,
    label,
    description,
    error,
    clearable,
    showCounter,
    startIcon,
    endIcon,
    className,
    style,
    inactive,
    invalid,
    preview,
    currentLength,
    clear,
    required: input.required,
    readOnly: input.readOnly,
    maxLength: input.maxLength,
  };
  return { control, frame };
}

type FrameProps = ReturnType<typeof useTextField>['frame'] & {
  children: ReactNode;
  multiline?: boolean;
  prefixText?: string;
  suffixText?: string;
  action?: ReactNode;
};
export function FieldFrame({
  id,
  size,
  appearance,
  state,
  position,
  label,
  description,
  error,
  clearable,
  showCounter,
  startIcon,
  endIcon,
  className,
  style,
  inactive,
  invalid,
  preview,
  currentLength,
  clear,
  required,
  readOnly,
  maxLength,
  children,
  multiline,
  prefixText,
  suffixText,
  action,
}: FrameProps) {
  return (
    <div
      className={['box-input', 'box-input--' + size, multiline && 'box-textarea', className].filter(Boolean).join(' ')}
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
                {multiline && required ? (
                  <>
                    <span className="box-textarea__caption">{label}</span>
                    <span aria-hidden="true">*</span>
                  </>
                ) : (
                  <>
                    {label}
                    {required && <span aria-hidden="true"> *</span>}
                  </>
                )}
              </span>
            )}
            {children}
          </span>
          {suffixText && <span className="box-input__affix">{suffixText}</span>}
          {endIcon && (
            <span className="box-input__icon" aria-hidden="true">
              {endIcon}
            </span>
          )}
        </label>
        {clearable && !inactive && !readOnly && (
          <button
            className="box-input__action box-input__clear"
            type="button"
            aria-label="Очистить поле"
            onMouseDown={(e) => e.preventDefault()}
            onClick={clear}
          >
            <Icon name="close-circle" size="3xs" iconStyle="bold" />
          </button>
        )}
        {action}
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
              {maxLength != null && ' / ' + maxLength}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
