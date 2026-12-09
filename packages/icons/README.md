# @box-ui/icons

Набор иконок из Foundation – Core; шесть мод `Style` из Figma переключаются на лету.

```tsx
import { Icon, IconStyleProvider } from '@box-ui/icons';

<IconStyleProvider style="bold-duotone">
  <Icon name="home-smile" size="m" title="Home" />
</IconStyleProvider>;
```

| Свойство    | Тип                                                                 | По умолчанию                      |
| ----------- | ------------------------------------------------------------------- | --------------------------------- |
| `name`      | имя иконки из Figma — `arrow-up`, `home-smile`, `card-transfer`, …  | обязательно                       |
| `iconStyle` | `bold` `bold-duotone` `broken` `line-duotone` `linear` `outline`    | ближайший провайдер, иначе `bold` |
| `size`      | `min` `3xs` `2xs` `xs` `s` `m` `l` `xl` `2xl` `3xl` `max` или число | `2xs`                             |
| `title`     | доступное имя; без него иконка получает `aria-hidden`               | —                                 |

Размеры — токены `size/base/*` из коллекции Responsive, поэтому иконки слушаются `data-device`
наравне со всем остальным. Геометрия красится `currentColor`, так что цвет приходит из
окружающего `--surface-base-content-*`.

## UI Icons

Состав набора — 1254 иконки страницы `System` файла Figma: категории и имена дословно, в
порядке страницы, лежат в `src/figma-ui-icons.json`. Имя иконки в коде — имя из Figma через
дефис: «Home Smile» → `home-smile`. Набор нарисован на основе
[Solar](https://www.figma.com/community/file/1166831539721848736) авторства 480 Design, поэтому
`scripts/build.mjs` берёт геометрию из канонической поставки Solar (`@iconify-json/solar`): иконку
с тем же именем, а там, где файл называет её иначе, — ту, что указана в поле `solar` (сверено с
геометрией в Figma). Иконки, которых в Solar нет (`add`, `close`, `check`, `minus`, вертикальные
`menu-dots-*-2`), берутся из экспорта Figma в `figma/ui-icons/`; если выгрузить весь набор
(`npm run icons:figma -- --family ui-icons`), экспорт заменит Solar для всех иконок. Сборка пишет:

```
src/data/bold/0…2.json          1254 иконки, по частям до 400 КБ
src/data/bold-duotone/0…2.json  1254
src/data/broken/0…1.json        1254
src/data/line-duotone/0…1.json  1254
src/data/linear/0…1.json        1254
src/data/outline/0…4.json       1254
src/data/styles.ts              загрузчики частей
src/catalog.json                1254 иконки в 37 категориях Figma
src/names.ts                объединение IconName
```

Каждый стиль грузится динамическим `import()`, поэтому приложение везёт только те стили,
которые рисует. Стиль лежит частями до 400 КБ (`scripts/parts.mjs`): один модуль сборщик не
делит, а части грузятся параллельно и склеиваются в хранилище — ни один чанк приложения не
выходит за предупреждение Vite в 500 КБ. Все 1254 иконки есть во всех шести стилях.

Переключение стиля тянет около мегабайта, и всё это время у нового стиля нет геометрии
вообще. Вместо того чтобы на этот момент погасить все иконки на экране, хранилище
продолжает отдавать последний загруженный набор:

```tsx
const { set, pending } = useIconSet('bold-duotone');
```

`pending` истинно, пока `set` подменяет стиль, который ещё летит; `<Icon>` пробрасывает это
как `data-icon-pending`, если промежуточное состояние хочется оформить. Отступать некуда
только на самой первой загрузке.

## Флаги, платежи, бренды

В `src/figma-families.json` лежит состав трёх остальных семейств, считанный прямо из файла
Figma, а в `figma/<family>/` — их графика, выгруженная оттуда же и пропущенная через SVGO.
`scripts/build-families.mjs` берёт каждую запись из Figma со всеми её вариантами; если
вариант тяжелее 50 КБ и экспорт его отбросил, подставляется открытая поставка того же знака:

| Семейство | Страница Figma | Записей | Из Figma | Запасная графика  | Варианты                                                  |
| --------- | -------------- | ------- | -------- | ----------------- | --------------------------------------------------------- |
| Flags     | Flags          | 197     | 179      | `flag-icons` (18) | `Style` = Circle · Rounded · Shape                        |
| Payments  | Payments       | 676     | 675      | `@web3icons` (1)  | нет                                                       |
| Brands    | Brands         | 24      | 24       | —                 | `Style` = Original · Solid, `Circle Shape` = False · True |

Монохромные знаки брендов в Figma залиты `surface/base/content/strong`; сборка возвращает им
`currentColor`, и `FamilyIcon` красит их этим токеном, так что они следуют теме.

```tsx
import { FamilyIcon, familyIndex, useFamily } from '@box-ui/icons';

function Flag({ country }: { country: string }) {
  const flags = useFamily('flags');
  const entry = flags?.items.find((i) => i.slug === country);
  return entry ? <FamilyIcon entry={entry} shape="circle" size="s" /> : null;
}
```

Каждое семейство грузится динамическим `import()`: один только набор флагов весит около
трёх мегабайт, поэтому ничего не грузится, пока это не понадобится для отрисовки. Как и стили,
семейство лежит частями до 400 КБ (`src/data/families/<семейство>/<n>.json`). Запись,
для которой графики нет нигде, сохраняет своё имя из Figma и рисуется монограммой.

После правок в Figma:

```bash
FIGMA_TOKEN=figd_xxx npm run icons:figma   # → figma/<family>/<slug>.svg и manifest.json
npm run build:icons
```

Запасные источники: `flag-icons` (MIT), `@web3icons/core` (MIT) и `cryptocurrency-icons`
(CC0), `simple-icons` (CC0).

## Лицензии

Код — MIT. Иконки Solar — © 480 Design,
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
