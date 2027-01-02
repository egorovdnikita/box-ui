import {
  forwardRef,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
  type CSSProperties,
  type ForwardedRef,
  type InputHTMLAttributes,
  type ReactNode,
  type RefObject,
  type SelectHTMLAttributes,
} from 'react';
import { Icon } from '@box-ui/icons';
import type { ControlAppearance, ControlPosition, ControlState } from './components';
import { FieldFrame, useTextField, type FieldSize } from './TextField';
import './fields.css';

type Control = {
  size?: FieldSize;
  state?: ControlState;
  disabled?: boolean;
  focus?: boolean;
  className?: string;
  style?: CSSProperties;
};
type Field = Control & {
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  appearance?: ControlAppearance;
  position?: ControlPosition;
};
type Native = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'children'>;
type Option = { value: string; label: string; disabled?: boolean };

function modes(state: ControlState = 'default', disabled = false, appearance: ControlAppearance = 'solid') {
  const inactive = disabled || state === 'disabled';
  return {
    'data-box-control': '',
    'data-appearance': appearance,
    'data-state': inactive ? 'disabled' : state,
    'aria-disabled': inactive || undefined,
  };
}

function useNode<T extends HTMLElement>(ref: ForwardedRef<T>) {
  const node = useRef<T>(null);
  useImperativeHandle(ref, () => node.current!, []);
  return node;
}

function useFormReset<T extends HTMLInputElement | HTMLSelectElement>(
  node: RefObject<T | null>,
  reset: (el: T) => void,
) {
  useEffect(() => {
    const el = node.current;
    const form = el?.form;
    if (!form || !el) return;
    const restore = (event: Event) =>
      queueMicrotask(() => {
        if (!event.defaultPrevented) reset(el);
      });
    form.addEventListener('reset', restore);
    return () => form.removeEventListener('reset', restore);
  }, [node, reset]);
}

function messages(id: string, description?: string, error?: string, external?: string) {
  return [external, description && id + '-description', error && id + '-error'].filter(Boolean).join(' ') || undefined;
}

function Details({ id, description, error }: { id: string; description?: string; error?: string }) {
  return (
    <>
      {description && (
        <span id={id + '-description'} className="box-input__description">
          {description}
        </span>
      )}
      {error && (
        <span id={id + '-error'} className="box-input__error">
          {error}
        </span>
      )}
    </>
  );
}

type PickerProps = Field & {
  uid: string;
  children: ReactNode;
  text?: string;
  start?: ReactNode;
  end?: ReactNode;
  action?: ReactNode;
};

// Нативные select и file занимают всю область выбора. Кнопка удаления расположена поверх, отдельно от label.
function Picker({
  uid,
  label,
  required,
  size = 'm',
  appearance = 'solid',
  state,
  position = 'single',
  focus,
  disabled,
  description,
  error,
  className,
  style,
  children,
  text,
  start,
  end,
  action,
}: PickerProps) {
  const invalid = disabled ? undefined : error;
  return (
    <div
      className={['box-input', 'box-input--' + size, 'box-picker', className].filter(Boolean).join(' ')}
      style={style}
      {...modes(state, disabled, 'outline')}
      data-position={position}
      data-status="negative"
    >
      <div
        className="box-input__field"
        {...modes(state, disabled, appearance)}
        data-focus={(focus && !disabled) || undefined}
        data-invalid={!!invalid || undefined}
      >
        <label className="box-input__body">
          {start && <span className="box-input__icon">{start}</span>}
          <span className="box-input__stack" data-filled={!!text || undefined}>
            <span className="box-input__label" id={uid + '-label'}>
              {label}
              {required && <span aria-hidden="true"> *</span>}
            </span>
            {text && (
              <span id={uid + '-value'} className="box-picker__value" aria-hidden="true">
                {text}
              </span>
            )}
          </span>
          {end && <span className="box-input__icon">{end}</span>}
          {children}
        </label>
        {action}
      </div>
      <Details id={uid} description={description} error={invalid} />
    </div>
  );
}

export type SelectProps = Field &
  Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size' | 'multiple' | 'children' | 'value' | 'defaultValue'> & {
    options: readonly Option[];
    value?: string;
    defaultValue?: string;
  };

