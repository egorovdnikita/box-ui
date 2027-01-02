import { forwardRef, useLayoutEffect, type CSSProperties, type TextareaHTMLAttributes } from 'react';
import { FieldFrame, useTextField, type FieldProps, type FieldSize } from './TextField';

export type TextareaSize = FieldSize;
export type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'children'> &
  FieldProps & {
    /** Увеличивать высоту вместе с текстом. При false высоту задаёт rows. */
    autoGrow?: boolean;
    /** Предел роста в строках, включая переносы по ширине. */
    maxRows?: number;
  };

function lines(value: number | undefined, fallback: number) {
  return value !== undefined && Number.isFinite(value) ? Math.max(1, Math.floor(value)) : fallback;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { rows, autoGrow = true, maxRows, ...props },
  ref,
) {
  const { control, frame } = useTextField(props, ref);
  const minimum = lines(rows, 3);
  const maximum = autoGrow ? Math.max(minimum, lines(maxRows, 8)) : minimum;
  const node = control.ref;
  // В браузерах без field-sizing измеряем содержимое после ввода, сброса формы и изменения ширины.
  useLayoutEffect(() => {
    const field = node.current!;
    if (minimum === maximum || CSS.supports('field-sizing', 'content')) return;
    const measure = () => {
      const scroll = field.scrollTop;
      field.style.height = 'auto';
      field.style.height = field.scrollHeight + 'px';
      field.scrollTop = scroll;
    };
    const reset = () => queueMicrotask(measure);
    const form = field.form;
    let width = field.clientWidth;
    const observer = new ResizeObserver(() => {
      if (width === field.clientWidth) return;
      width = field.clientWidth;
      measure();
    });
    observer.observe(field);
    field.addEventListener('input', measure);
    form?.addEventListener('reset', reset);
    measure();
    return () => {
      observer.disconnect();
      field.removeEventListener('input', measure);
      form?.removeEventListener('reset', reset);
      field.style.removeProperty('height');
    };
  }, [minimum, maximum, node, control.value, control.form]);
  return (
    <FieldFrame {...frame} multiline>
      <textarea
        {...control}
        rows={minimum}
        style={{ '--box-rows': minimum, '--box-max-rows': maximum } as CSSProperties}
      />
    </FieldFrame>
  );
});
