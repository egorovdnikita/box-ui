import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentParameters } from './design';
import { choiceSize, field } from './controls';
import { ModalExample, checkModal, modalArgs, modalTypes, type DialogArgs } from './overlayStory';

const meta: Meta<DialogArgs> = {
  id: 'components-dialog',
  title: 'Components/Окна и подсказки/Dialog',
  tags: ['component'],
  parameters: componentParameters('Dialog'),
  args: { size: 'm', ...modalArgs(), showCancel: true, cancelLabel: 'Label' },
  argTypes: {
    size: choiceSize,
    ...modalTypes,
    showCancel: field('Show Cancel', true),
    cancelLabel: { ...field('Cancel Label'), if: { arg: 'showCancel' } },
  },
};
export default meta;
export const Variants: StoryObj<DialogArgs> = {
  name: 'Dialog',
  render: (args) => <ModalExample {...args} />,
  play: checkModal,
};
