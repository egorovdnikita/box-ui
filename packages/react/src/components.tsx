import {
  forwardRef,
  useId,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ElementType,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');

/** Spacing scale from the Responsive collection — `spacing/base/*`. */
export type SpaceToken = 'min' | '4xs' | '3xs' | '2xs' | 'xs' | 's' | 'm' | 'l' | 'xl' | '2xl' | '3xl' | '4xl' | 'max';
const space = (token: SpaceToken) => `var(--spacing-${token})`;

/**
 * The control families of the Figma `Controls · Appearance` collection, plus
 * `ghost`, which lives in `Controls · State` on its own.
 */
export type ControlFamily = 'accent' | 'status' | 'static' | 'neutral' | 'ghost';

/** Modes of `Controls · Appearance`. */
export type ControlAppearance = 'solid' | 'soft' | 'outline';

/** Modes of `System · Status`. */
export type StatusTone = 'positive' | 'warning' | 'negative' | 'information';

/** Modes of `Controls · State`. */
export type ControlState = 'default' | 'hover' | 'active' | 'disabled';

/**
 * Modes of `System · Position`: where the element sits in a group of touching
 * elements. The corners at the group's edge keep the full rounding, the inner
 * ones none. `single` — not in a group.
 */
export type ControlPosition = 'single' | 'row-first' | 'row-last' | 'column-first' | 'column-last' | 'middle';

/**
 * The attributes a control needs for its tokens to resolve on the element.
 *
 * `data-state` is not decoration: a custom property is substituted where it is
 * declared, so a control that set only `data-appearance` would read a
 * `--control-*` State value its ancestor had already resolved under the ancestor's
 * appearance. Re-declaring the State layer here puts the substitution back on
 * this element, and the :hover / :active / :disabled rules in `controls.css`
 * out-specify it when the control is actually interacted with.
 *
 * `data-box-control` is what opts into those rules.
 */
function controlAttributes(
  family: ControlFamily,
  appearance: ControlAppearance,
  state: ControlState,
  status?: StatusTone,
) {
  return {
    'data-box-control': '',
    'data-appearance': appearance,
    'data-state': state,
    'data-status': family === 'status' ? (status ?? 'positive') : undefined,
  };
}

// --- Text --------------------------------------------------------------------

export type TextVariant =
  | 'display-l'
  | 'display-m'
  | 'display-s'
  | 'h1'
  | 'h2'
  | 'h3'
  | 'h4'
  | 'h5'
  | 'body-l'
  | 'body-m'
  | 'caption-l'
  | 'caption-m';

export type TextTone = 'primary' | 'secondary' | 'tertiary' | 'disabled' | 'accent' | StatusTone;

const STATUS_TONES: StatusTone[] = ['positive', 'warning', 'negative', 'information'];
const isStatusTone = (tone: TextTone): tone is StatusTone => (STATUS_TONES as TextTone[]).includes(tone);

const DEFAULT_TAG: Record<TextVariant, ElementType> = {
  'display-l': 'h1',
  'display-m': 'h1',
  'display-s': 'h1',
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  'body-l': 'p',
  'body-m': 'p',
  'caption-l': 'span',
  'caption-m': 'span',
};

export interface TextProps extends HTMLAttributes<HTMLElement> {
  variant?: TextVariant;
  tone?: TextTone;
  as?: ElementType;
  children?: ReactNode;
}

/** Type ramp from the Responsive collection — the same token pair resizes on the XS and SM breakpoints. */
export function Text({ variant = 'body-m', tone = 'primary', as, className, children, ...rest }: TextProps) {
  const Tag = as ?? DEFAULT_TAG[variant];
  const status = isStatusTone(tone);
  return (
    <Tag
      className={cx(
        'box-text',
        `box-text--${variant}`,
        status ? 'box-text--status' : tone !== 'primary' && `box-text--${tone}`,
        className,
      )}
      data-status={status ? tone : undefined}
      {...rest}
    >
      {children}
    </Tag>
  );
}

// --- Stack -------------------------------------------------------------------

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  direction?: 'row' | 'column';
  gap?: SpaceToken;
  align?: CSSProperties['alignItems'];
  justify?: CSSProperties['justifyContent'];
  wrap?: boolean;
  children?: ReactNode;
}

export function Stack({
  direction = 'column',
  gap = 'xs',
  align,
  justify,
  wrap,
  className,
  style,
  children,
  ...rest
}: StackProps) {
  return (
    <div
      className={cx('box-stack', `box-stack--${direction}`, className)}
      style={{
        gap: space(gap),
        alignItems: align,
        justifyContent: justify,
        flexWrap: wrap ? 'wrap' : undefined,
        ...style,
      }}
      {...rest}
    >
      {children}
    </div>
  );
}

// --- Card --------------------------------------------------------------------

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'raised' | 'flat' | 'outline';
  padding?: SpaceToken;
  children?: ReactNode;
}

