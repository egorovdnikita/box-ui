import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{r as t,x as n,y as r}from"./iframe-CKSbh5FT.js";import{n as i,t as a}from"./src-DBzEEwOt.js";var o,s,c,l,u,d,f,p;function m(){return(m=e((()=>{t(),a(),o=n(),{expect:s,fn:c}=__STORYBOOK_MODULE_TEST__,l=`Варианты компонента`,u=`Моды токенов`,d={id:`components-button`,title:`Компоненты/Button`,tags:[`component`],parameters:{layout:`centered`,options:{showPanel:!0,selectedPanel:`storybook/controls/panel`},controls:{disable:!1,sort:`none`,expanded:!0},actions:{disable:!1},interactions:{disable:!1},docs:{codePanel:!0},design:{type:`figma`,url:`https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=11191-46083`}},args:{type:`accent`,size:`m`,onlyIcon:!1,label:`Button`,status:`positive`,appearance:`solid`,state:`default`,onClick:c()},argTypes:{type:{name:`Type`,description:`Свойство варианта в Figma.`,control:{type:`inline-radio`,labels:{accent:`Priority`,status:`Status`,static:`Static`,neutral:`Neutral`}},options:[`accent`,`status`,`static`,`neutral`],table:{category:l}},size:{name:`Size`,description:`Свойство варианта в Figma.`,control:{type:`inline-radio`,labels:{xxs:`XXS (32)`,xs:`XS (36)`,s:`S (40)`,m:`M (44)`,l:`L (48)`,xl:`XL (56)`,xxl:`XXL (64)`}},options:[`xxs`,`xs`,`s`,`m`,`l`,`xl`,`xxl`],table:{category:l}},onlyIcon:{name:`Only ❖`,description:`Свойство варианта в Figma: только иконка.`,control:`boolean`,table:{category:l}},label:{name:`Label`,description:`Текст кнопки; при Only ❖ — её доступное имя (aria-label).`,control:`text`,table:{category:l}},status:{name:`Status`,description:`Мода коллекции ❖ Status, для Type = Status.`,control:{type:`inline-radio`,labels:{positive:`Positive`,warning:`Warning`,negative:`Negative`,information:`Information`}},options:[`positive`,`warning`,`negative`,`information`],if:{arg:`type`,eq:`status`},table:{category:u}},appearance:{name:`Appearance`,description:`Мода коллекции ❖ Appearance.`,control:{type:`inline-radio`,labels:{solid:`Solid`,soft:`Soft`,outline:`Outline`}},options:[`solid`,`soft`,`outline`],table:{category:u}},onClick:{name:`onClick`,description:`Нажатие — видно во вкладке Actions.`,table:{category:`События`}},state:{name:`State`,description:`Мода коллекции ❖ State.`,control:{type:`inline-radio`,labels:{default:`Default`,hover:`Hover`,active:`Active`,disabled:`Disabled`}},options:[`default`,`hover`,`active`,`disabled`],table:{category:u}}}},f={name:`Button`,render:({type:e,size:t,onlyIcon:n,label:a,status:s,appearance:c,state:l,onClick:u})=>(0,o.jsx)(i,{family:e,size:t,status:s,appearance:c,state:l,disabled:l===`disabled`,onClick:u,iconOnly:n,"aria-label":n?a:void 0,startIcon:n?(0,o.jsx)(r,{name:`default`}):void 0,children:a}),play:async({args:e,canvas:t,userEvent:n})=>{let r=t.getByRole(`button`,{name:e.label});await n.click(r),e.state===`disabled`?await s(e.onClick).not.toHaveBeenCalled():await s(e.onClick).toHaveBeenCalledOnce(),r.blur()}},p=[`Variants`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  name: 'Button',
  render: ({
    type,
    size,
    onlyIcon,
    label,
    status,
    appearance,
    state,
    onClick
  }) => <Button family={type} size={size} status={status} appearance={appearance} state={state} disabled={state === 'disabled'} onClick={onClick} iconOnly={onlyIcon} aria-label={onlyIcon ? label : undefined} startIcon={onlyIcon ? <Icon name="default" /> : undefined}>
      {label}
    </Button>,
  // Shown in the Interactions tab: the button is found by its name and a click
  // reaches onClick — or, when State is Disabled, does not.
  play: async ({
    args,
    canvas,
    userEvent
  }) => {
    const button = canvas.getByRole('button', {
      name: args.label
    });
    await userEvent.click(button);
    if (args.state === 'disabled') await expect(args.onClick).not.toHaveBeenCalled();else await expect(args.onClick).toHaveBeenCalledOnce();
    // Leave the canvas as it opened: without this the click left a focus ring.
    button.blur();
  }
}`,...f.parameters?.docs?.source}}}})))()}m();export{f as Variants,p as __namedExportsOrder,d as default};