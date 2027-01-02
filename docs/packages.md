# Пакеты

| Пакет                                  | Содержимое                                                                                                       |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [`@box-ui/tokens`](../packages/tokens) | CSS-переменные и типизированный JS-API токенов, сгенерированные из дампов Figma                                  |
| [`@box-ui/icons`](../packages/icons)   | 1254 UI-иконки × 6 стилей, плюс семейства «Флаги / Платежи / Бренды»                                             |
| [`@box-ui/react`](../packages/react)   | Button, Icon Button, Checkbox, Radio Button, Switch и Input из Figma на токенах: ни одного литерального значения |
| [`tokens/figma`](../tokens/figma)      | Дословные дампы переменных Figma и [инструкция по перевыгрузке](../tokens/figma/README.md)                       |
| [`apps/storybook`](../apps/storybook)  | Сайт документации — см. [Storybook](storybook.md)                                                                |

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