export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  {
    size,
    state,
    disabled,
    focus,
    label,
    description,
    error,
    required,
    appearance,
    position,
    className,
    style,
    options,
    value,
    defaultValue = '',
    onChange,
    'aria-describedby': external,
    ...native
  },
  ref,
) {
  const id = useId();
  const node = useNode(ref);
  const inactive = disabled || state === 'disabled';
  const [choice, setChoice] = useState(defaultValue);
  useFormReset(node, (el) => setChoice(el.value));
  const selected = options.find((option) => option.value === (value ?? choice));
  return (
    <Picker
      uid={id}
      {...{ size, state, focus, label, description, error, required, appearance, position, className, style }}
      disabled={inactive}
      text={selected?.label}
      end={<Icon name="alt-arrow-down" size="3xs" />}
    >
      <select
        {...native}
        ref={node}
        disabled={inactive}
        required={required}
        value={value}
        defaultValue={value == null ? defaultValue : undefined}
        aria-labelledby={native['aria-labelledby'] ?? id + '-label'}
        aria-invalid={(!inactive && !!error) || native['aria-invalid']}
        aria-describedby={messages(id, description, inactive ? undefined : error, external)}
        onChange={(event) => {
          setChoice(event.currentTarget.value);
          onChange?.(event);
        }}
      >
        <option value="" disabled={required}>
          {label}
        </option>
        {options.map((option) => (
          <option key={option.value} value={option.value} disabled={option.disabled}>
            {option.label}
          </option>
        ))}
      </select>
    </Picker>
  );
});

export type NumberInputProps = Field &
  Omit<Native, 'min' | 'max' | 'step' | 'value' | 'defaultValue'> & {
    min?: number;
    max?: number;
    step?: number;
    value?: number | '';
    defaultValue?: number | '';
  };

export const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(props, ref) {
  const { control, frame } = useTextField(props, ref);
  const { min, max, readOnly } = props;
  const [draft, setDraft] = useState(String(props.defaultValue ?? ''));
  useFormReset(control.ref, (el) => setDraft(el.value));
  const raw = props.value ?? draft;
  const step = (direction: 1 | -1) => {
    const el = control.ref.current!;
    const before = el.value;
    if (direction === 1) el.stepUp();
    else el.stepDown();
    if (before !== el.value) el.dispatchEvent(new Event('input', { bubbles: true }));
  };
  const actions = ([-1, 1] as const).map((direction) => {
    const bound = direction === 1 ? max : min;
    const limit = bound != null && raw !== '' && direction * (Number(raw) - bound) >= 0;
    return (
      <button
        key={direction}
        type="button"
        className="box-input__action"
        disabled={frame.inactive || readOnly || limit}
        aria-label={direction === 1 ? 'Увеличить' : 'Уменьшить'}
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => step(direction)}
      >
        <Icon name={direction === 1 ? 'add-circle' : 'minus-circle'} size="3xs" />
      </button>
    );
  });
  return (
    <FieldFrame {...frame} action={actions}>
      <input
        {...control}
        type="number"
        onChange={(event) => {
          setDraft(event.currentTarget.value);
          control.onChange(event);
        }}
      />
    </FieldFrame>
  );
});

export type FileUploadProps = Field &
  Omit<Native, 'value' | 'defaultValue' | 'multiple' | 'readOnly' | 'onClear'> & {
    /** Файл, уже сохранённый на сервере. Его имя не подменяет содержимое FormData. */
    fileName?: string;
    onClear?: () => void;
  };
export const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(function FileUpload(
  {
    size,
    state,
    disabled,
    focus,
    label,
    description,
    error,
    required,
    appearance,
    position,
    className,
    style,
    fileName,
    onClear,
    onChange,
    'aria-describedby': external,
    ...native
  },
  ref,
) {
  const id = useId();
  const node = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => node.current!, []);
  const inactive = disabled || state === 'disabled';
  const [picked, setPicked] = useState<string>();
  useFormReset(node, () => setPicked(undefined));
  const text = picked ?? fileName;
  const clear = () => {
    const input = node.current!;
    input.value = '';
    setPicked('');
    onClear?.();
    input.focus();
  };
  return (
    <Picker
      uid={id}
      {...{ size, state, focus, label, description, error, required, appearance, position, className, style }}
      disabled={inactive}
      text={text}
      start={<Icon name={text ? 'file' : 'upload'} size="3xs" />}
      action={
        !!text &&
        !inactive && (
          <button className="box-input__action" type="button" aria-label="Удалить файл" onClick={clear}>
            <Icon name="close-circle" size="3xs" />
          </button>
        )
      }
    >
      <input
        {...native}
        type="file"
        ref={node}
        disabled={inactive}
        required={required && !(picked == null && fileName)}
        aria-labelledby={native['aria-labelledby'] ?? id + '-label'}
        aria-invalid={(!inactive && !!error) || native['aria-invalid']}
        aria-describedby={
          [
            messages(id, description, inactive ? undefined : error, external),
            picked == null && fileName && id + '-value',
          ]
            .filter(Boolean)
            .join(' ') || undefined
        }
        onChange={(event) => {
          setPicked(event.currentTarget.files?.[0]?.name ?? '');
          onChange?.(event);
        }}
      />
    </Picker>
  );
});

