# box-ui

Дизайн-токены, иконки и React-примитивы, собранные из файла Figma Foundation – Core.

**→ [Открыть Storybook](https://egorovdnikita.github.io/box-ui/)** · [Файл Figma](https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core)

## Что умеет

- **Токены из Figma.** 1465 переменных в 17 коллекциях — CSS-переменные и типизированный JS-API, собранные из дословных дампов Figma.
- **Граф как в Figma.** Алиас Figma становится переходом `var()`, поэтому смена моды заново разрешает всё, что ниже. Ни одна тема не продублирована в коде компонентов.
- **Моды — атрибуты.** `data-theme` · `data-accent` · `data-contrast` · `data-radius` · `data-font` · `data-device` · `data-status` · `data-appearance` · `data-state` · `data-position` · `data-icon-style` свободно сочетаются, в том числе для части страницы.
- **Иконки.** 1254 UI-иконки в 6 стилях под именами и категориями Figma, плюс 197 флагов, 676 платёжных знаков и 24 бренда.
- **React-компоненты.** [Каталог из 35 компонентов](https://egorovdnikita.github.io/box-ui/?path=/story/components-catalog--overview) показывает все семейства на одной странице. Нажмите на карточку для настройки свойств и перехода к макету в Figma. [Дорожная карта компонентов](docs/component-roadmap.md) объясняет, где использовать слоты, и задаёт порядок проверки.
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

| Пакет                               | Содержимое                                                                          |
| ----------------------------------- | ----------------------------------------------------------------------------------- |
| [`@box-ui/tokens`](packages/tokens) | CSS-переменные и типизированный JS-API токенов, сгенерированные из дампов Figma     |
| [`@box-ui/icons`](packages/icons)   | UI-иконки × 6 стилей и семейства «Флаги / Платежи / Бренды»                         |
| [`@box-ui/react`](packages/react)   | Поля, кнопки, навигация, карточки, индикаторы, окна и уведомления на токенах Box UI |
| [`tokens/figma`](tokens/figma)      | Дословные дампы переменных Figma — источник сборки                                  |
| [`apps/storybook`](apps/storybook)  | Сайт документации                                                                   |

```tsx
import '@box-ui/tokens/css';
import { Button, Checkbox, IconButton } from '@box-ui/react';
import { Icon } from '@box-ui/icons';

<>
  <Button startIcon={<Icon name="check-circle" size="3xs" />}>Продолжить</Button>
  <Checkbox label="Уведомления" />
  <IconButton aria-label="Настройки" icon={<Icon name="settings" size="3xs" />} />
</>;
```

## Документация

- [Паспорт проекта и правила для агентов](AGENTS.md)
- [Граф переменных и переключатели мод](docs/variable-graph.md)
- [Тексты компонентов и названия слоёв](docs/component-text.md)
- [Пакеты](docs/packages.md)
- [Иконки](docs/icons.md)
- [Storybook и его публикация](docs/storybook.md)
- [Пересборка из Figma, проверки и работа с Claude](docs/development.md)
- **Виджет Variable Tables.** Импортируйте [manifest.json](plugins/variable-tables/manifest.json) в Figma Desktop через Widgets → Development → Import widget from manifest…. Вставьте виджет, чтобы создать таблицы недостающих локальных коллекций. Нажмите на таблицу и выберите «Обновить эту таблицу» или «Обновить все таблицы в файле». В Primitives шкалы используют общую ячейку с шаблонами Web, Android и iOS. В Brand и System каждая строка показывает Web. Высота строки — 44 px. В файлах без коллекций и текстовых стилей Box UI виджет использует встроенную тёмную тему с Inter. В Foundation он учитывает моды экземпляра. Если таблицы уже есть для всех коллекций, новый экземпляр служит кнопкой «Обновить все таблицы». Widget API не поддерживает нативные привязки внутренних ячеек в инспекторе Figma. Для публикации в Figma используйте [иконку PNG 128 × 128](plugins/variable-tables/assets/widget-icon.png).
- [Перевыгрузка дампов Figma](tokens/figma/README.md)
- [Журнал аудитов](docs/AUDIT_LOG.md)
- [Аудит: состояние, решения и открытые пункты](docs/audits/2026-10-21-foundation-core.md)
- [Как вносить изменения](CONTRIBUTING.md)

## Лицензия

[MIT](LICENSE). Набор иконок Solar — © 480 Design, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
