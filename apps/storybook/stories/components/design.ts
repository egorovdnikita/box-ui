const nodes = {
  Select: '15869:2543',
  'Number Input': '15869:2835',
  Slider: '15869:3509',
  'Segmented Control': '15869:3703',
  Rating: '15869:3935',
  'File Upload': '15869:3183',
  'Pin Input': '15869:4443',
  Link: '15869:464',
  Tabs: '15869:642',
  Breadcrumbs: '15869:878',
  Pagination: '15869:1102',
  Accordion: '15869:1495',
  'Menu Item': '15869:1672',
  Menu: '15869:1920',
  Tooltip: '15869:2365',
  Avatar: '15867:350',
  Badge: '15867:521',
  Tag: '15867:663',
  Divider: '15867:865',
  Card: '15867:1006',
  Progress: '15867:1158',
  Spinner: '15867:1328',
  Skeleton: '15867:1470',
  Alert: '15867:1608',
  Dialog: '15871:347',
  Drawer: '15871:713',
  Popover: '15871:969',
  Toast: '15871:1169',
};
function design(name: keyof typeof nodes) {
  return {
    type: 'figma',
    url:
      'https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=' + nodes[name].replace(':', '-'),
  };
}
export function componentParameters(name: keyof typeof nodes) {
  return {
    layout: 'centered',
    options: { showPanel: true, selectedPanel: 'storybook/controls/panel' },
    controls: { disable: false, sort: 'none', expanded: false },
    actions: { disable: false },
    interactions: { disable: false },
    docs: { codePanel: true },
    design: design(name),
  };
}
