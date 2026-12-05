import { addons } from 'storybook/manager-api';
import { themes } from 'storybook/theming';

/**
 * The sidebar carries the box-ui logo from Foundation – Core (⌘ Overview, the
 * Badge frame) instead of a text title — the name is already in the logo — and
 * links to the source. The logo is white in Figma; the light Storybook theme
 * gets the same artwork in its text colour (public/logo-light.svg).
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
