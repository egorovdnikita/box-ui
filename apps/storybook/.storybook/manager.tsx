import { DOCS_RENDERED, GLOBALS_UPDATED, SET_GLOBALS, STORY_RENDERED } from 'storybook/internal/core-events';
import { addons } from 'storybook/manager-api';
import { themes } from 'storybook/theming';

/**
 * The sidebar header is text, not a logo: the name and, under it, what the
 * project is — smaller and in the theme's muted text colour. With `brandImage`
 * set to null Storybook renders `brandTitle` as HTML (its documented way to
 * style the title), linked to the source.
 */
function themeFor(mode: string) {
  const base = mode === 'dark' ? themes.dark : themes.light;
  return {
    ...base,
    brandTitle:
      '<span style="display:flex;flex-direction:column;gap:2px;line-height:1.25">' +
      `<span style="font-size:16px;font-weight:700;color:${base.textColor}">Box UI</span>` +
      `<span style="font-size:12px;font-weight:400;color:${base.textMutedColor}">Open Source Design System</span>` +
      '</span>',
    // null, not undefined: undefined draws Storybook's own logo. The runtime
    // checks for null; its types only list string | undefined.
    brandImage: null as unknown as string,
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
