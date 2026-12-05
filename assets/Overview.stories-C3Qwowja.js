import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{x as t}from"./iframe-CKSbh5FT.js";import{a as n,i as r,o as i,r as a,s as o,t as s}from"./_doctable-CtExUGME.js";import{c,i as l,m as u,p as d}from"./_ui-cnwDm1tN.js";function f({rows:e}){return(0,v.jsx)(`div`,{className:`sb-modes`,children:e.map(e=>(0,v.jsxs)(`button`,{type:`button`,className:`sb-modes__row sb-modes__link`,onClick:()=>x(e.story),children:[(0,v.jsx)(`span`,{className:`sb-modes__name`,children:e.title}),(0,v.jsx)(`span`,{className:`sb-caption`,children:e.text}),(0,v.jsx)(`span`,{className:`sb-modes__arrow`,"aria-hidden":`true`,children:`→`})]},e.story+e.title))})}function p({items:e}){return(0,v.jsx)(f,{rows:e})}function m(){return(0,v.jsxs)(`div`,{className:`sb-modes`,children:[(0,v.jsxs)(`div`,{className:`sb-modes__row sb-modes__row--head`,children:[(0,v.jsx)(`span`,{children:`Атрибут`}),(0,v.jsx)(`span`,{children:`Коллекция Figma`}),(0,v.jsx)(`span`,{children:`Значения`})]}),S.map(e=>{let t=a[e];return(0,v.jsxs)(`div`,{className:`sb-modes__row`,children:[(0,v.jsx)(`code`,{className:`sb-code`,children:n[e]}),(0,v.jsx)(`span`,{children:t.figmaName.replace(/^\S+\s+/,``)}),(0,v.jsx)(`span`,{className:`sb-modes__values`,children:t.modes.map(t=>(0,v.jsx)(`code`,{className:t.slug===i[e]?`sb-modes__value is-default`:`sb-modes__value`,children:t.slug},t.slug))})]},e)})]})}function h({children:e}){return(0,v.jsx)(`p`,{className:`sb-prose`,children:e})}function g({children:e}){return(0,v.jsx)(`code`,{className:`sb-inline`,children:e})}function _({code:e,label:t}){let n=u();return(0,v.jsxs)(`div`,{className:`sb-codeblock`,children:[t&&(0,v.jsx)(`span`,{className:`sb-codeblock__label`,children:t}),(0,v.jsx)(`pre`,{children:e}),(0,v.jsx)(`button`,{type:`button`,className:`sb-codeblock__copy`,onClick:()=>n(e,`код`),children:`Копировать`})]})}var v,y,b,x,S;function C(){return(C=e((()=>{o(),r(),d(),v=t(),{addons:y}=__STORYBOOK_MODULE_PREVIEW_API__,{SELECT_STORY:b}=__STORYBOOK_MODULE_CORE_EVENTS__,x=e=>y.getChannel().emit(b,{storyId:e}),S=s.filter(e=>a[e].modes.length>1);try{p.displayName=`NextSteps`,p.__docgenInfo={description:`Where to go next.`,displayName:`NextSteps`,filePath:`/Users/egorov_d_nikita/Projects/box-ui/apps/storybook/stories/_docs.tsx`,methods:[],props:{items:{defaultValue:null,declarations:[{fileName:`storybook/stories/_docs.tsx`,name:`TypeLiteral`}],description:``,name:`items`,required:!0,tags:{},type:{name:`{ story: string; title: string; text: string; }[]`}}},tags:{}}}catch{}try{m.displayName=`ModeTable`,m.__docgenInfo={description:`Every switchable collection with its attribute, modes and default — from the model.`,displayName:`ModeTable`,filePath:`/Users/egorov_d_nikita/Projects/box-ui/apps/storybook/stories/_docs.tsx`,methods:[],props:{},tags:{}}}catch{}try{h.displayName=`P`,h.__docgenInfo={description:`A paragraph of running text, in the page's own type.`,displayName:`P`,filePath:`/Users/egorov_d_nikita/Projects/box-ui/apps/storybook/stories/_docs.tsx`,methods:[],props:{},tags:{}}}catch{}try{g.displayName=`C`,g.__docgenInfo={description:`Inline code inside prose.`,displayName:`C`,filePath:`/Users/egorov_d_nikita/Projects/box-ui/apps/storybook/stories/_docs.tsx`,methods:[],props:{},tags:{}}}catch{}try{_.displayName=`CodeBlock`,_.__docgenInfo={description:`A block of code with a copy button, drawn in the chrome like the token tables.`,displayName:`CodeBlock`,filePath:`/Users/egorov_d_nikita/Projects/box-ui/apps/storybook/stories/_docs.tsx`,methods:[],props:{code:{defaultValue:null,declarations:[{fileName:`storybook/stories/_docs.tsx`,name:`TypeLiteral`}],description:``,name:`code`,required:!0,tags:{},type:{name:`string`}},label:{defaultValue:null,declarations:[{fileName:`storybook/stories/_docs.tsx`,name:`TypeLiteral`}],description:``,name:`label`,required:!1,tags:{},type:{name:`string`}}},tags:{}}}catch{}})))()}var w,T,E,D;function O(){return(O=e((()=>{C(),d(),w=t(),T={id:`introduction`,title:`Обзор`},E={name:`Обзор`,render:()=>(0,w.jsxs)(l,{title:`box-ui`,lead:`Дизайн-система из файла Figma «Foundation – Core»: токены и иконки, собранные прямо из переменных и компонентов Figma. Каждая переменная — CSS-переменная с именем из её Code syntax, каждая мода — атрибут на <html>.`,children:[(0,w.jsx)(c,{title:`Что здесь`,description:`Страницы повторяют страницы документации в Figma: те же группы, значения в каждой моде, Code syntax и описания.`,children:(0,w.jsx)(p,{items:[{story:`tokens-primitives--color`,title:`Токены ・ Primitives`,text:`Сырые значения: палитра и шкалы. Напрямую в компонентах не применяются.`},{story:`tokens-brand--color`,title:`Токены ・ Brand`,text:`Характер бренда: акцентный цвет, скругление, гарнитура, стиль иконок.`},{story:`tokens-system--themes`,title:`Токены ・ System`,text:`Семантика для компонентов: темы, адаптив, статусы, состояния контролов.`},{story:`icons-system--system`,title:`Иконки`,text:`Полная библиотека иконок системы: интерфейсные, брендовые, платёжные и флаги в едином стиле.`}]})}),(0,w.jsx)(c,{title:`Начало работы`,children:(0,w.jsxs)(`div`,{style:{display:`flex`,flexDirection:`column`,gap:12},children:[(0,w.jsx)(_,{label:`Терминал`,code:`git clone https://github.com/egorovdnikita/box-ui.git
cd box-ui
npm install`}),(0,w.jsxs)(h,{children:[`Пакеты пока не опубликованы в npm. `,(0,w.jsx)(g,{children:`npm install`}),` в клоне собирает токены и иконки; в свой проект пакет подключается по пути: `,(0,w.jsx)(g,{children:`npm i ../box-ui/packages/tokens`}),`.`]}),(0,w.jsx)(_,{label:`JS`,code:`import '@box-ui/tokens/css';`}),(0,w.jsxs)(h,{children:[`Моды выбираются атрибутами на `,(0,w.jsx)(g,{children:`<html>`}),` или любом элементе — тогда на нём нужны все атрибуты сразу. Выделено значение по умолчанию.`]}),(0,w.jsx)(m,{}),(0,w.jsx)(_,{label:`HTML`,code:`<html data-theme="dark" data-accent="bright" data-radius="high" data-device="mobile">`}),(0,w.jsx)(_,{label:`CSS`,code:`.card {
  background: var(--surface-base-fill-raised);
  border-radius: var(--rounding-m);
}`})]})}),(0,w.jsx)(c,{title:`Моды в Storybook`,children:(0,w.jsxs)(h,{children:[`Кнопки на панели сверху — Тема, Акцент, Скругление, Гарнитура, Устройство, Иконки — переключают их для всех страниц, тема перекрашивает и саму документацию. Моды компонента (Status, Appearance, State) переключаются во вкладке Controls его истории. В таблицах токенов каждая колонка показывает свою моду независимо от выбранной. Машиночитаемая сводка —`,` `,(0,w.jsx)(`a`,{className:`sb-link`,href:`llms.txt`,target:`_blank`,rel:`noreferrer`,children:`llms.txt`}),`.`]})})]})},D=[`Docs`],E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  name: 'Обзор',
  render: () => <Page title="box-ui" lead="Дизайн-система из файла Figma «Foundation – Core»: токены и иконки, собранные прямо из переменных и компонентов Figma. Каждая переменная — CSS-переменная с именем из её Code syntax, каждая мода — атрибут на <html>.">
      <Section title="Что здесь" description="Страницы повторяют страницы документации в Figma: те же группы, значения в каждой моде, Code syntax и описания.">
        <NextSteps items={[{
        story: 'tokens-primitives--color',
        title: 'Токены ・ Primitives',
        text: 'Сырые значения: палитра и шкалы. Напрямую в компонентах не применяются.'
      }, {
        story: 'tokens-brand--color',
        title: 'Токены ・ Brand',
        text: 'Характер бренда: акцентный цвет, скругление, гарнитура, стиль иконок.'
      }, {
        story: 'tokens-system--themes',
        title: 'Токены ・ System',
        text: 'Семантика для компонентов: темы, адаптив, статусы, состояния контролов.'
      }, {
        story: 'icons-system--system',
        title: 'Иконки',
        text: 'Полная библиотека иконок системы: интерфейсные, брендовые, платёжные и флаги в едином стиле.'
      }]} />
      </Section>

      <Section title="Начало работы">
        <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 12
      }}>
          <CodeBlock label="Терминал" code={\`git clone https://github.com/egorovdnikita/box-ui.git
cd box-ui
npm install\`} />
          <P>
            Пакеты пока не опубликованы в npm. <C>npm install</C> в клоне собирает токены и иконки; в свой проект пакет
            подключается по пути: <C>npm i ../box-ui/packages/tokens</C>.
          </P>
          <CodeBlock label="JS" code="import '@box-ui/tokens/css';" />
          <P>
            Моды выбираются атрибутами на <C>{'<html>'}</C> или любом элементе — тогда на нём нужны все атрибуты сразу.
            Выделено значение по умолчанию.
          </P>
          <ModeTable />
          <CodeBlock label="HTML" code={\`<html data-theme="dark" data-accent="bright" data-radius="high" data-device="mobile">\`} />
          <CodeBlock label="CSS" code={\`.card {
  background: var(--surface-base-fill-raised);
  border-radius: var(--rounding-m);
}\`} />
        </div>
      </Section>

      <Section title="Моды в Storybook">
        <P>
          Кнопки на панели сверху — Тема, Акцент, Скругление, Гарнитура, Устройство, Иконки — переключают их для всех
          страниц, тема перекрашивает и саму документацию. Моды компонента (Status, Appearance, State) переключаются во
          вкладке Controls его истории. В таблицах токенов каждая колонка показывает свою моду независимо от выбранной.
          Машиночитаемая сводка —{' '}
          <a className="sb-link" href="llms.txt" target="_blank" rel="noreferrer">
            llms.txt
          </a>
          .
        </P>
      </Section>
    </Page>
}`,...E.parameters?.docs?.source}}}})))()}O();export{E as Docs,D as __namedExportsOrder,T as default};