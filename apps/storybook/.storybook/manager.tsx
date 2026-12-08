import { DOCS_RENDERED, STORY_RENDERED } from 'storybook/internal/core-events';
import { addons } from 'storybook/manager-api';
import { themes } from 'storybook/theming';

/**
 * The sidebar carries the box-ui logo from Foundation – Core (⌘ Overview, the
 * Badge frame, 116×32, drawn at 28 px high) instead of a text title — the name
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
  // Controls beside the canvas, not under it: the addon panel sits on the right.
  panelPosition: 'right',
});

/*
 * The addon panel follows the story: open on a component story (tag
 * `component`), closed on token and icon pages, which are documentation. The
 * story's own `options.showPanel` loses to the layout Storybook remembers in
 * the browser, so a panel hidden once stayed hidden — on a direct link as well
 * as on arriving from a token page. It is set on the first render of each story
 * (not on every re-render, so hiding it by hand still works until the next story).
 */
addons.register('box-ui/panel', (api) => {
  let shown: string | undefined;
  const follow = () => {
    const story = api.getCurrentStoryData();
    if (!story || story.id === shown) return;
    shown = story.id;
    api.togglePanel(story.tags?.includes('component') ?? false);
    // The remembered layout would keep the panel at the bottom; keep it on the right.
    api.togglePanelPosition('right');
  };
  api.on(STORY_RENDERED, follow);
  api.on(DOCS_RENDERED, follow);
});
