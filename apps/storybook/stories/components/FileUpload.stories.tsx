import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, waitFor } from 'storybook/test';
import { FileUpload } from '@box-ui/react';
import { componentParameters } from './design';
import { field } from './controls';
import { fieldArgs, fieldTypes, frame, Form, tabTo, type FieldArgs } from './fieldStory';

type Args = FieldArgs & {
  value: string;
  accept: string;
  multiple: boolean;
  maxFiles: number;
  maxFileSize: number;
  onChange: () => void;
  onClear: () => void;
};
const meta: Meta<Args> = {
  id: 'components-file-upload',
  title: 'Components/Ввод данных/File Upload',
  tags: ['component'],
  parameters: componentParameters('File Upload'),
  args: {
    ...fieldArgs,
    appearance: 'outline',
    description: true,
    value: 'Value',
    accept: '',
    multiple: true,
    maxFiles: 5,
    maxFileSize: 10,
    onChange: fn(),
    onClear: fn(),
  },
  argTypes: {
    ...fieldTypes,
    value: { ...field('Value'), if: { arg: 'content', eq: 'Filled' } },
    accept: { ...field('Accept'), description: 'Расширения или MIME-типы через запятую, например .pdf,image/*.' },
    multiple: field('Multiple', true),
    maxFiles: { ...field('Max Files'), control: { type: 'number', min: 1, step: 1 }, if: { arg: 'multiple' } },
    maxFileSize: {
      ...field('Max File Size (MB)'),
      control: { type: 'number', min: 0, step: 1 },
      description: 'Размер каждого файла. Ноль отключает ограничение.',
    },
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
        key={args.content + args.multiple}
        name="attachment"
        fileName={args.content === 'Filled' ? args.value || 'Value' : undefined}
        description={args.description ? args.descriptionText : ''}
        accept={args.accept}
        multiple={args.multiple}
        maxFiles={args.maxFiles}
        maxFileSize={args.maxFileSize > 0 ? args.maxFileSize * 1024 * 1024 : undefined}
        onChange={() => args.onChange()}
        onClear={() => args.onClear()}
      />
    </Form>
  ),
  play: async ({ args, canvas, canvasElement, userEvent }) => {
    const input = canvasElement.querySelector('input')!;
    await expect(input).toHaveAccessibleName(frame(args).label);
    if (!(await tabTo(input, userEvent))) return;
    input.blur();
    if (args.accept || args.content === 'Filled' || (args.maxFileSize > 0 && args.maxFileSize < 0.001)) return;
    const first = new File(['example'], 'example.txt', { type: 'text/plain' });
    const second = new File(['text'], 'second.txt', { type: 'text/plain' });
    const drop = (files: File[]) => {
      const transfer = new DataTransfer();
      files.forEach((file) => transfer.items.add(file));
      input.dispatchEvent(new DragEvent('dragover', { bubbles: true, cancelable: true, dataTransfer: transfer }));
      input.dispatchEvent(new DragEvent('drop', { bubbles: true, cancelable: true, dataTransfer: transfer }));
    };
    await userEvent.upload(input, first);
    await expect(input.files?.[0]?.name).toBe(first.name);
    if (args.multiple && args.maxFiles >= 1 && args.maxFiles <= 10 && !args.error) {
      drop(
        Array.from(
          { length: Math.floor(args.maxFiles) },
          (_, index) => new File(['x'], 'extra-' + index + '.txt', { type: 'text/plain' }),
        ),
      );
      await expect(await canvas.findByRole('alert')).toHaveTextContent('Максимум файлов');
      await expect(input.files).toHaveLength(1);
      await expect(input.files?.[0]?.name).toBe(first.name);
    }
    if (args.multiple && args.maxFiles >= 2) {
      drop([second]);
      await waitFor(() => expect(canvas.getAllByRole('listitem')).toHaveLength(2));
      await expect(new FormData(input.form!).getAll('attachment')).toHaveLength(2);
      await userEvent.click(canvas.getByRole('button', { name: 'Удалить файл example.txt' }));
      await expect(input.files?.[0]?.name).toBe(second.name);
      drop([first]);
      await userEvent.click(await canvas.findByRole('button', { name: 'Очистить все' }));
    } else {
      await userEvent.click(canvas.getByRole('button', { name: 'Удалить файл' }));
    }
    await expect(input.files).toHaveLength(0);
    await expect(input).toHaveFocus();
    input.form!.reset();
    input.blur();
    await waitFor(() => expect(canvas.queryByRole('list')).toBeNull());
  },
};
