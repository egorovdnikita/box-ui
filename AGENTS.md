# box-ui — правила для Claude

Дизайн-система box-ui. Один агент ведёт и Figma, и этот репозиторий: правит переменные и документацию в Figma через Figma MCP, затем в той же сессии синхронизирует код, проверяет и публикует. Пересылки между чатами и changelog-блоки не нужны.

## Источники

| Что                                   | Где                                                                                                      |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Figma                                 | Foundation – Core, fileKey `gbgGmuUBQ7sIfL256KaDXX` — источник правды для токенов, иконок и документации |
| Код                                   | этот репозиторий                                                                                         |
| Storybook                             | https://egorovdnikita.github.io/box-ui/                                                                  |
| Аудит и открытые пункты               | `docs/audits/2026-10-21-foundation-core.md`                                                              |
| Синхронизация спецификаций переменных | скилл `.claude/skills/sync-variable-documentation`                                                       |

Для работы с Figma нужен подключённый Figma MCP (`use_figma`). Перед первым вызовом `use_figma` загрузить скилл figma-use: через плагин Figma или ресурс `skill://figma/figma-use/SKILL.md`.

## Почему правка в Figma — это правка API

`tokens/figma/*.txt` и `tokens/figma/meta.json` — дословные дампы Figma и единственный источник сборки (`tokens/figma/README.md` описывает выгрузку и сверку FNV). Из Figma в код уходят:

- **ID коллекций** — в `MAP` выгрузочного скрипта; новая или пересозданная коллекция = правка `MAP` и `LAYERS` в `packages/tokens/scripts/build.mjs`;
- **Web code syntax** = имя CSS-переменной;
- **имена мод** = значения `data-*` (`Light` → `data-theme="light"`);
- **пути переменных** = ключи дампов и алиасов `@коллекция:путь`;
- **описания** — показываются в Storybook.

Переименование, удаление, смена code syntax, мод или коллекций — **breaking**, делается только после явного «да» владельца.

## Коллекции

| Коллекция (имя в Figma) | ID (`VariableCollectionId:…`) | Дамп           | Моды → атрибут                                                                                                                             |
| ----------------------- | ----------------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| ◉ Color                 | 7101:11364                    | prim-color     | Value                                                                                                                                      |
| ◉ Typography            | 7101:11365                    | prim-type      | Value                                                                                                                                      |
| ◉ Rounding              | 7101:11366                    | prim-rounding  | Value                                                                                                                                      |
| ◉ Spacing               | 7101:11367                    | prim-spacing   | Value                                                                                                                                      |
| ◉ Size                  | 7101:11368                    | prim-size      | Value                                                                                                                                      |
| ❖ Color                 | 6561:2                        | sys-color      | Value                                                                                                                                      |
| ★ Color                 | 7149:11357                    | brand-color    | Indigo · Teal · Lime · Fuchsia · Yellow · Monochrome → data-accent                                                                         |
| ★ Contrast              | 12031:237                     | brand-contrast | Default · Contrast → data-contrast                                                                                                         |
| ★ Rounding              | 6564:2                        | brand-rounding | Low · Medium · High · Full → data-radius                                                                                                   |
| ★ Typography            | 6564:14                       | brand-type     | Inter · Inter Display · Inter Tight · Inter Variable → data-font                                                                           |
| ★ Icon                  | 6567:2                        | brand-icon     | Bold … Outline → data-icon-style                                                                                                           |
| ❖ Theme                 | 6562:2                        | sys-theme      | Light · Dark → data-theme                                                                                                                  |
| ❖ Responsive            | 6566:2                        | sys-responsive | LG 1440+ · MD 1024–1439 · SM 768–1023 · XS 360–767 → data-device (lg · md · sm · xs; по умолчанию LG, диапазон в имени моды отбрасывается) |
| ❖ Status                | 8809:371                      | sys-status     | Positive · Warning · Negative · Information → data-status                                                                                  |
| ❖ Appearance            | 8986:485                      | sys-appearance | Solid · Soft · Outline · Ghost → data-appearance                                                                                           |
| ❖ State                 | 7990:245                      | sys-state      | Default · Hover · Active · Disabled → data-state                                                                                           |
| ❖ Position              | 11776:1373                    | sys-position   | Single · Row First · Row Last · Column First · Column Last · Middle → data-position                                                        |

Перед записью сверять ID заново: несовпадение = коллекцию пересоздали, сообщить.

Граф алиасов: Primitives → System · Color → Brand · Contrast → Brand · Color → Theme → Appearance → State; Status ← System · Color, Theme ← Status; Responsive ← Primitives, Brand · Rounding / Typography; Position ← Responsive (`rounding/base/*`). System · Color по факту — фундамент _под_ Brand (именованные шкалы и ахроматика для Monochrome). Brand · Contrast ссылается только на Primitives и System · Color, Brand · Color — только на Brand · Contrast, остальной Brand — на Primitives.

Страницы Figma: `⌘ Overview` · `◉ TOKENS` (Primitives, Brand, System) · `★ ICONS` (Master, System, Flags, Payments, Brands) · `❖ COMPONENTS` (Button, Icon Button, Checkbox, Radio Button, Switch, Focus, Input) · `Cover`. Имена страниц разделов начинаются с пробелов — искать по `name.trim()` или id.

