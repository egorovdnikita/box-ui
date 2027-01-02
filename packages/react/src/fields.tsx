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
import { IconButton, type ControlAppearance, type ControlPosition, type ControlState } from './components';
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
  placeholder?: string;
  start?: ReactNode;
  end?: ReactNode;
  action?: ReactNode;
};

// Нативный select занимает всю область выбора. Кнопка очистки расположена поверх, отдельно от label.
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
  placeholder,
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
            {(text || placeholder) && (
              <span
                id={uid + '-value'}
                className="box-picker__value"
                data-placeholder={!text || undefined}
                aria-hidden="true"
              >
                {text || placeholder}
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
    options: readonly (Option & { group?: string })[];
    placeholder?: string;
    clearable?: boolean;
    startIcon?: ReactNode;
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
    placeholder,
    clearable,
    startIcon,
    value,
    defaultValue = '',
    onChange,
    'aria-describedby': external,
    ...native
  },
  ref,
) {
  const id = useId();
  const node = useRef<HTMLSelectElement>(null);
  useImperativeHandle(ref, () => node.current!, []);
  const inactive = disabled || state === 'disabled';
  const [choice, setChoice] = useState(defaultValue);
  useFormReset(node, (el) => setChoice(el.value));
  const selected = options.find((option) => option.value === (value ?? choice));
  const arrow = <Icon name="alt-arrow-down" size="3xs" />;
  const canClear = clearable && !inactive && !!selected;
  const groups = new Map<string, ReactNode[]>();
  for (const option of options) {
    const key = option.group ?? '';
    const items = groups.get(key) ?? [];
    items.push(
      <option key={option.value} value={option.value} disabled={option.disabled}>
        {option.label}
      </option>,
    );
    groups.set(key, items);
  }
  const clear = () => {
    const select = node.current!;
    select.focus();
    select.value = '';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  };
  return (
    <Picker
      uid={id}
      {...{ size, state, focus, label, description, error, required, appearance, position, className, style }}
      disabled={inactive}
      text={selected?.label}
      start={startIcon}
      placeholder={placeholder}
      end={!canClear && arrow}
      action={
        canClear && (
          <>
            <button type="button" className="box-input__action" aria-label="Очистить выбор" onClick={clear}>
              <Icon name="close-circle" iconStyle="bold" size="3xs" />
            </button>
            <span className="box-input__icon">{arrow}</span>
          </>
        )
      }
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
          {placeholder || label}
        </option>
        {Array.from(groups, ([label, items]) =>
          label ? (
            <optgroup key={label} label={label}>
              {items}
            </optgroup>
          ) : (
            items
          ),
        )}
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
  // Последний допустимый шаг может оказаться ниже max, например 0,3 при max=0,35 и step=0,1.
  const increment = props.step && props.step > 0 ? props.step : 1;
  const base = min ?? Number(props.defaultValue ?? props.value ?? 0);
  const atLimit = (value: number, direction: 1 | -1) => {
    if (direction === -1) return min != null && value <= min;
    if (max == null) return false;
    const last = Math.floor((max - base) / increment + 1e-9);
    return (value - base) / increment >= last - 1e-9;
  };
  const step = (direction: 1 | -1) => {
    const el = control.ref.current!;
    const before = el.value;
    if (direction === 1) el.stepUp();
    else el.stepDown();
    if (before !== el.value) {
      if (atLimit(el.valueAsNumber, direction)) el.focus();
      el.dispatchEvent(new Event('input', { bubbles: true }));
    }
  };
  const button = (direction: 1 | -1) => {
    const limit = raw !== '' && atLimit(Number(raw), direction);
    const disabled = frame.inactive || readOnly || limit;
    return (
      <IconButton
        family="neutral"
        appearance="solid"
        size={frame.size === 'l' ? 'xl' : frame.size === 'm' ? 'l' : 'm'}
        position={direction === 1 ? 'row-last' : 'row-first'}
        state={disabled ? 'disabled' : frame.state}
        disabled={disabled}
        aria-label={direction === 1 ? 'Увеличить' : 'Уменьшить'}
        icon={<Icon name={direction === 1 ? 'add' : 'minus'} iconStyle="bold" />}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => step(direction)}
      />
    );
  };
  const { className, style, position, ...center } = frame;
  return (
    <div
      role="group"
      aria-labelledby={frame.id + '-label'}
      className={['box-number', className].filter(Boolean).join(' ')}
      style={style}
      data-position={position}
      data-size={frame.size}
    >
      {button(-1)}
      <FieldFrame {...center} position="middle" className={undefined} style={undefined}>
        <input
          {...control}
          type="number"
          onChange={(event) => {
            setDraft(event.currentTarget.value);
            control.onChange(event);
          }}
        />
      </FieldFrame>
      {button(1)}
    </div>
  );
});

