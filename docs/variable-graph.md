# Граф переменных

Файлы Figma — не плоские списки токенов, а цепочка коллекций, где каждый слой ссылается на
нижний. Эта цепочка сохранена в CSS один в один: алиас Figma становится переходом `var()`,
поэтому переключение моды заново разрешает всё, что ниже, ровно как в Figma. Ни одна тема
не продублирована в коде компонентов.

```
◉ Primitives · Color       585 ─┐
◉ Primitives · Spacing      48  │
◉ Primitives · Rounding     50  ├─ сырые литералы, одна мода «Value»
◉ Primitives · Size         48  │
◉ Primitives · Typography  115 ─┘
    │
    ├─ ◑ System · Color       71   именованные роли над палитрой
    │      │
    │      └─ ◑ System · Status    11  [data-status]  Positive · Warning · Negative · Information
    │               │
    ├─ ☯︎ Brand · Contrast    167   [data-contrast]  Default · Contrast
    │      │
    │      └─ ☯︎ Brand · Color   47   [data-accent]  Indigo · Teal · Lime · Fuchsia · Yellow · Monochrome
    │      │        │
    │      └────────┴─ ◑ System · Theme   98  [data-theme]  Light · Dark
    │                        │
    │                        └─ ◑ Controls · Appearance  40  [data-appearance]  Solid · Soft · Outline · Ghost
    │                                   │
    │                                   └─ ◑ Controls · State  16  [data-state]
    │                                            Default · Hover · Active · Disabled
    ├─ ☯︎ Brand · Rounding     18   [data-radius]      Low · Medium · High · Full
    ├─ ☯︎ Brand · Typography   18   [data-font]        Inter · Inter Display · Inter Tight · Inter Variable · SF Pro Rounded
    ├─ ☯︎ Brand · Icon          1   [data-icon-style]  Bold … Outline
    │
    └─ ◑ System · Responsive  84   [data-device]      LG · MD · SM · XS
           │
           └─ ◑ System · Position  40  [data-position]  Single · Row First · Row Last ·
                                            Column First · Column Last · Middle
```

Один цвет от начала до конца:

```
--accent-fill-solid                   [data-theme]   System · Theme
  └─ var(--brand-color-solid-500)           [data-accent]  Brand · Color
       └─ var(--brand-contrast-indigo-solid-500)  [data-contrast]  Brand · Contrast
            └─ var(--color-indigo-500)       Primitives · Color (фиксировано)
                 └─ #6366f1
```

Кнопка добавляет к этой цепочке ещё два переключаемых слоя — и ни один из них не описан
в CSS компонента повторно:

```
--control-accent-fill                             [data-state]       Controls · State
  └─ var(--control-appearance-accent-fill-default)          [data-appearance]  Controls · Appearance
       └─ var(--interaction-accent-solid-fill-default)  [data-theme]  System · Theme
            └─ var(--accent-fill-solid)
                 └─ var(--brand-color-solid-500)       [data-accent]      Brand · Color
                      └─ var(--color-indigo-500)            → #6366f1
```

Радиус проходит через два переключаемых слоя:

```
--rounding-xl           [data-device]  System · Responsive  LG, MD, SM → xl · XS → xl-plus (+2 px)
  └─ var(--brand-rounding-xl)        [data-radius]  Brand · Rounding     Low 16 · Medium 20 · High 24 · Full 32
       └─ var(--rounding-20)                Primitives · Rounding
            └─ 20px
```

## Переключатели

| Атрибут           | Коллекция Figma       | Значения                                                                | По умолчанию |
| ----------------- | --------------------- | ----------------------------------------------------------------------- | ------------ |
| `data-theme`      | System · Theme        | `light` `dark`                                                          | `light`      |
| `data-accent`     | Brand · Color         | `indigo` `teal` `lime` `fuchsia` `yellow` `monochrome`                  | `indigo`     |
| `data-contrast`   | Brand · Contrast      | `default` `contrast` — контрастная версия цвета, контент чёрный         | `default`    |
| `data-radius`     | Brand · Rounding      | `low` `medium` `high` `full`                                            | `low`        |
| `data-font`       | Brand · Typography    | `inter` `inter-display` `inter-tight` `inter-variable` `sf-pro-rounded` | `inter`      |
| `data-device`     | System · Responsive   | `lg` `md` `sm` `xs`                                                     | `lg`         |
| `data-status`     | System · Status       | `positive` `warning` `negative` `information`                           | `positive`   |
| `data-appearance` | Controls · Appearance | `solid` `soft` `outline` `ghost`                                        | `solid`      |
| `data-state`      | Controls · State      | `default` `hover` `active` `disabled`                                   | `default`    |
| `data-icon-style` | Brand · Icon          | `bold` `bold-duotone` `broken` `line-duotone` `linear` `outline`        | `bold`       |
| `data-position`   | System · Position     | `single` `row-first` `row-last` `column-first` `column-last` `middle`   | `single`     |

`data-state` руками обычно не выставляют: `@box-ui/tokens/css/controls.css` отображает моды
этой коллекции на `:hover`, `:active` и `:disabled` для любого элемента с атрибутом
`data-box-control`. Выставить его вручную полезно, чтобы показать все состояния разом.

Они свободно сочетаются:

<!-- prettier-ignore -->
```html
<html data-theme="dark" data-accent="lime" data-radius="high" data-device="xs">
```

## Переключение для части страницы

Кастомное свойство подставляется **там, где объявлено**, а не там, где прочитано:
`--accent-fill-solid: var(--brand-color-solid-500)` разрешается на том
элементе, который его объявил. Поэтому переопределение одного лишь `data-accent` у потомка
не дотянется до токена Mode, который `<html>` уже разрешил.

Значит, переключая моды для поддерева, ставьте **все атрибуты на один элемент**.
Тогда каждый слой переобъявляется здесь же и вся цепочка разрешается локально — именно так
две темы уживаются на одной странице.

<!-- prettier-ignore -->
```html
<!-- работает: вся цепочка переобъявляется здесь -->
<div data-theme="dark" data-accent="lime" data-contrast="contrast" data-radius="high" data-font="inter" data-device="md"
     data-status="positive" data-appearance="solid" data-state="default">

<!-- не работает: токены System · Theme уже разрешены выше -->
<div data-accent="lime">
```

`@box-ui/tokens/css/adaptive.css` необязателен: он берёт тёмную тему из
`prefers-color-scheme`, а брейкпоинты XS (до 767px), SM (768–1023px) и MD (1024–1439px) — по ширине окна; от 1440px действует LG, но только когда документ сам не выставил эти
атрибуты.

Прозрачные ступени палитры Figma хранит не как отдельный цвет, а как «вот эта ступень, на
N%». В CSS это выводится через `color-mix(in srgb, … N%, transparent)`, поэтому правка
базовой шкалы двигает за собой и все её полупрозрачные производные.
