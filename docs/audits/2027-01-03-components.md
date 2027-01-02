# Аудит компонентов Box UI · 3 января 2027

Проверены изменения компонентов в `60388ac..b1b51af`, истории Storybook, данные форм, клавиатурное управление, поведение у края окна и привязки Position в Figma. Ранее принятые решения о контрасте исключены. Это проверка изменений, без полного повторного аудита библиотеки и плагинов.

**P0 — 0. Открыто 10 P1.** Общий сценарий скрытых полей посчитан один раз для пяти компонентов. Пункты 1–4 воспроизведены отдельными тестами в Chromium, 5–9 проверены в Chrome на локальной сборке React, 10 — в Foundation – Core. Ссылки на код зафиксированы на проверенном коммите.

## Формы и данные

1. **[Select](https://github.com/egorovdnikita/box-ui/blob/b1b51af/packages/react/src/fields.tsx#L208-L265) отправляет вариант, которого пользователь не видит.** У обязательного поля с `defaultValue="a"` заменить список `[a, b]` на `[b]`. Выбранная подпись пустая, но `FormData` возвращает `b`, а `checkValidity()` возвращает `true`. При пустой подписи поле должно ждать явного выбора.
2. **[Checkbox](https://github.com/egorovdnikita/box-ui/blob/b1b51af/packages/react/src/Checkbox.tsx#L67-L120) расходится с отправляемой формой.** Переключить управляемый `checked` с `false` на `true` через родителя, вызвать `form.reset()`. Галочка видна, нативное поле выключено, в `FormData` его нет. Все три представления должны совпадать.
3. **[File Upload](https://github.com/egorovdnikita/box-ui/blob/b1b51af/packages/react/src/fields.tsx#L428-L518) скрывает новый файл.** У обязательного поля удалить показанный `а.pdf`, передать пустой `fileName`, затем `б.pdf` без размонтирования. Новое имя не появляется, форма остаётся невалидной. Удаление должно относиться только к прежнему файлу.
4. **[Slider](https://github.com/egorovdnikita/box-ui/blob/b1b51af/packages/react/src/fields.tsx#L605-L634) показывает устаревшее значение.** При `min=0` и `defaultValue=80` изменить максимум со 100 на 40 и обратно. В форме остаётся 40, а полоса заполнена на 80%. Полоса и положение бегунка должны отражать текущее значение.
5. **Скрытое обязательное поле блокирует отправку без видимой причины.** Добавить в форму пустой обязательный Input с именем `city` в закрытый [Accordion](https://github.com/egorovdnikita/box-ui/blob/b1b51af/packages/react/src/navigation.tsx#L440), неактивную панель [Tabs](https://github.com/egorovdnikita/box-ui/blob/b1b51af/packages/react/src/navigation.tsx#L255-L268), закрытый [Dialog, Drawer](https://github.com/egorovdnikita/box-ui/blob/b1b51af/packages/react/src/overlays.tsx#L55-L98) или [Popover](https://github.com/egorovdnikita/box-ui/blob/b1b51af/packages/react/src/overlays.tsx#L210-L229). Вызвать `requestSubmit()`. Во всех пяти случаях высота поля 0, отправок 0, `city` присутствует в данных. Браузер проверяет поля даже внутри скрытых контейнеров. Для полей основной формы нужно раскрывать секцию с ошибкой. Независимые поля окна нужно изолировать от родительской формы.

## Навигация и обратная связь

6. **[Tabs](https://github.com/egorovdnikita/box-ui/blob/b1b51af/packages/react/src/navigation.tsx#L130-L160) перехватывает сочетания клавиш.** На первой из двух вкладок передать событие `keydown` для Alt + ←. Обработчик отменяет событие и выбирает вторую вкладку. Навигация между вкладками должна пропускать системные сочетания.
7. **[Popover](https://github.com/egorovdnikita/box-ui/blob/b1b51af/packages/react/src/overlays.tsx#L152-L160) закрывается вместе с вложенной [подсказкой](https://github.com/egorovdnikita/box-ui/blob/b1b51af/packages/react/src/navigation.tsx#L566-L577).** Открыть Popover, перевести фокус на кнопку Tooltip и нажать Escape. Исчезают оба слоя, фокус возвращается на кнопку открытия. Первое нажатие должно скрывать только подсказку.
8. **[Tooltip](https://github.com/egorovdnikita/box-ui/blob/b1b51af/packages/react/src/navigation.css#L266-L302) выходит за верхнюю границу окна.** Разместить кнопку в фиксированной шапке с `display:flex` и `top:8px`. При LG и верхнем размещении прямоугольник текста имеет координаты от −28 до 4 px по вертикали. Текст не прочитать. Если места сверху нет, нужно открывать подсказку снизу.
9. **[Toast](https://github.com/egorovdnikita/box-ui/blob/b1b51af/packages/react/src/overlays.tsx#L264-L271) не закрывается при частых обновлениях родителя.** Передать `duration={100}` и новую функцию `onDismiss` при каждом рендере. Десять раз обновить родителя с шагом 50 мс без наведения и фокуса. Через 550 мс Toast по-прежнему виден, вызовов 0. Как только обновления прекращаются, происходит один вызов. Смена обработчика перезапускает таймер.

## Макет

10. **[Tag в Figma](https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=15867-663) скругляется по диагонали.** В L, M и S выбрать Position → Row First. Углы по часовой стрелке от верхнего левого равны 8, 0, 8, 0 px вместо 8, 0, 0, 8 px. В трёх мастерах нижние привязки `rounding/m/bottom-left` и `rounding/m/bottom-right` перепутаны. В Single ошибка незаметна.

В первую очередь стоит исправить Select и Checkbox. Пользователь может отправить неверные данные без предупреждения.
