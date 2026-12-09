import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import type { SysAppearanceMode, SysPositionMode, SysStateMode, SysStatusMode } from '@box-ui/tokens';

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(' ');

/** The control families of the Figma `❖ Appearance` collection. */
export type ControlFamily = 'accent' | 'status' | 'static' | 'neutral';

/** Modes of `❖ Appearance`. */
export type ControlAppearance = SysAppearanceMode;

/** Modes of `❖ Status`. */
export type StatusTone = SysStatusMode;

/** Modes of `❖ State`. */
export type ControlState = SysStateMode;

/**
 * Modes of `❖ Position`: where the element sits in a group of touching
 * elements. The corners at the group's edge keep the full rounding, the inner
 * ones none. `single` — not in a group.
 */
export type ControlPosition = SysPositionMode;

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
  /** Figma Width = Fill: the button takes the width of its container, the label is cut to fit. */
  fullWidth?: boolean;
  /** Figma Sublabel: a muted second line under the label. */
  sublabel?: ReactNode;
  /** Figma Text Justify: where the content sits in a button wider than it, and how Label and Sublabel line up. Default `center`. */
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
