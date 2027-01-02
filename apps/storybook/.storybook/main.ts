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
        [
          'Каталог',
          'Button',
          'Icon Button',
          'Checkbox',
          'Radio Button',
          'Switch',
          'Focus',
          'Input',
          'Textarea',
          'Select',
          'Number Input',
          'Slider',
          'Segmented Control',
          'Rating',
          'File Upload',
          'Pin Input',
          'Link',
          'Tabs',
          'Breadcrumbs',
          'Pagination',
          'Accordion',
          'Menu Item',
          'Menu',
          'Tooltip',
          'Avatar',
          'Badge',
          'Tag',
          'Divider',
          'Card',
          'Progress',
          'Spinner',
          'Skeleton',
          'Alert',
          'Dialog',
          'Drawer',
          'Popover',
          'Toast',
        ],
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
  // Chunks under Vite's 500 kB warning. Storybook's own runtime and the token
  // model (one module per collection) are many modules that the default
  // chunking packs into one file each; here they are cut by size, per the set of
  // pages that use them. The icon payloads are already stored in parts.
  // Left above it: axe-core (addon-a11y) — one 650 kB module, indivisible.
  // Not `features.experimentalChunkedPreviewRuntime`: it also gets chunks under
  // 500 kB, but its one group ignores which pages use a module, so the first
  // load grew from 2.3 to 3.7 MB of JS on a component page (measured 10.12.2026).
  viteFinal: (vite) => ({
    ...vite,
    build: {
      ...vite.build,
      chunkSizeWarningLimit: 700,
      rolldownOptions: {
        ...vite.build?.rolldownOptions,
        output: {
          codeSplitting: {
            groups: [
              { name: 'vendor', test: /node_modules[\\/]/, maxSize: 400 * 1024, entriesAware: true },
              {
                name: 'tokens-model',
                test: /packages[\\/]tokens[\\/]dist[\\/]model[\\/]/,
                maxSize: 400 * 1024,
                entriesAware: true,
              },
            ],
          },
        },
      },
    },
  }),
};

export default config;