export type SliderProps = Control &
  Omit<Native, 'min' | 'max' | 'step' | 'value' | 'defaultValue' | 'readOnly'> & {
    label: string;
    min?: number;
    max?: number;
    step?: number;
    value?: number;
    defaultValue?: number;
  };
export const Slider = forwardRef<HTMLInputElement, SliderProps>(function Slider(
  {
    label,
    size = 'm',
    state,
    focus,
    disabled,
    min = 0,
    max = 100,
    step = 1,
    value,
    defaultValue,
    onChange,
    className,
    style,
    ...native
  },
  ref,
) {
  const node = useNode(ref);
  const high = Math.max(min, max);
  const increment = Number.isFinite(step) && step > 0 ? step : 1;
  const initial = defaultValue != null && Number.isFinite(defaultValue) ? defaultValue : (min + high) / 2;
  const [draft, setDraft] = useState(initial);
  useFormReset(node, (el) => setDraft(el.valueAsNumber));
  const current = value != null && Number.isFinite(value) ? value : draft;
  const steps = Math.min(Math.round((current - min) / increment), Math.floor((high - min) / increment + 1e-9));
  const progress = high === min ? 0 : Math.max(0, Math.min(1, (steps * increment) / (high - min)));
  const inactive = disabled || state === 'disabled';
  return (
    <span
      className={['box-slider', 'box-field-focus', className].filter(Boolean).join(' ')}
      {...modes(state, inactive)}
      data-size={size}
      data-focus={(focus && !inactive) || undefined}
      style={{ ...style, '--box-slider-progress': progress } as CSSProperties}
    >
      <span className="box-slider__track" aria-hidden="true">
        <span />
      </span>
      <span className="box-slider__thumb" aria-hidden="true" />
      <input
        {...native}
        ref={node}
        type="range"
        aria-label={label}
        disabled={inactive}
        min={min}
        max={high}
        step={increment}
        value={value == null ? undefined : current}
        defaultValue={value == null ? initial : undefined}
        onChange={(event) => {
          setDraft(event.currentTarget.valueAsNumber);
          onChange?.(event);
        }}
      />
    </span>
  );
});

