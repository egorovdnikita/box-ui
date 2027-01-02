import type { Meta, StoryObj } from '@storybook/react-vite';
import { componentParameters } from './design';
import { variant } from './controls';
import { ModalExample, checkModal, modalArgs, modalTypes, type DrawerArgs } from './overlayStory';

const meta: Meta<DrawerArgs> = {
  id: 'components-drawer',
  title: 'Components/Окна и подсказки/Drawer',
  tags: ['component'],
  parameters: componentParameters('Drawer'),
  args: { side: 'right', ...modalArgs(), showBody: true },
  argTypes: { side: variant('Side', { left: 'Left', right: 'Right' }), ...modalTypes },
};
export default meta;
export const Variants: StoryObj<DrawerArgs> = {
  name: 'Drawer',
  render: (args) => <ModalExample {...args} />,
  play: checkModal,
};
