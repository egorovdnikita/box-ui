# @box-ui/tokens

Дизайн-токены, сгенерированные из переменных Figma «Foundation – Core» — 1465 переменных
в 17 коллекциях.

```bash
npm run build -w @box-ui/tokens
```

`tokens/figma/*.txt` → `packages/tokens/dist/`:

| Файл                      | Содержимое                                                                               |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| `dist/css/primitives.css` | 825 фиксированных значений (`◉ Primitives` и `◑ System ・ Color`), на `:root`            |
| `dist/css/theme.css`      | по блоку на каждую моду Figma, выбираются атрибутами `data-*`                            |
| `dist/css/controls.css`   | состояния контролов через `:hover` / `:active` / `:disabled`                             |
| `dist/css/adaptive.css`   | необязательный: `prefers-color-scheme` → тёмная, брейкпоинты XS / SM / MD по ширине окна |
| `dist/css/index.css`      | `primitives.css` + `theme.css`                                                           |
| `dist/index.js` / `.d.ts` | `modes`, `attributes`, `defaults` и вложенные карты `var()`                              |
| `dist/tokens.json`        | полный граф переменных Figma — для документации и инструментов                           |

## CSS

```css
@import '@box-ui/tokens/css';
/* необязательно */
@import '@box-ui/tokens/css/controls.css';
@import '@box-ui/tokens/css/adaptive.css';
```

Имя каждой CSS-переменной — это её **Code syntax (Web) в Figma**, дословно. Что
разработчик видит в Dev Mode, то и объявлено в таблице стилей:

| Figma                                                    | CSS                                        |
| -------------------------------------------------------- | ------------------------------------------ |
| Primitives ・ Color · `color/indigo/solid/500`           | `--color-indigo-500`                       |
| Primitives ・ Spacing · `spacing/16`                     | `--spacing-16`                             |
| Primitives ・ Rounding · `rounding/24`                   | `--rounding-24`                            |
| Primitives ・ Typography · `typography/font-size/14`     | `--font-size-14`                           |
| System ・ Color · `color/neutral/500`                    | `--system-color-neutral-500`               |
| Brand ・ Color · `color/solid/500`                       | `--brand-color-solid-500`                  |
| Brand ・ Rounding · `rounding/m`                         | `--brand-rounding-m`                       |
| System ・ Theme · `surface/base/fill/page`               | `--surface-base-fill-page`                 |
| System ・ Status · `color/solid/base`                    | `--status-color-solid-base`                |
| Controls ・ Appearance · `accent/fill/default`           | `--control-appearance-accent-fill-default` |
| Controls ・ State · `accent/fill`                        | `--control-accent-fill`                    |
| System ・ Responsive · `rounding/base/m`                 | `--rounding-m`                             |
| System ・ Responsive · `typography/heading/h1/font-size` | `--type-h1-font-size`                      |

Сам code syntax лежит в `tokens/figma/meta.json` вместе с описаниями переменных — это такая
же дословная выгрузка, как и дампы значений. Сборка строит таблицу владельцев имён и
падает, если два пути претендуют на одно имя, — так что столкновение после правки в Figma
не пройдёт незамеченным.

Исключений нет: каждое имя в CSS — дословно code syntax из Figma. Полное скругление
примитивов называется `--rounding-9999`, поэтому `--rounding-full` свободно для
семантического `rounding/base/full` из `System ・ Responsive`.

Единицы: длины получают `px`, `font-weight` остаётся безразмерным. Семейства шрифтов
выводятся с запасным вариантом: `"Inter", var(--font-fallback)`. Прозрачные ступени
Figma хранит как «эта шкала на N%», и в CSS они выводятся через
`color-mix(in srgb, … N%, transparent)`, а не схлопываются в отдельный hex, — поэтому
правка базовой шкалы двигает за собой и все её полупрозрачные производные.

## Типографика

`data-font` переключает гарнитуру, насыщенность и межбуквенный интервал. Для Display и Heading
используйте `--type-font-weight-heading-medium` и `--type-font-weight-heading-semibold`,
для Body и Caption — `--type-font-weight-medium` и `--type-font-weight-semibold`.

В режиме `sf-pro-rounded` заголовки получают веса 600 и 700, основной текст и подписи — 500 и 600.
Трекинг всех стилей равен 0 px. Для четырёх вариантов Inter сохранены прежние веса и трекинг.
Пакет не включает файлы шрифтов. Если гарнитура недоступна, браузер применит `--font-fallback`.

## Состояния контролов

`Controls ・ State` — такая же мода, как остальные, и её выбирает `data-state`. Но CSS не
умеет менять атрибут по наведению, поэтому `controls.css` отображает те же моды на
`:hover`, `:active` и `:disabled` для любого элемента с `data-box-control`.

## Мода на части страницы

Кастомное свойство подставляется там, где объявлено, а переменные `❖ Theme` и `❖ Responsive`
объявлены на элементе с `data-theme` / `data-device` (обычно `<html>`). Поэтому `theme.css`
переобъявляет те из них, что ведут в нижнюю коллекцию, на любом элементе со своим
`data-accent`, `data-contrast`, `data-radius`, `data-font` или `data-status` без собственного
`data-theme` / `data-device`. `<div data-accent="teal">` — то, что рендерит
`<BoxUIProvider accent="teal">`, — перекрашивает всё внутри, а текст или поле с
`data-status="negative"` берут цвет своего статуса, не требуя повторить тему. Наборы
вычисляются из графа, а не выписаны руками; `adaptive.css` повторяет их для темы и
брейкпоинта, выбранных платформой. Ограничение: при вложенных противоположных темах (светлая
внутри тёмной внутри светлой) побеждает правило, объявленное в файле последним.

## JavaScript

```ts
import { layout, modes, model, theme } from '@box-ui/tokens';

theme.surface.base.fill.page; // 'var(--surface-base-fill-page)'
layout.spacing.base.m; // 'var(--spacing-m)'
modes['brand-color']; // ['indigo', 'teal', 'lime', 'fuchsia', 'yellow', 'monochrome']
model.collections['sys-theme'].variables; // каждый токен и его алиас в каждой моде
```

Доступные деревья: `palette`, `theme`, `accent`, `status`, `control`, `state`, `layout`,
`radius`, `typeface`.

Из `model` рендерится документация в Storybook, поэтому она не может разъехаться с файлом
Figma.
