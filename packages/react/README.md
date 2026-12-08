# @box-ui/react

Намеренно небольшой набор React-примитивов, единственная задача которых — доказать, что
граф токенов работает: в [`src/styles.css`](src/styles.css) нет ни одного литерального
цвета, радиуса, размера или кегля.

```tsx
import '@box-ui/react/styles.css';
import { Badge, BoxUIProvider, Button, Card, Input, Stack, Text } from '@box-ui/react';

<BoxUIProvider theme="dark" accent="bright" radius="high" device="mobile" iconStyle="bold">
  <Card>
    <Text variant="h4">Оплата</Text>
    <Badge family="status" status="positive">
      Активна
    </Badge>
    <Button>Обновить</Button>
  </Card>
</BoxUIProvider>;
```

`BoxUIProvider` выставляет атрибуты `data-*` для мод Figma. `target="local"` (по умолчанию)
кладёт их на обёрточный `<div>`, поэтому на одной странице могут сосуществовать несколько
тем; `target="root"` пишет их на `<html>` и восстанавливает прежние значения при размонтировании.
Мода передаётся и поодиночке: `<BoxUIProvider accent="bright">` перекрашивает всё внутри, не
повторяя тему, — `@box-ui/tokens` переобъявляет зависимые переменные на элементе с собственным
`data-accent`, `data-radius` или `data-font`.

`Input` берёт `id` из `useId` (явный `id` главнее), так что поля с одинаковой подписью не
путаются; подсказка или ошибка попадают в `aria-describedby` и читаются вместе с полем.

Все пути — из коллекций System · Theme, System · Responsive и Controls · State;
CSS-имя каждой переменной — её Web code syntax (`spacing/base/m` → `--spacing-m`).

| Компонент    | На какие токены опирается                                                                                                                                                                                                                                                                                          |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `Text`       | `typography/*` из System · Responsive; цвет — `surface/base/content/*`, `accent/content/on-soft/default`, `status/content/on-surface/default`, `interaction/disabled/content`                                                                                                                                      |
| `Stack`      | `spacing/base/*` (проп `gap`)                                                                                                                                                                                                                                                                                      |
| `Card`       | `surface/base/fill/raised`, `surface/base/fill/layer-subtle`, `surface/base/border/default`, `surface/base/content/strong`, `rounding/base/l`, `spacing/base/m`                                                                                                                                                    |
| `Button`     | `control/*` из Controls · State, `size/base/*` (высота и иконка), `spacing/base/*`, `rounding/base/m` · `l` · `xl` · `2xl`, `typography/body/*`, `typography/caption/*`, Sublabel — `control/*/content-muted`; фокус — `accent/border/default`                                                                     |
| `IconButton` | как у `Button`, без подписи: квадрат `size/base/*`, иконка `size/base/*`; `aria-label` обязателен                                                                                                                                                                                                                  |
| `Badge`      | `control/*` (пропы `family` / `appearance` / `status`), `size/base/3xs`, `spacing/base/4xs`, `rounding/base/3xs`, `typography/caption/l`                                                                                                                                                                           |
| `Input`      | `surface/base/border/default`, `surface/base/border/strong`, `surface/base/fill/raised`, `surface/base/content/*`, `size/base/l`, `rounding/base/s`; фокус — `accent/border/default`, `accent/fill/solid`; ошибка — `status/fill/solid`, `status/content/on-surface/default`; выключено — `interaction/disabled/*` |
