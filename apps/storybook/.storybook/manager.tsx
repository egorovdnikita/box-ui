import { STORY_CHANGED } from 'storybook/internal/core-events';
import { addons } from 'storybook/manager-api';
import { themes } from 'storybook/theming';

/**
 * The sidebar carries the box-ui logo from Foundation – Core (⌘ Overview, the
 * Badge frame, 182×44, drawn at 32 px high) instead of a text title — the name
 * is already in the logo — and links to the source. The wordmark is white in
 * Figma; the light Storybook theme gets it in its text colour
 * (public/logo-light.svg). The gradient mark is the same in both.
 *
 * The manager follows `prefers-color-scheme` on its own; passing a theme would
 * pin it, so only the branding fields are set, spread onto whichever theme the
 * reader is on.
 */
const dark = window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;

addons.setConfig({
  theme: {
    ...(dark ? themes.dark : themes.light),
    brandTitle: 'box-ui',
    brandImage: dark ? './logo-dark.svg' : './logo-light.svg',
    brandUrl: 'https://github.com/egorovdnikita/box-ui',
    brandTarget: '_blank',
  },
  sidebar: {
    showRoots: true,
  },
});

/*
 * The addon panel follows the story: open on a component story (tag
 * `component`), closed on token and icon pages, which are documentation. The
 * story's own `options.showPanel` only takes effect on the first load, so
 * arriving at a component from a token page used to leave the panel shut.
 */
addons.register('box-ui/panel', (api) => {
  api.on(STORY_CHANGED, () => {
    const isComponent = api.getCurrentStoryData()?.tags?.includes('component') ?? false;
    api.togglePanel(isComponent);
  });
});
