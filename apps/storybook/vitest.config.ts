import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';

const configDir = fileURLToPath(new URL('./.storybook', import.meta.url));

/**
 * Every story is a test: it has to render, its `play` function has to pass and
 * axe (addon-a11y) has to find no violations. Runs in headless Chromium;
 * `npm run test:stories` at the root, and in CI as part of `npm run check`.
 * The plugin applies .storybook/preview and the addons' previews itself.
 */
export default defineConfig({
  plugins: [storybookTest({ configDir })],
  test: {
    name: 'storybook',
    // Ограничиваем одновременную загрузку галерей и проверок доступности в Chromium.
    maxWorkers: 4,
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: 'chromium' }],
    },
  },
});
