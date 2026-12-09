import type { StorybookConfig } from '@storybook/react-vite';

const config: StorybookConfig = {
  stories: ['../stories/**/*.stories.@(ts|tsx)'],
  // Sidebar order, as the Figma pages go. Storybook 11 sorts while indexing, so
  // the order lives here rather than in preview `options.storySort`.
  storySorts: [
    {
      order: [
        'Обзор',
        'Tokens',
        ['Primitives', 'Brand', 'System'],
        'Icons',
        ['System', 'Flags', 'Payments', 'Brands'],
        'Components',
      ],
    },
  ],
  // llms.txt is served from the site root, the way vkui.io publishes theirs.
  staticDirs: ['../public'],
  addons: ['@storybook/addon-docs', '@storybook/addon-a11y', '@storybook/addon-designs', '@storybook/addon-vitest'],
  // Backgrounds would fight the Тема mode, which already repaints the page.
  features: {
    backgrounds: false,
    // Storybook 11 reads the props of whatever component a story file renders
    // and adds them to Controls. Our component stories declare their own args —
    // the Figma properties and modes — so the inferred ones only duplicated them
    // under code names (`family`, `startIcon`). Off: Controls shows the story's args.
    docgenServer: false,
  },
  framework: {
    name: '@storybook/react-vite',
    options: {},
  },
  // Every control is declared in the story (Figma properties and modes), so
  // no docgen of any kind is needed — the builder docgen it would otherwise ask
  // for is deprecated in Storybook 11.
  typescript: {
    reactDocgen: false,
  },
};

export default config;
