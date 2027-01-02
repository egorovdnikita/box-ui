import type { ReactNode } from 'react';
import { expect } from 'storybook/test';
import type { SelectProps } from '@box-ui/react';
import { field, choiceSize, mode, variant } from './controls';

export type ControlArgs = Pick<SelectProps, 'size' | 'state' | 'focus'>;
export type FieldArgs = ControlArgs &
  Pick<SelectProps, 'appearance' | 'position' | 'required' | 'label'> & {
    content: 'Empty' | 'Filled';
    description: boolean;
    descriptionText: string;
    error: boolean;
    errorText: string;
  };

export const controlArgs = { size: 'm', state: 'default', focus: false } as const;
export const controlTypes = { size: choiceSize, focus: field('Focus', true), state: mode('state') };
export const fieldArgs: FieldArgs = {
  ...controlArgs,
  content: 'Empty',
  label: 'Label',
  required: false,
  description: false,
  descriptionText: 'Description',
  error: false,
  errorText: 'Error',
  appearance: 'solid',
  position: 'single',
};
export const fieldTypes = {
  size: choiceSize,
  content: variant('Content', { Empty: 'Empty', Filled: 'Filled' }),
  label: field('Label'),
  required: field('Required', true),
  description: field('Description', true),
  descriptionText: { ...field('Description Text'), if: { arg: 'description' } },
  error: field('Error', true),
  errorText: { ...field('Error Text'), if: { arg: 'error' } },
  focus: field('Focus', true),
  appearance: mode('appearance'),
  state: mode('state'),
  position: mode('position'),
};
export function frame(args: FieldArgs) {
  return {
    size: args.size,
    label: args.label.trim() || 'Label',
    appearance: args.appearance,
    position: args.position,
    required: args.required,
    focus: args.focus,
    state: args.state,
    description: args.description ? args.descriptionText : undefined,
    error: args.error ? args.errorText || 'Error' : undefined,
  };
}
export function Form({ children }: { children: ReactNode }) {
  return (
    <form style={{ width: 'min(320px, 100vw - 4rem)' }} onSubmit={(e) => e.preventDefault()}>
      {children}
    </form>
  );
}

export async function tabTo(input: HTMLInputElement, userEvent: { tab(): Promise<unknown> }) {
  if (input.disabled) {
    await expect(input).toBeDisabled();
    return false;
  }
  await userEvent.tab();
  await expect(input).toHaveFocus();
  const target =
    input.closest('.box-field-focus') ?? input.parentElement!.querySelector('.box-pin__cell[data-active]')!;
  await expect(getComputedStyle(target).outlineStyle).toBe('solid');
  await expect(getComputedStyle(target).outlineOffset).toBe('2px');
  return true;
}
