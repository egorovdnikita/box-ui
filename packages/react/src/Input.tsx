import { forwardRef, useCallback, useEffect, useState, type InputHTMLAttributes } from 'react';
import { Icon } from '@box-ui/icons';
import { FieldFrame, useTextField, type FieldProps, type FieldSize } from './TextField';

export type InputSize = FieldSize;
export type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'children'> &
  FieldProps & {
    type?: 'text' | 'email' | 'tel' | 'url' | 'password' | 'search';
    prefixText?: string;
    suffixText?: string;
    passwordToggle?: boolean;
  };

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { type = 'text', passwordToggle, prefixText, suffixText, ...props },
  ref,
) {
  const [revealed, setRevealed] = useState(false);
  const conceal = useCallback(() => setRevealed(false), []);
  const { control, frame } = useTextField(props, ref, conceal);
  const { inactive } = frame;
  const showPassword = type === 'password' && passwordToggle;
  useEffect(() => {
    if (!showPassword || inactive) conceal();
  }, [showPassword, inactive, conceal]);
  return (
    <FieldFrame
      {...frame}
      prefixText={prefixText}
      suffixText={suffixText}
      action={
        showPassword && (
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
        )
      }
    >
      <input {...control} type={showPassword && revealed && !inactive ? 'text' : type} />
    </FieldFrame>
  );
});
