import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{_ as t,bt as n,f as r,g as i,h as a,m as o,r as s,x as c,y as l}from"./iframe-CKSbh5FT.js";import{_ as u,a as d,d as f,h as p,i as m,n as h,p as g,s as _,t as v,u as y}from"./_ui-cnwDm1tN.js";import{a as b,i as x,r as S,t as C}from"./_browser-DpkZ0YWc.js";var w,T,E,D,O,k,A,j,M;function N(){return(N=e((()=>{w=n(),s(),g(),b(),T=c(),{useArgs:E,useGlobals:D}=__STORYBOOK_MODULE_PREVIEW_API__,O={id:`icons-system`,title:`Иконки/System`},k=`All`,A={query:``,category:k,size:`2xs`,icon:``},j={name:`System`,args:A,render:function(e){let[,n]=E(),[s,c]=D(),{query:g,category:b,size:O,icon:j}=e,M=e=>n(e),N=s.iconStyle??`bold`,P=Object.keys(A).some(t=>t!==`icon`&&e[t]!==A[t]),F=(0,w.useMemo)(()=>r.icons.filter(e=>(b===k||e.category===b)&&u(g,e.name,e.title,e.category)),[g,b]),I=F.filter(e=>!e.styles.includes(N)).length,L=r.icons.find(e=>e.name===j);return(0,T.jsxs)(m,{title:`★ Icons ・ System`,lead:`Solar — это большая библиотека иконок, состоящая из пиктограмм, выполненных в современном стиле`,toolbar:(0,T.jsxs)(T.Fragment,{children:[(0,T.jsx)(_,{value:g,onChange:e=>M({query:e}),placeholder:`Имя или категория`}),(0,T.jsx)(y,{label:`Категория`,value:b,onChange:e=>M({category:e}),options:[{value:k,label:`все`},...r.categories.map(e=>({value:e,label:e}))]}),(0,T.jsx)(y,{label:`Стиль`,value:N,onChange:e=>c({iconStyle:e}),options:i.map(e=>({value:e,label:t[e]}))}),(0,T.jsx)(y,{label:`Размер`,value:O,onChange:e=>M({size:e}),options:o.map(e=>({value:e,label:`${e} · ${a[e]}px`}))}),(0,T.jsxs)(v,{children:[(0,T.jsxs)(`span`,{className:`sb-caption`,children:[p(F.length,[`иконка`,`иконки`,`иконок`]),I>0&&(0,T.jsxs)(`span`,{className:`sb-warning`,children:[` · `,I,` не нарисованы в этом стиле`]})]}),P&&F.length>0&&(0,T.jsx)(d,{onReset:()=>M({...A,icon:j})}),(0,T.jsx)(f,{})]})]}),children:[F.length===0?(0,T.jsx)(h,{query:g||b,onClear:()=>M(A)}):(0,T.jsx)(C,{children:F.map(e=>{let n=e.styles.includes(N);return(0,T.jsx)(S,{label:e.title,title:n?`${e.name} · ${e.category}`:`${e.name} · не нарисована в стиле ${t[N]}`,selected:e.name===j,muted:!n,onSelect:()=>M({icon:e.name===j?``:e.name}),children:(0,T.jsx)(l,{name:e.name,iconStyle:n?N:e.styles[0],size:O})},e.name)})}),L&&(0,T.jsx)(x,{title:L.title,meta:L.category,preview:(0,T.jsx)(l,{name:L.name,iconStyle:L.styles.includes(N)?N:L.styles[0],size:`2xl`}),actions:[{label:`Имя`,value:L.name},{label:`JSX`,value:`<Icon name="${L.name}" size="${O}" />`}],onClose:()=>M({icon:``}),children:(0,T.jsx)(`div`,{className:`sb-inspector__styles`,role:`radiogroup`,"aria-label":`Стиль`,children:i.map(e=>{let n=L.styles.includes(e);return(0,T.jsx)(`button`,{type:`button`,role:`radio`,"aria-checked":e===N,disabled:!n,className:`sb-inspector__style`,title:n?t[e]:`${t[e]} · не нарисована`,onClick:()=>c({iconStyle:e}),children:n?(0,T.jsx)(l,{name:L.name,iconStyle:e,size:20}):`—`},e)})})})]})}},M=[`System`],j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  name: 'System',
  args: DEFAULTS,
  render: function Render(args) {
    const [, updateArgs] = useArgs<GalleryArgs>();
    // The style is the "Иконки" mode, so choosing it here switches it everywhere.
    const [globals, updateGlobals] = useGlobals();
    const {
      query,
      category,
      size,
      icon: picked
    } = args;
    const set = (patch: Partial<GalleryArgs>) => updateArgs(patch);
    const style = globals.iconStyle as IconStyle ?? 'bold';
    const dirty = (Object.keys(DEFAULTS) as (keyof GalleryArgs)[]).some(key => key !== 'icon' && args[key] !== DEFAULTS[key]);
    const filtered = useMemo(() => catalog.icons.filter(icon => (category === ALL_CATEGORIES || icon.category === category) && matches(query, icon.name, icon.title, icon.category)), [query, category]);
    // An icon missing a style is shown dimmed in a style it has rather than dropped.
    const missing = filtered.filter(icon => !icon.styles.includes(style)).length;
    const selected = catalog.icons.find(icon => icon.name === picked);
    return <Page title="★ Icons ・ System" lead="Solar — это большая библиотека иконок, состоящая из пиктограмм, выполненных в современном стиле" toolbar={<>
            <Search value={query} onChange={value => set({
        query: value
      })} placeholder="Имя или категория" />
            <Select label="Категория" value={category} onChange={value => set({
        category: value
      })} options={[{
        value: ALL_CATEGORIES,
        label: 'все'
      }, ...catalog.categories.map(c => ({
        value: c,
        label: c
      }))]} />
            <Select label="Стиль" value={style} onChange={value => updateGlobals({
        iconStyle: value
      })} options={ICON_STYLES.map(s => ({
        value: s,
        label: ICON_STYLE_LABELS[s]
      }))} />
            <Select label="Размер" value={size} onChange={value => set({
        size: value
      })} options={ICON_SIZES.map(s => ({
        value: s,
        label: \`\${s} · \${ICON_SIZE_PX[s]}px\`
      }))} />
            <Counts>
              <span className="sb-caption">
                {counted(filtered.length, ['иконка', 'иконки', 'иконок'])}
                {missing > 0 && <span className="sb-warning"> · {missing} не нарисованы в этом стиле</span>}
              </span>
              {dirty && filtered.length > 0 && <ResetFilters onReset={() => set({
          ...DEFAULTS,
          icon: picked
        })} />}
              <ShareLink />
            </Counts>
          </>}>
        {filtered.length === 0 ? <Empty query={query || category} onClear={() => set(DEFAULTS)} /> : <IconGrid>
            {filtered.map(icon => {
          const drawn = icon.styles.includes(style);
          return <IconTile key={icon.name} label={icon.title} title={drawn ? \`\${icon.name} · \${icon.category}\` : \`\${icon.name} · не нарисована в стиле \${ICON_STYLE_LABELS[style]}\`} selected={icon.name === picked} muted={!drawn} onSelect={() => set({
            icon: icon.name === picked ? '' : icon.name
          })}>
                  <Icon name={icon.name} iconStyle={drawn ? style : icon.styles[0]} size={size} />
                </IconTile>;
        })}
          </IconGrid>}

        {selected && <Inspector title={selected.title} meta={selected.category} preview={<Icon name={selected.name} iconStyle={selected.styles.includes(style) ? style : selected.styles[0]} size="2xl" />} actions={[{
        label: 'Имя',
        value: selected.name
      }, {
        label: 'JSX',
        value: \`<Icon name="\${selected.name}" size="\${size}" />\`
      }]} onClose={() => set({
        icon: ''
      })}>
            <div className="sb-inspector__styles" role="radiogroup" aria-label="Стиль">
              {ICON_STYLES.map(s => {
            const has = selected.styles.includes(s);
            return <button key={s} type="button" role="radio" aria-checked={s === style} disabled={!has} className="sb-inspector__style" title={has ? ICON_STYLE_LABELS[s] : \`\${ICON_STYLE_LABELS[s]} · не нарисована\`} onClick={() => updateGlobals({
              iconStyle: s
            })}>
                    {has ? <Icon name={selected.name} iconStyle={s} size={20} /> : '—'}
                  </button>;
          })}
            </div>
          </Inspector>}
      </Page>;
  }
}`,...j.parameters?.docs?.source}}}})))()}N();export{j as System,M as __namedExportsOrder,O as default};