# Дампы переменных Figma

Один файл на коллекцию, дословно. Это **источник правды** для `@box-ui/tokens`: сборка
читает только их и больше ничего из Figma не запрашивает, поэтому `npm run build`
воспроизводим без доступа к файлу и без токена API.

| Файл                 | Коллекция Figma                     | Переменных | Моды                                       |
| -------------------- | ----------------------------------- | ---------: | ------------------------------------------ |
| `prim-color.txt`     | ◉ Color               |        585 | Value                                      |
| `prim-type.txt`      | ◉ Typography          |        115 | Value                                      |
| `prim-rounding.txt`  | ◉ Rounding            |         50 | Value                                      |
| `prim-spacing.txt`   | ◉ Spacing             |         48 | Value                                      |
| `prim-size.txt`      | ◉ Size                |         48 | Value                                      |
| `sys-color.txt`      | ❖ Color                   |         71 | Value                                      |
| `sys-theme.txt`      | ❖ Theme                   |         98 | Light, Dark                                |
| `sys-responsive.txt` | ❖ Responsive              |         82 | LG 1440+, MD 1024–1439, SM 768–1023, XS 360–767 |
| `sys-status.txt`     | ❖ Status                  |         11 | Positive, Warning, Negative, Information   |
| `sys-appearance.txt` | ❖ Appearance  |         40 | Solid, Soft, Outline, Ghost                |
| `sys-state.txt`      | ❖ State       |         16 | Default, Hover, Active, Disabled           |
| `sys-position.txt`   | ❖ Position                |         40 | Single, Row First, Row Last, Column First, Column Last, Middle |
| `brand-contrast.txt` | ★ Contrast                 |        167 | Default, Contrast                          |
| `brand-color.txt`    | ★ Color                    |         47 | Indigo, Teal, Lime, Fuchsia, Yellow, Monochrome |
| `brand-rounding.txt` | ★ Rounding                 |         18 | Low, Medium, High, Full                    |
| `brand-type.txt`     | ★ Typography               |          2 | Inter, Inter Display, Inter Tight, Variable |
| `brand-icon.txt`     | ★ Icon                     |          1 | Bold … Outline                             |

## Грамматика

```
# collection: <внутренний id>
# figma: <имя коллекции, как оно читается в Figma>
# modes: <Мода>, <Мода>, …

<путь>=<значение>                                  одномодовая коллекция
<путь> :: <Мода>=<значение> | <Мода>=<значение>     многомодовая
```

Значения:

| Запись                     | Что это                                                                  |
| -------------------------- | ------------------------------------------------------------------------ |
| `#rrggbb` / `#rrggbbaa`    | литеральный цвет                                                         |
| `42`, `-0.5`               | число (в CSS уходит в `px`, кроме `font-weight/*`)                       |
| `"Inter Display"`          | строка                                                                   |
| `@<коллекция>:<путь>`      | алиас на переменную в этой коллекции                                     |
| `alpha(48, <значение>)`    | то же значение на 48% прозрачности → `color-mix(in srgb, … 48%, transparent)` |

Алиас **обязан** нести свою коллекцию: `color/alpha/16` — реально существующая переменная
и в `brand-color`, и в `sys-status`, и только префикс их различает. `tests/tokens.test.ts`
проверяет, что такая неоднозначность в файле действительно есть, — иначе префикс перестал
бы что-либо значить, а тест на разрешимость алиасов проверял бы не то, что заявляет.

## Как перевыгрузить после правок в Figma

REST API переменных доступен только на Enterprise, поэтому выгрузка идёт через Figma MCP
(`use_figma`), то есть через Plugin API. Скрипт ниже печатает готовый дамп — его остаётся
положить в соответствующий файл.

Сначала получите список коллекций и их `id`:

```js
const collections = await figma.variables.getLocalVariableCollectionsAsync();
return collections.map((c) => ({ id: c.id, name: c.name, vars: c.variableIds.length }));
```

Затем, подставив `IDS` и выверив `MAP` под текущие id, выгрузите коллекции:

