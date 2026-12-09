# @box-ui/react

Компоненты из Figma — Button и Icon Button — на токенах box-ui: в
[`src/styles.css`](src/styles.css) нет ни одного литерального цвета, радиуса, размера или
кегля. Компонентов, которых нет в Figma, в пакете нет.

```tsx
import '@box-ui/react/styles.css';
import { BoxUIProvider, Button } from '@box-ui/react';

<BoxUIProvider theme="dark" accent="teal" radius="high" device="xs" iconStyle="bold">
  <Button>Обновить</Button>
  <Button family="status" status="negative" appearance="soft">
    Удалить
  </Button>
</BoxUIProvider>;
```

`BoxUIProvider` выставляет атрибуты `data-*` для мод Figma. `target="local"` (по умолчанию)
кладёт их на обёрточный `<div>`, поэтому на одной странице могут сосуществовать несколько
тем; `target="root"` пишет их на `<html>` и восстанавливает прежние значения при размонтировании.
Мода передаётся и поодиночке: `<BoxUIProvider accent="teal">` перекрашивает всё внутри, не
повторяя тему, — `@box-ui/tokens` переобъявляет зависимые переменные на элементе с собственным
`data-accent`, `data-contrast`, `data-radius`, `data-font` или `data-status`.

Все пути — из коллекций ❖ Theme, ❖ Responsive и ❖ State;
CSS-имя каждой переменной — её Web code syntax (`spacing/base/m` → `--spacing-m`).

| Компонент    | На какие токены опирается                                                                                                                                                                                                                      |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`     | `control/*` из Controls · State, `size/base/*` (высота и иконка), `spacing/base/*`, `rounding/base/m` · `l` · `xl` · `2xl`, `typography/body/*`, `typography/caption/*`, Sublabel — `control/*/content-muted`; фокус — `accent/border/default` |
| `IconButton` | как у `Button`, без подписи: квадрат `size/base/*`, иконка `size/base/*`; `aria-label` обязателен                                                                                                                                              |