Спецификации переменных — страницы `◉ TOKENS › Primitives`, `Brand`, `System`: карточка на коллекцию (фрейм верхнего уровня страницы), строка на группу. Они собраны из обычных фреймов без компонентов, все отступы, скругления, размеры и цвета привязаны к токенам. DocTable удалён полностью.

Настройки страницы (панель Page, без выделения) — одинаковые на всех страницах, кроме `Cover`, и обязательны для новой: фон `#1E1E1E`, моды ★ Color = Indigo, ★ Contrast = Default, ★ Icon = Bold, ★ Rounding = Low, ★ Typography = Inter, ❖ Theme = Dark.

## Конвенции переменных

- **Пути:** через `/`, нижний регистр, kebab-case; `<область>/<роль>/<свойство>/<вариант|состояние>`. Состояния только `default · hover · active · disabled`.
- **Code syntax:** все три платформы.
  - WEB `var(--<префикс>-<путь-через-дефис>)`, последний сегмент пути = последний сегмент имени. Префиксы: Primitives — без префикса (`--color-…`, `--spacing-…`, `--rounding-…`, `--size-…`, `--font-…`, `--line-…`, `--letter-…`, `--paragraph-…`); System · Color `--system-color-…`; Brand `--brand-…`; Theme — без префикса (`--surface-…`, `--accent-…`, `--status-…`, `--interaction-…`); Status `--status-…`; Position `--position-…`; Responsive `--type-…` / `--font-family-…` / `--spacing-…` / `--rounding-…` / `--size-…`; Appearance `--control-appearance-…`; State `--control-…`.
  - ANDROID = camelCase имени из WEB (`--color-red-500` → `colorRed500`); iOS = `<Категория>.<camelCase>`, где категория `Color` для цветов, иначе `Typography` / `Rounding` / `Spacing` / `Size` / `Icon` по корню пути.
  - WEB уникален во всём файле.
- **Скоупы:** никогда `ALL_SCOPES`. Проводка — пустые скоупы: Primitives, System · Color, Brand, Status, Appearance, `interaction/*` в Theme. Токен, который код использует напрямую, обязан иметь скоуп (сейчас это `interaction/disabled/*` и `CORNER_RADIUS` у Position).
- **Описания:** одна фраза по-русски, без значений; обязательны везде, повтор у шагов одной шкалы допустим.
- **Значения:** литералы только в Primitives, выше — алиасы (исключение — строки Brand · Typography и Brand · Icon: значение задаёт мода); полупрозрачность поверх алиаса — штатная форма Figma (`alpha(…)` в дампе).
- **Brand · Color:** `solid/*`, `alpha/*`, `on-solid`, `on-solid-muted`, `on-solid-alpha/*`, `contrast`, `static/{fill|content}/{default|hover|active}`; всё зеркально в `inverse/`. Слово `control` в бренде не использовать.
- **Публикация:** файл не публикуется как библиотека, `Hide from publishing` не используется.

## Протокол любой правки

1. **Прочитать.** Read-only `use_figma`: ID коллекций, моды, имена в зоне правки, все ссылки на них (алиасы во всех модах, привязки в компонентах и стилях), использование в коде (`grep` по `packages/`, `apps/`, `scripts/`, `tests/`).
2. **План** с перечнем путей и пометкой breaking / non-breaking. Breaking — только после «да».
3. **Figma:** одна запись на коллекцию или страницу; вернуть ID изменённого.
4. **Проверка Figma:** битых алиасов 0, `ALL_SCOPES` 0, WEB уникален, у новых переменных code syntax ×3 и описание.
5. **Документация в Figma** — по скиллу `sync-variable-documentation`: обновить затронутые карточки спецификаций (строки, описания, Code Syntax на трёх платформах, моды), найти старые имена в текстах на всех страницах; скриншот изменённой карточки.
6. **Репо:** перевыгрузить затронутые дампы и `meta.json` через `use_figma` по `tokens/figma/README.md`, сверить FNV-суммы с Figma, поправить код при переименованиях, `npm run check`.
7. **Коммит и публикация:** понятное сообщение коммита с перечнем breaking-изменений, пуш в `main`. Storybook публикуется сам после зелёного `Check` (воркфлоу `storybook.yml`); проверить, что публикация прошла, и открыть сайт.
8. **Аудит:** запись в `docs/AUDIT_LOG.md`; решения владельца — в его раздел «Сознательно не трогаем»; статус открытого пункта — в `docs/audits/2026-10-21-foundation-core.md`.

## Иконки

Источник — Foundation – Core: страницы `Flags`, `Payments`, `Brands`, UI-иконки на `System`; `Master` и `Tech` в пакет не входят, служебный `Wrapper` не выгружается. Имена Payments — `<Имя> (<TICKER>)`, без повторов и коллизий slug.

