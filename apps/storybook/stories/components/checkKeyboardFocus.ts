import { expect } from 'storybook/test';

export function focusTarget(control: HTMLElement) {
  if (control.matches('button')) return control;
  return control.closest('.box-input__field') ?? control.nextElementSibling!;
}

// У каждой истории ровно один интерактивный элемент. Проверяем переход Tab без принудительного Focus.
export async function checkKeyboardFocus(
  control: HTMLElement,
  userEvent: { tab(): Promise<unknown> },
  preview = false,
) {
  const target = focusTarget(control);
  const style = getComputedStyle(target);
  if (control.matches(':disabled')) {
    await expect(style.outlineStyle).toBe('none');
    return;
  }
  const { width, height } = target.getBoundingClientRect();
  try {
    await userEvent.tab();
    await expect(control).toHaveFocus();
    await expect(style.outlineStyle).toBe('solid');
    await expect(style.outlineWidth).toBe('2px');
    await expect(style.outlineOffset).toBe('2px');
    await expect(target.getBoundingClientRect()).toMatchObject({ width, height });
  } finally {
    control.blur();
  }
  await expect(style.outlineStyle).toBe(preview ? 'solid' : 'none');
}