export type FileUploadProps = Field &
  Omit<Native, 'value' | 'defaultValue' | 'readOnly' | 'onClear'> & {
    /** Файл на сервере. Его имя не подменяет содержимое FormData. */
    fileName?: string;
    maxFiles?: number;
    /** Максимальный размер одного файла в байтах. */
    maxFileSize?: number;
    onFilesChange?: (files: readonly File[]) => void;
    onClear?: () => void;
  };

function accepts(file: File, accept: string) {
  const rules = accept
    .toLowerCase()
    .split(',')
    .map((rule) => rule.trim())
    .filter(Boolean);
  return (
    !rules.length ||
    rules.some((rule) => {
      if (rule === '*/*') return true;
      if (rule.startsWith('.')) return file.name.toLowerCase().endsWith(rule);
      if (rule.endsWith('/*')) return file.type.toLowerCase().startsWith(rule.slice(0, -1));
      return file.type.toLowerCase() === rule;
    })
  );
}

// Обновляем и встроенный FileList, чтобы FormData всегда совпадала со списком на экране.
function setFiles(input: HTMLInputElement, files: readonly File[]) {
  input.value = '';
  if (!files.length) return;
  const transfer = new DataTransfer();
  files.forEach((file) => transfer.items.add(file));
  input.files = transfer.files;
}