export function Card({ variant = 'raised', padding, className, style, children, ...rest }: CardProps) {
  return (
    <div
      className={cx('box-card', variant !== 'raised' && `box-card--${variant}`, className)}
      style={{ padding: padding && space(padding), ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}

// --- Button ------------------------------------------------------------------

/** Figma variant sizes XXS … XXL. The height, padding, corners and type come from the Responsive tokens, so they change with the breakpoint. Default XXL, as in Figma. */
export type ButtonSize = 'xxs' | 'xs' | 's' | 'm' | 'l' | 'xl' | 'xxl';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Figma Type variant: Priority (`accent`), Status, Static or Neutral. */
  family?: ControlFamily;
  appearance?: ControlAppearance;
  /** Which sentiment, when `family` is `status`. */
  status?: StatusTone;
  /**
   * Pins the control to one State mode. Normally left alone — `controls.css`
   * drives it from :hover / :active / :disabled. Set it to document every
   * state side by side.
   */
  state?: ControlState;
  size?: ButtonSize;
  /** Figma mode ❖ Position: the place in a group of buttons, for the corners. */
  position?: ControlPosition;
  /** Figma Loading: a spinner over the content; the button keeps its width and is busy. */
  loading?: boolean;
  /** Figma Full Width: the button takes the width of its container; icons stay next to the text, the group lines up by `textJustify`, the label is cut to fit. */
  fullWidth?: boolean;
  /** Figma Sublabel: a muted second line under the label. */
  sublabel?: ReactNode;
  /** Figma Text Justify: how Label and Sublabel line up. Default `center`. */
  textJustify?: 'left' | 'center' | 'right';
  /** Figma Text Wrap: Label and Sublabel wrap instead of being cut; the button grows from its size. */
  textWrap?: boolean;
  startIcon?: ReactNode;
  endIcon?: ReactNode;
}

/**
 * Shared by Button and IconButton. `iconOnly` is not public: a button with only
 * an icon is IconButton, which requires the accessible name — through Button it
 * could be left without one, since the label is not rendered.
 */
const ButtonBase = forwardRef<HTMLButtonElement, ButtonProps & { iconOnly?: boolean }>(function ButtonBase(
  {
    family = 'accent',
    appearance = 'solid',
    status = 'positive',
    state = 'default',
    size = 'xxl',
    position,
    iconOnly,
    loading,
    fullWidth,
    sublabel,
    textJustify = 'center',
    textWrap,
    startIcon,
    endIcon,
    className,
    children,
    type = 'button',
    onClick,
    ...rest
  },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cx(
        'box-button',
        `box-control--${family}`,
        `box-button--${size}`,
        iconOnly && 'box-button--icon-only',
        !iconOnly && startIcon != null && 'box-button--start-icon',
        !iconOnly && endIcon != null && 'box-button--end-icon',
        loading && 'box-button--loading',
        fullWidth && 'box-button--full-width',
        textJustify !== 'center' && `box-button--justify-${textJustify}`,
        textWrap && 'box-button--wrap',
        className,
      )}
      {...controlAttributes(family, appearance, state, status)}
      data-position={position}
      aria-busy={loading || undefined}
      {...rest}
      // While loading the button stays focusable but does nothing: no second submit.
      onClick={loading ? (event) => event.preventDefault() : onClick}
    >
      {loading && <span className="box-button__spinner" aria-hidden="true" />}
      {startIcon}
      {!iconOnly && (
        <span className="box-button__text">
          <span className="box-button__label">{children}</span>
          {sublabel != null && sublabel !== false && <span className="box-button__sublabel">{sublabel}</span>}
        </span>
      )}
      {endIcon}
    </button>
  );
});

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(props, ref) {
  return <ButtonBase ref={ref} {...props} />;
});
Button.displayName = 'Button';

// --- Icon Button -------------------------------------------------------------

/**
 * Figma Icon Button: a button with one icon and no label, in its own
 * component sets (Icon Button/Priority, Status, Static, Neutral) — so no Full
 * width, Sublabel or icon placement. Square by default — the height comes from
 * the size token, and a width set in layout wins, as in Figma. The accessible
 * name is required.
 */
export interface IconButtonProps extends Omit<
  ButtonProps,
  'fullWidth' | 'sublabel' | 'textJustify' | 'textWrap' | 'startIcon' | 'endIcon' | 'children'
> {
  icon: ReactNode;
  'aria-label': string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton({ icon, ...rest }, ref) {
  return <ButtonBase ref={ref} {...rest} iconOnly startIcon={icon} />;
});
IconButton.displayName = 'IconButton';

// --- Badge -------------------------------------------------------------------

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  family?: ControlFamily;
  appearance?: ControlAppearance;
  status?: StatusTone;
  state?: ControlState;
  children?: ReactNode;
}

export function Badge({
  family = 'neutral',
  appearance = 'soft',
  status,
  state = 'default',
  className,
  children,
  ...rest
}: BadgeProps) {
  return (
    <span
      className={cx('box-badge', `box-control--${family}`, className)}
      {...controlAttributes(family, appearance, state, status)}
      {...rest}
    >
      {children}
    </span>
  );
}

// --- Input -------------------------------------------------------------------

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hint, error, id, className, 'aria-describedby': describedBy, ...rest },
  ref,
) {
  // useId, not the label text: two fields labelled alike ("Email" in two forms)
  // got the same id, and the second label focused the first field.
  const autoId = useId();
  const inputId = id ?? `box-input${autoId}`;
  const message = error ?? hint;
  // The hint or error is read out with the field, not only shown under it.
  const messageId = message ? `${inputId}-message` : undefined;
  const describedByIds = [describedBy, messageId].filter(Boolean).join(' ') || undefined;

  return (
    <div className="box-field" data-status={error ? 'negative' : undefined}>
      {label && (
        <label className="box-field__label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <input
        ref={ref}
        id={inputId}
        className={cx('box-input', className)}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedByIds}
        {...rest}
      />
      {message && (
        <span id={messageId} className={cx('box-field__hint', error && 'box-field__hint--error')}>
          {message}
        </span>
      )}
    </div>
  );
});
Input.displayName = 'Input';