```js
const MAP = {
  'VariableCollectionId:7101:11364': 'prim-color',
  'VariableCollectionId:7101:11367': 'prim-spacing',
  'VariableCollectionId:7101:11366': 'prim-rounding',
  'VariableCollectionId:7101:11368': 'prim-size',
  'VariableCollectionId:7101:11365': 'prim-type',
  'VariableCollectionId:12031:237': 'brand-contrast',
  'VariableCollectionId:7149:11357': 'brand-color',
  'VariableCollectionId:6564:2': 'brand-rounding',
  'VariableCollectionId:6564:14': 'brand-type',
  'VariableCollectionId:6567:2': 'brand-icon',
  'VariableCollectionId:6561:2': 'sys-color',
  'VariableCollectionId:6562:2': 'sys-theme',
  'VariableCollectionId:6566:2': 'sys-responsive',
  'VariableCollectionId:8809:371': 'sys-status',
  'VariableCollectionId:8986:485': 'sys-appearance',
  'VariableCollectionId:7990:245': 'sys-state',
  'VariableCollectionId:11776:1373': 'sys-position',
};
const IDS = ['VariableCollectionId:6562:2']; // что выгружаем

const to = (n) => Math.round(n * 255).toString(16).padStart(2, '0');
const hex = (c) => '#' + to(c.r) + to(c.g) + to(c.b) + (c.a !== undefined && c.a < 0.999 ? to(c.a) : '');
const ref = async (al) => {
  const t = await figma.variables.getVariableByIdAsync(al.id);
  return '@' + (MAP[t.variableCollectionId] || 'UNMAPPED') + ':' + t.name;
};
const out = [];
for (const id of IDS) {
  const col = await figma.variables.getVariableCollectionByIdAsync(id);
  out.push('# collection: ' + MAP[id], '# figma: ' + col.name, '# modes: ' + col.modes.map((m) => m.name).join(', '));
  for (const vid of col.variableIds) {
    const v = await figma.variables.getVariableByIdAsync(vid);
    const parts = [];
    for (const m of col.modes) {
      const raw = v.valuesByMode[m.modeId];
      let s;
      if (raw && raw.type === 'VARIABLE_ALIAS') s = await ref(raw);
      // Figma хранит «алиас + своя прозрачность» отдельной формой значения.
      else if (raw && typeof raw === 'object' && 'color' in raw && 'opacity' in raw)
        s = 'alpha(' + raw.opacity + ', ' + (raw.color.type === 'VARIABLE_ALIAS' ? await ref(raw.color) : hex(raw.color)) + ')';
      else if (v.resolvedType === 'COLOR') s = hex(raw);
      else if (v.resolvedType === 'STRING') s = JSON.stringify(raw);
      else s = String(raw);
      parts.push([m.name, s]);
    }
    out.push(
      col.modes.length === 1
        ? v.name + '=' + parts[0][1]
        : v.name + ' :: ' + parts.map((p) => p[0] + '=' + p[1]).join(' | '),
    );
  }
  out.push('');
}
return out.join('\n');
```

Ответ MCP обрезается примерно на 20 КБ, поэтому крупные коллекции выгружайте частями —
например, `prim-color` в два прохода, отфильтровав по `v.name.includes('/solid/')`.

### Проверка, что перенесли без потерь

Не сверяйте глазами. Посчитайте контрольную сумму по тому же каноническому тексту с двух
сторон — в Figma тем же скриптом (вместо `out.join` вернув `fnv`) и локально:

```bash
node -e '
const fs = require("fs");
const fnv = (t) => { let h = 0x811c9dc5; for (let i=0;i<t.length;i++){ h ^= t.charCodeAt(i); h = Math.imul(h,0x01000193)>>>0; } return h.toString(16); };
for (const f of fs.readdirSync("tokens/figma").filter(f=>f.endsWith(".txt")).sort()) {
  const t = fs.readFileSync("tokens/figma/"+f,"utf8").split("\n").filter(l=>l.trim() && !l.startsWith("#")).join("\n");
  console.log(f.padEnd(20), String(t.split("\n").length).padStart(4), String(t.length).padStart(6), fnv(t));
}'
```