type GroupProps = Control & { label: string; name?: string; required?: boolean; form?: string };
export type SegmentedControlProps = GroupProps & {
  options: readonly Option[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
};

export function SegmentedControl({
  label,
  name,
  required,
  form,
  options,
  value,
  defaultValue,
  onChange,
  size = 'm',
  state,
  focus,
  disabled,
  className,
  style,
}: SegmentedControlProps) {
  const uid = useId();
  const inactive = disabled || state === 'disabled';
  const initial = defaultValue ?? options.find((o) => !o.disabled)?.value;
  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-required={required}
      className={['box-segments', className].filter(Boolean).join(' ')}
      data-size={size}
      {...modes(state, inactive)}
      data-preview={(focus && !inactive) || undefined}
      style={style}
    >
      {options.map((option) => (
        <label
          key={option.value}
          className="box-segments__item box-field-focus"
          {...modes(state, inactive || option.disabled, 'soft')}
        >
          <input
            type="radio"
            name={name ?? uid}
            form={form}
            required={required}
            disabled={inactive || option.disabled}
            value={option.value}
            checked={value == null ? undefined : value === option.value}
            defaultChecked={value == null ? initial === option.value : undefined}
            onChange={() => onChange?.(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}

export type RatingProps = GroupProps & { value?: number; defaultValue?: number; onChange?: (value: number) => void };
export function Rating({
  label,
  name,
  required,
  form,
  value,
  defaultValue = 0,
  onChange,
  size = 'm',
  state,
  focus,
  disabled,
  className,
  style,
}: RatingProps) {
  const uid = useId();
  const inactive = disabled || state === 'disabled';
  return (
    <div
      role="radiogroup"
      aria-label={label}
      aria-required={required}
      className={['box-rating', className].filter(Boolean).join(' ')}
      data-size={size}
      {...modes(state, inactive)}
      data-preview={(focus && !inactive) || undefined}
      style={style}
    >
      {[1, 2, 3, 4, 5].map((star) => (
        <label key={star} className="box-rating__star box-field-focus">
          <input
            type="radio"
            aria-label={star + ' из 5'}
            name={name ?? uid}
            form={form}
            required={required}
            disabled={inactive}
            value={star}
            checked={value == null ? undefined : value === star}
            defaultChecked={value == null ? defaultValue === star : undefined}
            onChange={() => onChange?.(star)}
          />
          <Icon name="star" size={{ l: 'xs', m: '2xs', s: '3xs' }[size] as 'xs' | '2xs' | '3xs'} />
        </label>
      ))}
    </div>
  );
}

export type PinInputProps = Omit<Field, 'position'> &
  Omit<Native, 'value' | 'defaultValue' | 'maxLength' | 'minLength' | 'pattern' | 'onChange' | 'inputMode'> & {
    length?: 4 | 6;
    masked?: boolean;
    value?: string;
    defaultValue?: string;
    onChange?: (value: string) => void;
  };

// Один нативный input сохраняет обычное поведение вставки, автозаполнения, стрелок и формы.
export const PinInput = forwardRef<HTMLInputElement, PinInputProps>(function PinInput(
  {
    label,
    size = 'm',
    appearance = 'solid',
    state,
    focus,
    disabled,
    required,
    description,
    error,
    value,
    defaultValue = '',
    length = 4,
    masked = false,
    onChange,
    className,
    style,
    onSelect,
    onPaste,
    'aria-describedby': external,
    ...native
  },
  ref,
) {
  const uid = useId();
  const node = useNode(ref);
  const inactive = disabled || state === 'disabled';
  const invalid = inactive ? undefined : error;
  const clean = (v: string) => v.replace(/\D/g, '').slice(0, length);
  const [draft, setDraft] = useState(defaultValue);
  const [cursor, setCursor] = useState(0);
  const [focused, setFocused] = useState(false);
  const text = clean(value ?? draft);
  useFormReset(node, () => {
    setDraft(defaultValue);
    setCursor(0);
  });
  const update = (raw: string, position: number) => {
    const next = clean(raw);
    setDraft(next);
    setCursor(Math.min(position, next.length));
    if (next !== text) onChange?.(next);
  };
  return (
    <div
      className={['box-input', 'box-input--' + size, 'box-pin', className].filter(Boolean).join(' ')}
      style={style}
      {...modes(state, inactive, 'outline')}
      data-status="negative"
    >
      <div className="box-pin__cells" {...modes(state, inactive, appearance)} data-invalid={!!invalid || undefined}>
        {Array.from({ length }, (_, index) => {
          const active = index === Math.min(cursor, length - 1);
          return (
            <span
              key={index}
              aria-hidden="true"
              className="box-pin__cell box-field-focus"
              data-active={active || undefined}
              data-focus={(focus && !focused && !inactive && index === Math.min(text.length, length - 1)) || undefined}
            >
              {text[index] && (masked ? '•' : text[index])}
            </span>
          );
        })}
        <input
          {...native}
          ref={node}
          type={masked ? 'password' : 'text'}
          inputMode="numeric"
          autoComplete={native.autoComplete ?? 'one-time-code'}
          pattern={'[0-9]{' + length + '}'}
          maxLength={length}
          required={required}
          disabled={inactive}
          aria-label={label}
          aria-invalid={!!invalid || native['aria-invalid']}
          aria-describedby={messages(uid, description, invalid, external)}
          value={text}
          onFocus={(event) => {
            setFocused(true);
            setCursor(event.currentTarget.selectionStart ?? text.length);
            native.onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            native.onBlur?.(event);
          }}
          onSelect={(event) => {
            setCursor(event.currentTarget.selectionStart ?? 0);
            onSelect?.(event);
          }}
          onChange={(event) => {
            const el = event.currentTarget;
            update(el.value, clean(el.value.slice(0, el.selectionStart ?? el.value.length)).length);
          }}
          onPaste={(event) => {
            onPaste?.(event);
            if (event.defaultPrevented || native.readOnly) return;
            const digits = clean(event.clipboardData.getData('text'));
            event.preventDefault();
            if (!digits) return;
            const el = event.currentTarget;
            const start = digits.length === length ? 0 : (el.selectionStart ?? 0);
            const end = digits.length === length ? length : (el.selectionEnd ?? start);
            update(text.slice(0, start) + digits + text.slice(end), start + digits.length);
            queueMicrotask(() => el.setSelectionRange(start + digits.length, start + digits.length));
          }}
          onClick={(event) => {
            native.onClick?.(event);
            if (event.defaultPrevented || !event.detail) return;
            const el = event.currentTarget;
            const rect = el.getBoundingClientRect();
            const index = Math.max(
              0,
              Math.min(text.length, Math.floor(((event.clientX - rect.left) / rect.width) * length)),
            );
            el.setSelectionRange(index, index + 1);
            setCursor(index);
          }}
        />
      </div>
      <Details id={uid} description={description} error={invalid} />
    </div>
  );
});
