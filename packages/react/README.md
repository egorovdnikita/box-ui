# @box-ui/react

[Каталог Box UI](https://egorovdnikita.github.io/box-ui/?path=/story/components-catalog--overview) объединяет 35 компонентов из Figma. В пакете 34 семейства React-компонентов. Общая рамка Focus реализована в CSS и доступна в каталоге отдельно. Цвета, размеры, скругления и типографика следуют за токенами Box UI.

```tsx
import '@box-ui/react/styles.css';
import { BoxUIProvider, Button, Checkbox } from '@box-ui/react';

<BoxUIProvider theme="dark" accent="teal" radius="high" device="xs" iconStyle="bold">
  <Checkbox label="Уведомления" description="О новых сообщениях" />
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

| Компонент     | На какие токены опирается                                                                                                                                                                                                                      |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Button`      | `control/*` из Controls · State, `size/base/*` (высота и иконка), `spacing/base/*`, `rounding/base/m` · `l` · `xl` · `2xl`, `typography/body/*`, `typography/caption/*`, Sublabel — `control/*/content-muted`; фокус — `accent/border/default` |
| `IconButton`  | как у `Button`, без подписи: квадрат `size/base/*`, иконка `size/base/*`; `aria-label` обязателен                                                                                                                                              |
| `Checkbox`    | `rounding/compact/*` из Position, `size/base/*`, `spacing/base/*`, цвета из State и Theme                                                                                                                                                      |
| `RadioButton` | `rounding/base/full`, `size/base/*`, `spacing/base/*`, нейтральная обводка и акцентная заливка из State                                                                                                                                        |
| `Switch`      | `rounding/base/full`, `size/base/*`, `spacing/base/min`, цвета дорожки из State и `surface/achromatic/light/fill/solid` для бегунка                                                                                                            |
| `Input`       | Высоты `size/base/3xl`, `2xl`, `xl`, углы `rounding/l` из Position, нейтральная заливка и обводка ошибки из State                                                                                                                              |
| `Textarea`    | Те же цвета и углы, что у Input. Высоту задают строки Body/M, подпись Caption/L и отступы `spacing/base/xs`, `2xs`, `3xs`                                                                                                                      |

## Focus

Клавиша Tab переводит фокус на элемент. У Button и Icon Button рамка повторяет
контур кнопки, у Checkbox, Radio Button и Switch охватывает только индикатор.
У Input и Textarea рамка охватывает поле вместе с иконками.
Обводка и зазор по 2 px не меняют размеры элемента. Цвет рамки задаёт
`accent/border/default`. На части фонов контраст рамки ниже 3∶1.

В Figma Focus — общий вложенный компонент. В React ту же задачу выполняет
`:focus-visible` без дополнительного элемента в порядке Tab. В истории
[Focus](https://egorovdnikita.github.io/box-ui/?path=/story/components-focus--variants)
выберите Component и выключите Focus, чтобы проверить переход с клавиатуры.
Включённый Focus показывает рамку для сравнения, не перемещая фокус ввода.
У отключённого элемента рамка скрыта.

## Checkbox

У Checkbox один тип. Пустой индикатор использует нейтральную рамку, выбранный и частично выбранный — акцент бренда. Ошибка относится к проверке поля. При переходе со старого API удалите `family` и `status`. Для ошибки передайте сообщение в `error`.

По умолчанию у Checkbox размер M, подпись справа и ширина по содержимому.
`fullWidth` растягивает кликабельную строку. При `labelPosition="left"` индикатор
переходит к правому краю. В таблице без видимой подписи задайте `aria-label` или `aria-labelledby`.

```tsx
<Checkbox label="Выбрать всё" checked={someSelected ? 'mixed' : allSelected}
  onChange={event => selectAll(event.currentTarget.checked)} />
<Checkbox aria-label="Выбрать строку" defaultChecked />
<Checkbox label="Получать письма" description="Раз в неделю" fullWidth labelPosition="left" />
```

`checked` принимает `false`, `true` и `'mixed'`. Для формы без внешнего состояния
есть `defaultChecked`. Пояснение и ошибка связаны с полем через `aria-describedby`.
В Disabled выбор сохраняется, фокус и сообщение об ошибке скрыты.

Радиус по умолчанию наследуется. В Figma задайте ★ Rounding на экземпляре
или контейнере, для возврата выберите Auto. В коде для такого исключения задайте
`data-radius` на контейнере. Свойство `radius` у Checkbox задаёт тот же атрибут
на корневом элементе экземпляра. Low, Medium и High дают 4, 6 и 8 px. В Full все углы
получают 9999 px даже внутри группы. Остальные компоненты сохраняют свои шкалы.

## Radio Button

Для одного выбора из нескольких вариантов задайте полям одинаковый `name` и разные
`value`. Браузер переключает выбор стрелками, снимает его с предыдущего пункта
и отправляет значение выбранного поля. Повторный клик сохраняет выбор.
Для начального выбора используйте `defaultChecked`, для управляемого — `checked` и `onChange`.

```tsx
<fieldset aria-describedby={error ? 'delivery-error' : undefined}>
  <legend>Способ доставки</legend>
  <RadioButton name="delivery" value="courier" label="Курьером" description="Завтра с 10 до 14 часов" required />
  <RadioButton name="delivery" value="pickup" label="Самовывоз" required />
  {error && (
    <p id="delivery-error" role="alert">
      Выберите способ доставки
    </p>
  )}
</fieldset>
```

Ошибка относится ко всей группе. У каждого варианта есть `Label` и необязательное
пояснение `Description`. Без видимого текста передайте `aria-label` или `aria-labelledby`.
Размеры S, M и L, положение подписи и `fullWidth` работают как у Checkbox.
Индикатор всегда круглый. Внутренняя точка занимает половину его диаметра.

## Switch

Используйте Switch для настройки, которая применяется сразу. Название остаётся
одинаковым при включении и выключении. Для выбора нескольких пунктов с последующей
отправкой формы используйте Checkbox.

```tsx
<Switch
  label="Уведомления"
  description="О новых сообщениях"
  checked={enabled}
  onChange={(event) => setEnabled(event.currentTarget.checked)}
/>
```

Для начального состояния без внешнего управления передайте `defaultChecked`.
Переключатель реагирует на нажатие по всей строке и на пробел в фокусе.
Если подпись скрыта, задайте `aria-label` или `aria-labelledby`. Для строки
настроек с бегунком у правого края используйте `labelPosition="left"` и `fullWidth`.

На LG размеры S, M и L соответствуют дорожкам 28 × 16, 36 × 20 и 44 × 24 px.
Белый бегунок имеет пропорции 5:4 и отступ 2 px от края. Для M это 20 × 16 px.
При смене темы и скругления форма дорожки и бегунка сохраняется. В режиме
сокращённого движения положение меняется без анимации.

## Input

[Input в Storybook](https://egorovdnikita.github.io/box-ui/?path=/story/components-input--variants)
принимает одну строку. По умолчанию размер M и нейтральная заливка Solid.
Ширину задаёт контейнер. На LG высоты L, M, S равны 56, 48 и 44 px.
Через `appearance` доступны `solid`, `soft`, `outline` и `ghost`.

В пустом поле подпись находится внутри по центру. При фокусе она поднимается
и уменьшается с 14 до 12 px. Под ней появляется пример ввода. Если значение
есть, подпись остаётся наверху даже после выхода из поля. При сокращённом
движении положение меняется без анимации.

Типы поля — `text`, `email`, `tel`, `url`, `password` и `search`. Для управления значением
используйте `value` и `onChange`, для начального заполнения — `defaultValue`.

```tsx
<Input
  type="email"
  name="email"
  autoComplete="email"
  label="Электронная почта"
  placeholder="name@example.com"
  description="Пришлём код для входа"
  startIcon={<Icon name="letter" />}
  clearable
  required
/>
<Input label="Вес" inputMode="decimal" suffixText="кг" />
<Input label="Пароль" type="password" passwordToggle autoComplete="current-password" />
<Input label="Название" maxLength={100} showCounter />
```

Префикс `prefixText` и суффикс `suffixText` не попадают в данные формы.
Кнопка очистки возвращает фокус полю и вызывает `onChange`. Счётчик использует
ту же длину строки, что и нативный `maxLength`. В Figma текст Counter задаётся вручную.
В Storybook режим Content задаёт начальное заполнение. Для обычного ввода
оставьте Empty и выключите принудительный Focus.

Без видимой подписи задайте `aria-label` или `aria-labelledby`. Пояснение и сообщение
`error` прикрепляются к полю вместе с внешним `aria-describedby`.
`startIcon` и `endIcon` предназначены для декоративных иконок.
В `readOnly` текст можно выделить и скопировать. В `disabled` поле пропускается
при переходе с клавиатуры, введённое значение сохраняется, ошибка и рамка Focus скрыты.
При подготовке такого макета в Figma выберите Validation = Default и выключите Focus.

## Textarea

[Textarea в Storybook](https://egorovdnikita.github.io/box-ui/?path=/story/components-textarea--variants)

Многострочное поле для комментариев и других развёрнутых ответов. В пустом поле
подпись стоит у первой строки, при фокусе поднимается на 8 px и уменьшается с 14 до 12 px.
Подпись остаётся видимой при прокрутке. Enter добавляет перенос строки.

```tsx
<Textarea label="Комментарий" name="comment" rows={3} maxRows={8} maxLength={500} showCounter clearable />
<Textarea label="Заметка" rows={5} autoGrow={false} />
```

По умолчанию видно три строки. Поле растёт до восьми, затем прокручивается внутри.
Перенос по ширине тоже занимает строку. При `autoGrow={false}` высоту задаёт `rows`.
Минимум — одна строка. Если `maxRows` меньше `rows`, приоритет у `rows`.

Размеры L, M, S задают вертикальные отступы 16, 12 и 8 px. Высота поля с подписью
и тремя строками составляет 102, 94 и 86 px. Оформление, доступное имя, пояснение,
ошибка, очистка, счётчик и декоративные иконки работают как у Input.
В Figma задайте текст в Value. В прототипе Enter показывает заготовленный пример,
а в Storybook можно вводить свой текст и менять число строк.

## Выбор и ввод

Для выбора одного значения из длинного списка используйте Select. Для нескольких коротких вариантов на одной строке подойдёт SegmentedControl. Если выбор меняет видимый раздел страницы, используйте Tabs.

```tsx
const options = [
  { value: 'day', label: 'День' },
  { value: 'week', label: 'Неделя' },
  { value: 'month', label: 'Месяц' },
];

<Select label="Период" options={options} name="period" />
<SegmentedControl label="Масштаб" options={options} defaultValue="week" />
<NumberInput label="Количество" min={1} max={20} defaultValue={2} />
<Slider label="Громкость" min={0} max={100} defaultValue={50} />
<FileUpload label="Документ" name="attachment" accept=".pdf" />
<PinInput label="Код подтверждения" length={6} masked />
```

В Slider и NumberInput параметры диапазона задают допустимые границы и шаг. В NumberInput две IconButton и поле выровнены по высоте. Кнопки становятся недоступны на границах диапазона. FileUpload принимает файлы по клику и перетаскиванием. Для нескольких файлов включите `multiple`, для ограничений задайте `maxFiles` и `maxFileSize`. Отправку на сервер выполняет приложение. PinInput использует одно нативное поле и поддерживает вставку кода целиком. Не записывайте коды в аналитику.

## Навигация

Link ведёт по ссылке, Breadcrumbs показывает путь. В Tabs и Menu у каждого пункта есть стабильное значение `value` и подпись `label`. Для одиночного пункта есть MenuItem. В Pagination номер первой страницы равен единице.

```tsx
<Link href="/projects">Проекты</Link>
<Breadcrumbs items={[{ label: 'Проекты', href: '/projects' }, { label: 'Файлы', href: '/projects/files' }]} />
<Tabs aria-label="Разделы" items={options} />
<Pagination pageCount={8} defaultPage={2} />
<Accordion label="Как получить доступ?">Обратитесь к администратору проекта.</Accordion>
<Menu aria-label="Режим просмотра" items={options} />
<Tooltip description="Подробнее о режиме"><Button size="s">Справка</Button></Tooltip>
```

Вкладки переключаются горизонтальными стрелками, пункты меню — вертикальными. У Tooltip сохраняйте самостоятельное доступное имя у элемента, к которому относится подсказка.

## Данные и обратная связь

Avatar показывает фотографию, инициалы или иконку. Badge обозначает статус, Tag — категорию, которую можно удалить через `onRemove`. Смежным Tag задайте `position="row-first"`, `position="middle"` и `position="row-last"`. Divider разделяет группы. Counter показывает число или точку. У Avatar оба индикатора можно включить независимо.

При известной доле выполнения выберите Progress. При неизвестной длительности подойдёт Spinner. Когда известна форма будущего содержимого, используйте Skeleton. Alert остаётся на странице рядом с контекстом сообщения. Alert и Toast принимают `status` для смысла и `appearance` для оформления. Например, `status="positive" appearance="solid"` показывает подтверждение на сплошной заливке.

```tsx
<Avatar alt="Анна Белова" initials="АБ" />
<Badge status="positive">Готово</Badge>
<Tag label="Архив" onRemove={removeFilter} />
<Divider />
<Counter value={8} />
<Counter dot aria-label="Есть новые сообщения" />
<Avatar alt="Профиль" initials="АБ" counter="dot" badge="VIP" />
<Progress label="Загрузка" value={60} showLabel showValue />
<Spinner label="Загрузка" />
<Skeleton shape="line" />
<Alert title="Изменения сохранены" status="positive" />
```

## Dialog и Drawer

[Dialog](https://egorovdnikita.github.io/box-ui/?path=/story/components-dialog--variants) запрашивает решение.
[Drawer](https://egorovdnikita.github.io/box-ui/?path=/story/components-drawer--variants) открывает дополнительные настройки сбоку.
Оба используют нативный `dialog`. Для тела окна передайте `children`. Кнопки действий по умолчанию имеют размер L. Передайте `open` и `onOpenChange` и оставьте кнопку открытия на странице,
чтобы при закрытии фокус мог вернуться к ней. Escape, крестик и нажатие на затемнение закрывают окно.

```tsx
const [open, setOpen] = useState(false);
return (
  <>
    <Button size="s" onClick={() => setOpen(true)}>
      Настроить
    </Button>
    <Drawer
      open={open}
      onOpenChange={setOpen}
      side="right"
      title="Фильтры"
      description="Выберите параметры списка"
      actionLabel="Применить"
      onAction={applyFilters}
    />
  </>
);
```

В Dialog доступны размеры L, M, S и дополнительная кнопка `cancelLabel`.
В Drawer укажите `side="left"` или `side="right"`. При ошибке валидации
вызовите `event.preventDefault()` в обработчике `onAction`, чтобы окно осталось открытым.

## Popover и Toast

[Popover](https://egorovdnikita.github.io/box-ui/?path=/story/components-popover--variants) открывается по нажатию на кнопку. Используйте `size="s"` для компактного текста 14/12 или `size="m"` для 16/14.
Если места с выбранной стороны мало, панель смещается внутрь экрана.
Нажатие за пределами панели или Escape закрывает её.

[Toast](https://egorovdnikita.github.io/box-ui/?path=/story/components-toast--variants) сообщает о результате через `role="status"` и оставляет фокус на месте.
По умолчанию уведомление видно до закрытия. `duration` задаёт время в миллисекундах.
При наведении или фокусе отсчёт приостанавливается и начинается заново после ухода.
Для каждого нового уведомления создавайте новый экземпляр с отдельным `key`.

```tsx
<Popover triggerLabel="Подробнее" title="Доступ" description="Только для команды" placement="bottom" />
<Toast description="Заметка удалена" actionLabel="Отменить" onAction={restoreNote} />
```