Совпадать должны и число строк, и длина, и сумма. Последняя синхронизация сверена так по
всем 17 коллекциям.

Дальше — `npm run build -w @box-ui/tokens`. Сборка сама упадёт, если появилась коллекция
без записи в `LAYERS`, если два пути претендуют на одно имя CSS-переменной или если алиас
указывает в пустоту.

## Code syntax, описания и скоупы — `meta.json`

Рядом с дампами значений лежит `meta.json`: для каждой переменной её **code syntax** на трёх
платформах, **описание** и **скоупы** из Figma, дословно. Из Web code syntax сборка берёт имя
CSS-переменной, поэтому то, что разработчик видит в Dev Mode, и есть имя в таблице стилей.
Остальное показывает Storybook в панели переменной — кнопка в конце строки таблицы.

```
{ "<коллекция>": {
    "d": ["описание", …],
    "s": [["FRAME_FILL", …], …],
    "v": [["путь", "--css-name", индекс-описания, "android", "Category.ios", индекс-скоупов], …] } }
```

Выгрузка на коллекцию (тот же `MAP`, что выше):

```js
const col = await figma.variables.getVariableCollectionByIdAsync(ID);
const vs = [];
for (const id of col.variableIds) vs.push(await figma.variables.getVariableByIdAsync(id));
const d = [...new Set(vs.map((v) => v.description))];
const sk = [...new Set(vs.map((v) => JSON.stringify(v.scopes)))];
return JSON.stringify({
  d,
  s: sk.map((x) => JSON.parse(x)),
  v: vs.map((v) => [
    v.name,
    v.codeSyntax.WEB.slice(4, -1),
    d.indexOf(v.description),
    v.codeSyntax.ANDROID,
    v.codeSyntax.iOS,
    sk.indexOf(JSON.stringify(v.scopes)),
  ]),
});
```

Сверка — та же FNV-сумма, но по `JSON.stringify` объекта коллекции: в Figma от результата
скрипта выше, локально — от `meta[коллекция]`. При последней выгрузке совпали все 17.
Сборка упадёт, если в `meta.json` нет переменной из дампа или если два пути получили одно
имя.

## Группы таблиц документации — `docs.json`

Таблицы в Storybook сгруппированы по `docs.json`: путь группы и её общее описание, которое
стоит в заголовке группы (описание отдельной переменной — в её панели). Файл ведётся вручную,
в порядке страницы:

```
{ "<коллекция>": [["<путь заголовка группы>", "описание группы" | null], …] }
```

Переменная попадает в самую глубокую группу, чей путь — её префикс (`color/static/fill/hover`
в Brand · Color — в группу `color`). `null` значит, что Figma описывает строки по одной, —
тогда каждая строка показывает описание своей переменной.

Файл ведётся вручную. Раньше его выгружали из таблиц DocTable, но документация в Figma
теперь — спецификации без компонентов, их группы крупнее, а таблицы в Storybook остаются
прежними. При новой или переименованной переменной допишите группу сюда и проверьте, что
каждая переменная из дампа попала в группу и ни одна группа не осталась пустой.

## Компоненты и иконки

Переменных в файле Figma касается только эта папка. Состав иконок и семейств лежит в
`packages/icons/src/catalog.json` и `figma-families.json`, структура файла — такая:

```
⌘ Overview
◉ TOKENS       Primitives · Brand · System
★ ICONS        Master · System · Flags · Payments · Brands
❖ COMPONENTS   Button · Icon Button
```

Страницы `Button` и `Icon Button` — по четыре набора, по одному на тип (Priority · Status ·
Static · Neutral), тип меняется через Swap. `Size` = XXL · XL · L · M · S · XS · XXS — без
чисел: высота, отступы, скругления и шрифт берутся из `❖ Responsive` и меняются по
брейкпоинту. Вид, состояние и место в группе в варианты не вынесены — их задают моды
`❖ Appearance`, `❖ State` и `❖ Position`, поэтому в React это пропсы
`family`/`appearance`/`state`/`position`, а не отдельные классы.