export const FileUpload = forwardRef<HTMLInputElement, FileUploadProps>(function FileUpload(
  {
    size = 'm',
    state,
    disabled,
    focus,
    label,
    description = 'Перетащите файлы сюда или нажмите для выбора',
    error,
    required,
    appearance = 'outline',
    position = 'single',
    className,
    style,
    fileName,
    onClear,
    onChange,
    onFilesChange,
    accept = '',
    multiple = false,
    maxFiles,
    maxFileSize,
    'aria-describedby': external,
    ...native
  },
  ref,
) {
  const id = useId();
  const node = useNode(ref);
  const inactive = disabled || state === 'disabled';
  const [files, setLocal] = useState<File[]>([]);
  const [removed, setRemoved] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [rejection, setRejection] = useState('');
  const previous = removed ? undefined : fileName;
  const invalid = inactive ? undefined : error || rejection;
  const count = files.length + Number(!!previous);
  const limit = multiple ? Math.max(1, Math.floor(maxFiles ?? Infinity)) : 1;
  useFormReset(node, () => {
    setLocal([]);
    setRejection('');
    setRemoved(false);
    setDragging(false);
  });
  const remove = (index?: number) => {
    const clear = index == null;
    const removePrevious = clear || index === -1;
    const next = clear ? [] : files.filter((_, i) => i !== index);
    const el = node.current!;
    setFiles(el, next);
    setLocal(next);
    setRejection('');
    if (removePrevious) setRemoved(true);
    if (!next.length && (!previous || removePrevious)) onClear?.();
    onFilesChange?.(next);
    el.focus();
  };
  const item = (name: string, index: number) => (
    <li key={index} className="box-upload__item">
      <Icon name="file" iconStyle="bold" size="3xs" />
      <span title={name}>{name}</span>
      {!inactive && (
        <button
          type="button"
          className="box-input__action"
          aria-label={count === 1 ? 'Удалить файл' : 'Удалить файл ' + name}
          onClick={() => remove(index)}
        >
          <Icon name="close-circle" iconStyle="bold" size="3xs" />
        </button>
      )}
    </li>
  );
  return (
    <div
      className={['box-input', 'box-upload', className].filter(Boolean).join(' ')}
      {...modes(state, inactive, 'outline')}
      data-status="negative"
      data-position={position}
      data-size={size}
      style={style}
    >
      <label
        className="box-upload__drop box-field-focus"
        {...modes(state, inactive, appearance)}
        data-focus={(focus && !inactive) || undefined}
        data-dragging={(dragging && !inactive) || undefined}
        data-invalid={!!invalid || undefined}
        onDragOver={(event) => {
          event.preventDefault();
          if (inactive) return;
          event.dataTransfer.dropEffect = 'copy';
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (inactive || !event.dataTransfer.files.length) return;
          const input = node.current!;
          setFiles(input, Array.from(event.dataTransfer.files));
          input.dispatchEvent(new Event('change', { bubbles: true }));
        }}
      >
        <Icon name="upload" iconStyle="bold" size={size === 'l' ? 's' : size === 'm' ? 'xs' : '2xs'} />
        <span className="box-upload__label" id={id + '-label'}>
          {label}
          {required && <span aria-hidden="true"> *</span>}
        </span>
        {description && (
          <span id={id + '-description'} className="box-input__description">
            {description}
          </span>
        )}
        <input
          {...native}
          ref={node}
          type="file"
          multiple={multiple}
          accept={accept}
          disabled={inactive}
          required={required && !previous}
          aria-labelledby={native['aria-labelledby'] ?? id + '-label'}
          aria-invalid={!!invalid || native['aria-invalid']}
          aria-describedby={
            [messages(id, description, invalid, external), count > 0 && id + '-files'].filter(Boolean).join(' ') ||
            undefined
          }
          onChange={(event) => {
            const el = event.currentTarget;
            const incoming = Array.from(el.files ?? []);
            if (!incoming.length) {
              setFiles(el, files);
              return;
            }
            const next = multiple ? [...files, ...incoming] : incoming;
            const reason =
              next.length + Number(multiple && !!previous) > limit
                ? 'Максимум файлов — ' + limit
                : incoming.some((file) => !accepts(file, accept))
                  ? 'Допустимые форматы — ' + accept
                  : maxFileSize != null && incoming.some((file) => file.size > maxFileSize)
                    ? 'Максимальный размер файла — ' + maxFileSize.toLocaleString('ru-RU') + ' байт'
                    : '';
            setRejection(reason);
            if (reason) {
              setFiles(el, files);
              return;
            }
            if (!multiple) setRemoved(true);
            if (files.length && multiple) setFiles(el, next);
            setLocal(next);
            onFilesChange?.(next);
            onChange?.(event);
          }}
        />
      </label>
      {invalid && (
        <span className="box-input__error" id={id + '-error'} role="alert">
          {invalid}
        </span>
      )}
      {!!count && (
        <ul id={id + '-files'} className="box-upload__list" aria-label="Выбранные файлы">
          {previous && item(previous, -1)}
          {files.map((file, index) => item(file.name, index))}
        </ul>
      )}
      {count > 1 && !inactive && (
        <button type="button" className="box-upload__clear box-field-focus" onClick={() => remove()}>
          Очистить все
        </button>
      )}
    </div>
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
export type SegmentTone = 'neutral' | 'white' | 'accent';
export type SegmentedControlProps = GroupProps & {
  options: readonly (Option & { tone?: SegmentTone })[];
  tone?: SegmentTone;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
};

export type SegmentedControlItemProps = Control & {
  label: string;
  name: string;
  value: string;
  tone?: SegmentTone;
  form?: string;
  required?: boolean;
  checked?: boolean;
  defaultChecked?: boolean;
  onChange?: (value: string) => void;
};

export const SegmentedControlItem = forwardRef<HTMLInputElement, SegmentedControlItemProps>(
  function SegmentedControlItem(
    {
      label,
      name,
      value,
      tone = 'neutral',
      form,
      required,
      checked,
      defaultChecked,
      onChange,
      size = 'm',
      state,
      focus,
      disabled,
      className,
      style,
    },
    ref,
  ) {
    const inactive = disabled || state === 'disabled';
    return (
      <label
        data-size={size}
        data-tone={tone}
        data-focus={(focus && !inactive) || undefined}
        className={['box-segments__item', 'box-field-focus', className].filter(Boolean).join(' ')}
        style={style}
        {...modes(state, inactive, tone === 'accent' ? 'soft' : 'solid')}
      >
        <input
          ref={ref}
          type="radio"
          name={name}
          form={form}
          required={required}
          disabled={inactive}
          value={value}
          checked={checked}
          defaultChecked={defaultChecked}
          onChange={() => onChange?.(value)}
        />
        <span>{label}</span>
      </label>
    );
  },
);

export function SegmentedControl({
  label,
  tone,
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
        <SegmentedControlItem
          key={option.value}
          label={option.label}
          name={name ?? uid}
          form={form}
          required={required}
          disabled={inactive || option.disabled}
          value={option.value}
          size={size}
          state={state}
          tone={option.tone ?? tone}
          checked={value == null ? undefined : value === option.value}
          defaultChecked={value == null ? initial === option.value : undefined}
          onChange={onChange}
        />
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
      <label className="box-pin__cells" data-invalid={!!invalid || undefined}>
        {Array.from({ length }, (_, index) => {
          const active = index === Math.min(cursor, length - 1);
          return (
            <span
              key={index}
              aria-hidden="true"
              className="box-pin__cell box-field-focus"
              {...modes(
                inactive ? 'disabled' : index === Math.min(text.length, length - 1) ? state : 'default',
                inactive,
                appearance,
              )}
              onClick={(event) => {
                if (inactive) return;
                event.preventDefault();
                const el = node.current!;
                const pos = Math.min(index, text.length);
                el.focus();
                el.setSelectionRange(pos, pos + 1);
                setCursor(pos);
              }}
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
        />
      </label>
      <Details id={uid} description={description} error={invalid} />
    </div>
  );
});
