import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { FileUpload } from '@box-ui/react';
import { componentParameters } from './design';
import { field } from './controls';
import { fieldArgs, fieldTypes, frame, Form, type FieldArgs } from './fieldStory';
import { checkKeyboardFocus } from './checkKeyboardFocus';

type Args = FieldArgs & { value: string; accept: string; onChange: () => void; onClear: () => void };
const meta: Meta<Args> = {
  id: 'components-file-upload',
  title: 'Components/File Upload',
  tags: ['component'],
  parameters: componentParameters('File Upload'),
  args: { ...fieldArgs, value: 'Value', accept: '', onChange: fn(), onClear: fn() },
  argTypes: {
    ...fieldTypes,
    value: { ...field('Value'), if: { arg: 'content', eq: 'Filled' } },
    accept: field('Accept'),
    onChange: { table: { disable: true } },
    onClear: { table: { disable: true } },
  },
};
export default meta;
export const Variants: StoryObj<Args> = {
  name: 'File Upload',
  render: (args) => (
    <Form>
      <FileUpload
        {...frame(args)}
        key={args.content}
        name="attachment"
        fileName={args.content === 'Filled' ? args.value || 'Value' : undefined}
        accept={args.accept}
        onChange={() => args.onChange()}
        onClear={() => args.onClear()}
      />
    </Form>
  ),
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const input = canvasElement.querySelector('input')!;
    await expect(input).toHaveAccessibleName(frame(args).label);
    await checkKeyboardFocus(input, userEvent, args.focus);
    if (input.disabled || args.accept) return;
    const file = new File(['example'], 'example.txt', { type: 'text/plain' });
    await userEvent.upload(input, file);
    await expect(input.files?.[0]?.name).toBe(file.name);
    await userEvent.click(canvas.getByRole('button', { name: 'Удалить файл' }));
    await expect(input.files).toHaveLength(0);
    await expect(input).toHaveFocus();
    input.form!.reset();
    input.blur();
    await waitFor(() => expect(!!canvas.queryByRole('button')).toBe(args.content === 'Filled'));
  },
};