- **Состав** — `packages/icons/src/figma-families.json`, сверять с Figma по FNV имён страницы.
- **Графика** — `npm run icons:figma` (нужен `FIGMA_TOKEN` со scope `file_content:read` в окружении, не в чате) пишет в `packages/icons/figma/<family>/` через SVGO с префиксами id. Иконку тяжелее 50 КБ экспорт не берёт и пишет в `overBudget` манифеста; сборка берёт для неё открытую поставку того же знака. UI-иконки: состав и имена — `packages/icons/src/figma-ui-icons.json` со страницы `System`; геометрия — из Solar (`@iconify-json/solar`) по имени или по полю `solar`, а иконки без пары в Solar — из `packages/icons/figma/ui-icons/`. Новая или переименованная UI-иконка = правка `figma-ui-icons.json` (имя уникально, пара в Solar сверена по геометрии), `npm run build:icons`.
- Переименование, удаление или перерисовка иконки в Figma = правка `figma-families.json`, перевыгрузка, `npm run build:icons`.

## Матрицы компонентов в Figma

В матрицах Figma и в Size на панели Controls Storybook показывай размеры от большего к меньшему, как у Button и Icon Button. Полная шкала — XXL, XL, L, M, S, XS, XXS. Для Checkbox, Radio Button, Switch и Input — L, M, S. Пропускай отсутствующие размеры, сохраняя порядок. Перемещай колонки сетки вместе с заголовками и проверяй каждый ряд. Figma берёт начальный вариант из левой верхней ячейки. Сохраняй исходный размер примеров и значение по умолчанию в коде.

## Focus

Используй экземпляр общего мастера Focus (`15762:337`) на кнопке, индикаторе или рамке поля. Привяжи видимость к свойству Focus, каждый угол к той же переменной, что у родителя. Растяни по обеим осям с отступом −2 px. Рамка снаружи толщиной 2 px использует `accent/border/default`. В коде добавляй компонент в общее правило `:focus-visible` и проверяй переход Tab без изменения размеров.

## Тексты компонентов

Для всех новых и изменяемых компонентов применяй [словарь текстовых ролей](docs/component-text.md). Имя текстового слоя, его значение по умолчанию в мастере Figma и исходный текст в Storybook должны совпадать. Выбирай роль по смыслу. Для действия или выбора используй `Label`, для краткого дополнения действия — `Sublabel`, для пояснения — `Description`, для ошибки — `Error`. Пара `Title` и `Subtitle` относится к заголовку самостоятельного блока. Проверяй также скрытые слои. Предметный текст допустим в экземплярах документации и продуктовых макетах.

## Storybook

Storybook стандартный, как у известных дизайн-систем (ориентир — VKUI): всё, что владелец просит, делается штатными средствами Storybook и его официальными аддонами, а не своей вёрсткой.

- **Тулбар:** штатные инструменты (перемонтирование, линейки, контуры, масштаб, полный экран) и отдельная кнопка на каждую моду страницы — «Тема», «Акцент», «Скругление», «Гарнитура», «Устройство», «Иконки».
- **Подписи Controls.** У всех компонентов сохраняй регистр и пробелы из Figma, как у Button и Icon Button. Для размеров используй L, M, S, для вариантов и мод — Left, Solid, Row First. Бери общие переключатели из `apps/storybook/stories/components/controls.ts`. Перед публикацией сверяй видимые подписи в Controls.
- **Наследование.** Общие моды страницы доступны только в тулбаре Storybook. ★ Rounding наследуется по умолчанию. Для исключения закрепи существующую моду на экземпляре или родительском фрейме. Отдельный Rounding в Controls, новая мода и токены компонента для этого не нужны.
- **Canvas компонента.** Используй штатный `layout: 'centered'`, как у Button и Icon Button. По умолчанию компонент стоит на общем фоне Canvas без собственной подложки и дополнительных отступов. Для Full Width задавай только доступную ширину прозрачного контейнера, как у Button.
- **Компонент:** история с тегом `component` (панель аддонов открывается сама, на страницах документации закрывается), одна история с переключателями во вкладке Controls — свойства варианта из Figma и применимые компонентные моды (Status, Appearance, State, Position). Моды компонента не выносить в общий тулбар. Вкладки: Controls, Actions, Interactions (`play`), Accessibility (`@storybook/addon-a11y`), Design (ссылка на узел Figma, `@storybook/addon-designs`), Code (`docs.codePanel`).
- **Не верстать** своё там, где у Storybook есть штатная панель, вкладка или контрол, и не делать их на вид иначе, чем в Storybook.
- Страницы токенов и иконок — документация: панель аддонов на них скрыта.

## Не делать

- Удалять переменные без проверки потребителей.
- Пересоздавать коллекцию ради переименования (только `collection.name = …`, ID сохраняется).
- Detach инстансов в компонентах.
- Вставлять компоненты в спецификации переменных.
- Трогать `Cover`.
- Трогать без запроса то, что в разработке: Overview, Button (описания, иконки, фреймы спецификаций).

## Ограничения

Figma MCP работает через Plugin API: узлы, переменные, стили, компоненты. Не видит историю чатов Figma-агента, версии и комментарии, не публикует библиотеку. Ответ ограничен ~20 КБ — крупные коллекции выгружать частями.
