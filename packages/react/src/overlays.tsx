import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useEffect,
  type ReactNode,
  type MouseEvent,
  type KeyboardEvent,
} from 'react';
import { Button } from './components';
import { CloseButton, FeedbackIcon, feedbackAttributes, feedbackButton, type FeedbackProps } from './feedback';
import './overlays.css';

type OverlayText = { title: string; description?: string; children?: ReactNode };
type ModalProps = OverlayText & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  actionLabel?: string;
  /** Вызовите event.preventDefault(), если после проверки данных окно должно остаться открытым. */
  onAction?: (event: MouseEvent<HTMLButtonElement>) => void;
};
export type DialogProps = ModalProps & { size?: 'l' | 'm' | 's'; cancelLabel?: string };
export type DrawerProps = ModalProps & { side?: 'left' | 'right' };

function Modal({
  title,
  description,
  children,
  open,
  onOpenChange,
  size = 'm',
  side,
  actionLabel,
  cancelLabel,
  onAction,
}: DialogProps & { side?: DrawerProps['side'] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();
  useLayoutEffect(() => {
    const node = dialog.current!;
    if (!open) return;
    const previous = node.ownerDocument.activeElement;
    node.showModal();
    return () => {
      node.close();
      if (previous instanceof HTMLElement && previous.isConnected && previous !== node.ownerDocument.body)
        previous.focus({ preventScroll: true });
    };
  }, [open]);
  function dismiss() {
    onOpenChange(false);
  }
  return (
    <dialog
      className={side ? 'box-overlay box-drawer' : 'box-overlay box-dialog'}
      data-size={side ? undefined : size}
      data-side={side}
      ref={dialog}
      aria-labelledby={id}
      aria-describedby={description ? id + '-description' : undefined}
      onKeyDown={(event) => {
        if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing) return;
        // Вложенную подсказку или popover закрывает её собственный обработчик.
        if (event.currentTarget.querySelector(':popover-open, [role="tooltip"]')) return;
        event.preventDefault();
        event.stopPropagation();
        // Один путь закрытия для пользовательского и программного Escape.
        const node = event.currentTarget;
        if (typeof node.requestClose === 'function') node.requestClose();
        else dismiss();
      }}
      onCancel={(e) => {
        e.preventDefault();
        dismiss();
      }}
      onClose={(e) => {
        if (open && !e.currentTarget.open) dismiss();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) dismiss();
      }}
    >
      <div className="box-overlay__body">
        <div className="box-overlay__header">
          <h2 id={id} className="box-overlay__title">
            {title}
          </h2>
          <CloseButton onClick={dismiss} />
        </div>
        <div className="box-overlay__content">
          {description && (
            <p id={id + '-description'} className="box-overlay__description">
              {description}
            </p>
          )}
          {children}
        </div>
        {(actionLabel || cancelLabel) && (
          <div className="box-overlay__actions">
            {cancelLabel && (
              <Button size="l" family="neutral" appearance="soft" onClick={dismiss}>
                {cancelLabel}
              </Button>
            )}
            {actionLabel && (
              <Button
                size="l"
                fullWidth={!!side}
                onClick={(e) => {
                  onAction?.(e);
                  if (!e.defaultPrevented) dismiss();
                }}
              >
                {actionLabel}
              </Button>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
export function Dialog(props: DialogProps) {
  return <Modal {...props} />;
}
export function Drawer({ side = 'right', ...props }: DrawerProps) {
  return <Modal {...props} side={side} />;
}

export type PopoverProps = OverlayText & {
  size?: 'm' | 's';
  triggerLabel: string;
  placement?: 'top' | 'bottom';
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
};
export function Popover({
  title,
  description,
  triggerLabel,
  size = 'm',
  children,
  placement = 'top',
  defaultOpen = false,
  onOpenChange,
}: PopoverProps) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(defaultOpen);
  function closeOnEscape(event: KeyboardEvent<HTMLElement>) {
    if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing) return;
    const node = panel.current!;
    if (!node.matches(':popover-open')) return;
    event.preventDefault();
    event.stopPropagation();
    node.hidePopover();
    trigger.current?.focus({ preventScroll: true });
  }
  useLayoutEffect(() => {
    const node = panel.current!;
    if (defaultOpen) node.showPopover();
    return () => {
      if (node.matches(':popover-open')) node.hidePopover();
    };
  }, [defaultOpen]);
  useLayoutEffect(() => {
    const node = panel.current!;
    const button = trigger.current!;
    if (!expanded) return;
    function position() {
      const rect = button.getBoundingClientRect();
      const { width, height } = node.getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(node).getPropertyValue('--spacing-3xs'));
      const above = rect.top - gap - height;
      const below = rect.bottom + gap;
      const fitsBelow = below + height <= window.innerHeight - gap;
      const top = placement === 'top' ? above >= gap || !fitsBelow : !fitsBelow && above >= gap;
      const left = rect.left + (rect.width - width) / 2;
      node.style.left = Math.max(gap, Math.min(left, window.innerWidth - width - gap)) + 'px';
      node.style.top = Math.max(gap, Math.min(top ? above : below, window.innerHeight - height - gap)) + 'px';
    }
    position();
    const observer = new ResizeObserver(position);
    observer.observe(node);
    observer.observe(button);
    window.addEventListener('resize', position);
    window.addEventListener('scroll', position, true);
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', position);
      window.removeEventListener('scroll', position, true);
    };
  }, [expanded, placement]);
  return (
    <>
      <Button
        family="neutral"
        appearance="solid"
        size="s"
        popoverTarget={id}
        onKeyDown={closeOnEscape}
        ref={trigger}
        aria-controls={id}
        aria-expanded={expanded}
      >
        {triggerLabel}
      </Button>
      <div
        id={id}
        className="box-overlay box-popover"
        data-size={size}
        role="group"
        aria-labelledby={id + '-title'}
        popover="auto"
        onKeyDown={closeOnEscape}
        ref={panel}
        onToggle={(e) => {
          const next = e.currentTarget.matches(':popover-open');
          setExpanded(next);
          onOpenChange?.(next);
        }}
      >
        <h2 id={id + '-title'} className="box-overlay__title">
          {title}
        </h2>
        {description && <p className="box-overlay__description">{description}</p>}
        {children}
      </div>
    </>
  );
}

export interface ToastProps extends FeedbackProps {
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  dismissible?: boolean;
  onDismiss?: () => void;
  /** Автозакрытие в миллисекундах. Ноль оставляет уведомление видимым. */
  duration?: number;
}
export function Toast({
  status = 'neutral',
  appearance = 'soft',
  showIcon = true,
  description,
  actionLabel,
  onAction,
  dismissible = true,
  duration = 0,
  onDismiss,
}: ToastProps) {
  const [visible, setVisible] = useState(true);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const paused = hover || focus;
  const onColor = status !== 'neutral' && appearance === 'solid';
  function dismiss() {
    setVisible(false);
    onDismiss?.();
  }
  useEffect(() => {
    if (!visible || paused || !Number.isFinite(duration) || duration <= 0) return;
    const timer = window.setTimeout(() => {
      setVisible(false);
      onDismiss?.();
    }, duration);
    return () => window.clearTimeout(timer);
  }, [duration, paused, visible, onDismiss]);
  if (!visible) return null;
  return (
    <div
      className="box-overlay box-toast box-feedback"
      {...feedbackAttributes(status, appearance)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setFocus(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
      }}
    >
      {showIcon && <FeedbackIcon status={status} />}
      <span role="status" className="box-toast__message">
        {description}
      </span>
      {actionLabel && (
        <Button
          size="xxs"
          {...feedbackButton(onColor, 'ghost')}
          onClick={() => {
            onAction?.();
            dismiss();
          }}
        >
          {actionLabel}
        </Button>
      )}
      {dismissible && <CloseButton onClick={dismiss} onColor={onColor} />}
    </div>
  );
}
