import type { Meta, StoryObj } from '@storybook/react-vite';
import { C, CodeBlock, iconCount, InfoCard, layerCount, ModeTable, NextSteps, Stats, Step } from './_docs';
import { Page, Section } from './_ui';

/*
 * The one page that is about Storybook rather than about a Figma page: what Box
 * UI is, what is in here, and how to start. Laid out in cards so it reads at a
 * glance; everything else lives on the page it is about.
 */

// `id` and the export name keep the old address, introduction--docs.
const meta: Meta = { id: 'introduction', title: 'Обзор' };
export default meta;

export const Docs: StoryObj = {
  name: 'Обзор',
  render: () => (
    <Page
      title="Дизайн-система из файла Figma «Foundation – Core»"
      lead="Общая основа для интерфейсов: цвета, шрифты, отступы, скругления и иконки, подобранные друг к другу. Дизайнеры берут их в Figma, разработчики получают то же самое в коде — ничего не нужно переносить вручную. Светлая и тёмная тема, акцентный цвет, степень скругления, шрифт и стиль иконок меняются одной настройкой, и весь интерфейс перестраивается под неё."
    >
      <Stats />

      <Section
        title="Что здесь"
        description="Страницы повторяют страницы документации в Figma: те же группы, значения в каждой моде, Code syntax и описания."
      >
        <NextSteps
          items={[
            {
              story: 'tokens-primitives--color',
              icon: 'palette-round',
              title: 'Токены ・ Primitives',
              text: 'Сырые значения: палитра и шкалы. Напрямую в компонентах не применяются.',
              meta: layerCount('prim-'),
            },
            {
              story: 'tokens-brand--color',
              icon: 'magic-stick-3',
              title: 'Токены ・ Brand',
              text: 'Характер бренда: акцентный цвет, скругление, гарнитура, стиль иконок.',
              meta: layerCount('brand-'),
            },
            {
              story: 'tokens-system--themes',
              icon: 'layers',
              title: 'Токены ・ System',
              text: 'Семантика для компонентов: темы, адаптив, статусы, состояния контролов.',
              meta: layerCount('sys-'),
            },
            {
              story: 'icons-system--system',
              icon: 'widget-2',
              title: 'Иконки',
              text: 'Полная библиотека иконок системы: интерфейсные, брендовые, платёжные и флаги в едином стиле.',
              meta: iconCount(),
            },
          ]}
        />
      </Section>

      <Section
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
};
