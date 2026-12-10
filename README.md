# box-ui

Дизайн-токены, иконки и React-примитивы, собранные из файла Figma Foundation – Core.

**→ [Открыть Storybook](https://egorovdnikita.github.io/box-ui/)** · [Файл Figma](https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core)

## Что умеет

- **Токены из Figma.** 1439 переменных в 17 коллекциях — CSS-переменные и типизированный JS-API, собранные из дословных дампов Figma.
- **Граф как в Figma.** Алиас Figma становится переходом `var()`, поэтому смена моды заново разрешает всё, что ниже. Ни одна тема не продублирована в коде компонентов.
- **Моды — атрибуты.** `data-theme` · `data-accent` · `data-contrast` · `data-radius` · `data-font` · `data-device` · `data-status` · `data-appearance` · `data-state` · `data-position` · `data-icon-style` свободно сочетаются, в том числе для части страницы.
- **Иконки.** 1254 UI-иконки в 6 стилях под именами и категориями Figma, плюс 197 флагов, 676 платёжных знаков и 24 бренда.
- **React-компоненты.** Button и Icon Button — как в Figma, ни одного литерального значения.
- **Storybook.** Каждую моду переменных Figma — тему, акцент, скругления, гарнитуру, устройство, статус, вид и состояние контрола — можно переключить вживую. Страницы токенов повторяют документацию Figma: значение в каждой моде, Code syntax, переход по алиасам, поиск и фильтры в адресе, `var(--…)` копируется по клику.
- **llms.txt.** Вся система одной машиночитаемой страницей; генерируется из модели токенов и поэтому не устаревает.

## Запуск

Нужен Node 22+ (в CI и `.nvmrc` — 24).

```bash
git clone https://github.com/egorovdnikita/box-ui.git
cd box-ui
npm install      # заодно собирает токены и иконки
npm run storybook
```

Storybook откроется на `http://localhost:6006`. Все проверки — `npm run check`: typecheck, lint, format, 46 тестов и сборка Storybook; тот же набор запускает CI.

## Стек

TypeScript · React · CSS Variables · Figma Variables · SVGO · Vitest

## Устройство

Коллекции разложены на три слоя: `◉ Primitives` — сырые литералы, `☯︎ Brand` — то, что меняет бренд, `◑ System` — то, из чего собираются компоненты.

| Пакет                               | Содержимое                                                                      |
| ----------------------------------- | ------------------------------------------------------------------------------- |
| [`@box-ui/tokens`](packages/tokens) | CSS-переменные и типизированный JS-API токенов, сгенерированные из дампов Figma |
| [`@box-ui/icons`](packages/icons)   | UI-иконки × 6 стилей и семейства «Флаги / Платежи / Бренды»                     |
| [`@box-ui/react`](packages/react)   | Button и Icon Button из Figma на токенах                                        |
| [`tokens/figma`](tokens/figma)      | Дословные дампы переменных Figma — источник сборки                              |
| [`apps/storybook`](apps/storybook)  | Сайт документации                                                               |

```tsx
import '@box-ui/tokens/css';
import { Button, IconButton } from '@box-ui/react';
import { Icon } from '@box-ui/icons';

<>
  <Button startIcon={<Icon name="check-circle" size="3xs" />}>Продолжить</Button>
  <IconButton aria-label="Настройки" icon={<Icon name="settings" size="3xs" />} />
</>;
```

## Документация

- [Паспорт проекта и правила для агентов](CLAUDE.md)
- [Граф переменных и переключатели мод](docs/variable-graph.md)
- [Пакеты](docs/packages.md)
- [Иконки](docs/icons.md)
- [Storybook и его публикация](docs/storybook.md)
- [Пересборка из Figma, проверки и работа с Claude](docs/development.md)
- **Виджет таблиц Variables.** В Figma Desktop импортируйте [manifest.json](plugins/variable-tables/manifest.json) через Widgets → Development → Import widget from manifest… и вставьте «Box UI · Таблицы коллекций» на холст. При вставке на текущей странице появится отдельный виджет для каждой локальной коллекции. В каждой таблице видны все группы и моды. Высота строк — 44 px. В обычной строке Code syntax показывает Web. Для числовой шкалы из трёх и более строк общая ячейка показывает шаблоны Web, Android и iOS. Группы Box UI получают одно описание, а у полупрозрачного цвета HEX и процент выведены отдельно. Если исходные описания изменились и для них ещё нет общей формулировки, виджет показывает актуальные описания по строкам. При синхронизации виджет читает цвета, интервалы, размеры и скругления из Variables с учётом мод экземпляра, а типографику — из стилей Body/M/Medium и Caption/L/Medium. Чтобы синхронизировать комплект, выберите любой виджет и нажмите «Обновить все таблицы» в его меню.
- [Перевыгрузка дампов Figma](tokens/figma/README.md)
- [Журнал аудитов](docs/AUDIT_LOG.md)
- [Аудит: состояние, решения и открытые пункты](docs/audits/2026-10-21-foundation-core.md)
- [Как вносить изменения](CONTRIBUTING.md)

## Лицензия

[MIT](LICENSE). Набор иконок Solar — © 480 Design, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
