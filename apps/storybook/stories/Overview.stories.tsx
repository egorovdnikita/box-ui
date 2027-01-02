import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect } from 'storybook/test';
import { C, CodeBlock, InfoCard, ModeTable, Stats, Step } from './_docs';
import { OverviewCatalog } from './OverviewCatalog';
import nodes from './overview-nodes.json';
import { previews } from './components/ComponentPreviews';
import componentGroups from './components/groups.json';
import { Page, Section } from './_ui';

// `id` and the export name keep the old address, introduction--docs.
const meta: Meta = { id: 'introduction', title: 'Обзор' };
export default meta;

export const Docs: StoryObj = {
  name: 'Обзор',
  render: () => (
    <Page
      title="Box UI"
      lead="Токены, иконки и компоненты Foundation – Core. В Storybook можно настроить свойства и проверить состояния, в Figma — открыть исходный макет. Настройки верхней панели применяются ко всем превью."
    >
      <Stats componentCount={Object.keys(previews).length} />
      <OverviewCatalog />
      <Section
        id="overview-начало-работы"
        title="Начало работы"
        description={
          <>
            Пакеты пока не опубликованы в npm: <C>npm install</C> в клоне собирает токены и иконки, в свой проект пакет
            подключается по пути.
          </>
        }
      >
        <div className="sb-steps">
          <Step n={1} title="Склонировать" text="Установка собирает токены и иконки.">
            <CodeBlock
              label="Терминал"
              code={`git clone https://github.com/egorovdnikita/box-ui.git
cd box-ui
npm install`}
            />
          </Step>
          <Step n={2} title="Подключить" text="Пакет ставится по пути, CSS — одним импортом.">
            <CodeBlock label="Терминал" code="npm i ../box-ui/packages/tokens" />
            <CodeBlock label="JS" code="import '@box-ui/tokens/css';" />
          </Step>
          <Step n={3} title="Применить" text="Токены — обычные CSS-переменные.">
            <CodeBlock
              label="CSS"
              code={`.card {
  background: var(--surface-base-fill-raised);
  border-radius: var(--rounding-m);
}`}
            />
          </Step>
        </div>
      </Section>

      <Section
        title="Моды"
        description={
          <>
            Моды выбираются атрибутами на <C>{'<html>'}</C> или любом элементе — тогда на нём нужны все атрибуты сразу.
            Выделено значение по умолчанию.
          </>
        }
      >
        <div className="sb-split">
          <ModeTable />
          <CodeBlock
            label="HTML"
            code={`<html
  data-theme="dark"
  data-accent="lime"
  data-contrast="contrast"
  data-radius="high"
  data-device="xs"
>`}
          />
        </div>
      </Section>

      <Section title="Моды в Storybook">
        <div className="sb-cards">
          <InfoCard icon="tuning-2" title="Панель сверху">
            Тема, Акцент, Скругление, Гарнитура, Устройство, Иконки — переключают моды для всех страниц, тема
            перекрашивает и саму документацию.
          </InfoCard>
          <InfoCard icon="settings" title="Controls">
            Моды компонента — Status, Appearance, State — переключаются во вкладке Controls его истории.
          </InfoCard>
          <InfoCard icon="document-text" title="Таблицы токенов">
            Каждая колонка показывает свою моду независимо от выбранной на панели.
          </InfoCard>
          <InfoCard icon="code-square" title="llms.txt" href="llms.txt">
            Машиночитаемая сводка дизайн-системы.
          </InfoCard>
        </div>
      </Section>
    </Page>
  ),

  play: async ({ canvasElement }) => {
    const tiles = Array.from(canvasElement.querySelectorAll<HTMLElement>('.sb-catalog__tile'));
    await expect(tiles.map((t) => t.dataset.story)).toEqual(Object.keys(nodes));
    await expect(new Set(Object.values(nodes)).size).toBe(tiles.length);
    await expect(Object.keys(previews).sort()).toEqual(Object.values(componentGroups).flat().sort());
    const jumps = Array.from(canvasElement.querySelectorAll<HTMLAnchorElement>('.sb-catalog-nav a'));
    await expect(
      jumps.every(
        (link) =>
          link.target === '_self' && canvasElement.ownerDocument.getElementById(decodeURIComponent(link.hash.slice(1))),
      ),
    ).toBe(true);
    const broken = tiles.filter((tile) => {
      const id = tile.dataset.story as keyof typeof nodes;
      const preview = tile.querySelector<HTMLElement>('.sb-catalog__preview[inert]')!;
      const [story, figma] = tile.querySelectorAll<HTMLAnchorElement>('.sb-catalog__links > a');
      return (
        !preview?.firstElementChild?.childElementCount ||
        getComputedStyle(story).color === getComputedStyle(figma).color ||
        preview.scrollWidth > preview.clientWidth + 1 ||
        new URL(story.href).searchParams.get('path') !== '/story/' + id ||
        new URL(figma.href).searchParams.get('node-id') !== nodes[id].replace(':', '-')
      );
    });
    await expect(broken.map((tile) => tile.dataset.story)).toEqual([]);
  },
};
