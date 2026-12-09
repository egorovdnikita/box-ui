import { DOCS_RENDERED, GLOBALS_UPDATED, SET_GLOBALS, STORY_RENDERED } from 'storybook/internal/core-events';
import { addons } from 'storybook/manager-api';
import { themes } from 'storybook/theming';

/**
 * The sidebar carries the box-ui logo from Foundation – Core (⌘ Overview, the
 * Badge frame, 116×32, drawn at 28 px high) instead of a text title — the name
 * is already in the logo — and links to the source. The wordmark is white in
 * Figma; the light Storybook theme gets it in its text colour
 * (public/logo-light.svg). The gradient mark is the same in both.
 */
function themeFor(mode: string) {
  const dark = mode === 'dark';
  return {
    ...(dark ? themes.dark : themes.light),
    brandTitle: 'box-ui',
    brandImage: dark ? './logo-dark.svg' : './logo-light.svg',
    brandUrl: 'https://github.com/egorovdnikita/box-ui',
    brandTarget: '_blank',
  };
}

/**
 * The whole Storybook — sidebar, toolbar, panel — follows the "Тема" toolbar
 * global, not only the canvas. It starts from `prefers-color-scheme`, as the
 * global does (modes.ts), and is re-themed through the config whenever the
 * preview reports the globals: on load (a `globals=theme:…` link included) and
 * on every switch. The scrollbar thumb (manager-head.html) and native controls
 * follow along.
 */
let mode = '';
function applyTheme(next: string | undefined) {
  if (!next || next === mode) return;
  mode = next;
  const dark = mode === 'dark';
  const root = document.documentElement;
  root.style.colorScheme = dark ? 'dark' : 'light';
  root.style.setProperty('--sb-scrollbar', dark ? 'hsl(0 0% 100% / 0.14)' : 'hsl(0 0% 0% / 0.14)');
  root.style.setProperty('--sb-scrollbar-hover', dark ? 'hsl(0 0% 100% / 0.26)' : 'hsl(0 0% 0% / 0.26)');
  addons.setConfig({ theme: themeFor(mode) });
}

addons.setConfig({
  sidebar: {
    showRoots: true,
  },
  panelPosition: 'bottom',
});
applyTheme(window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

addons.register('box-ui/theme', (api) => {
  const follow = ({ globals }: { globals?: Record<string, unknown> }) =>
    applyTheme(typeof globals?.theme === 'string' ? globals.theme : undefined);
  api.on(SET_GLOBALS, follow);
  api.on(GLOBALS_UPDATED, follow);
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
  };
  api.on(STORY_RENDERED, follow);
  api.on(DOCS_RENDERED, follow);
});
