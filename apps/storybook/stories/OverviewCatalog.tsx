/// <reference types="vite/client" />
import type { ReactNode } from 'react';
import { addons } from 'storybook/preview-api';
import { SELECT_STORY } from 'storybook/internal/core-events';
import { Icon } from '@box-ui/icons';
import { Section } from './_ui';
import { COLLECTION_ORDER, STORY_OF, collections } from './_doctable';
import { previews } from './components/ComponentPreviews';
import componentGroups from './components/groups.json';
import nodes from './overview-nodes.json';
import storybook from './storybook.svg';
import figma from '../../../packages/icons/figma/brands/figma--original-circle-shape-false.svg';
import google from '../../../packages/icons/figma/brands/google--original-circle-shape-false.svg';
import spotify from '../../../packages/icons/figma/brands/spotify--original-circle-shape-false.svg';
import discord from '../../../packages/icons/figma/brands/discord--original-circle-shape-false.svg';
import brazil from '../../../packages/icons/figma/flags/brazil--circle.svg';
import japan from '../../../packages/icons/figma/flags/japan--circle.svg';
import france from '../../../packages/icons/figma/flags/france--circle.svg';
import sweden from '../../../packages/icons/figma/flags/sweden--circle.svg';
import bitcoin from '../../../packages/icons/figma/payments/bitcoin-btc.svg';
import ethereum from '../../../packages/icons/figma/payments/ethereum-eth.svg';
import tether from '../../../packages/icons/figma/payments/tether-usdt.svg';
import usd from '../../../packages/icons/figma/payments/usd-coin-usdc.svg';
import './components/catalog.css';

const samples = (colors: string[]) =>
  colors.map((color) => <i key={color} style={{ background: 'var(--' + color + ')' }} />);
const artwork = (...urls: string[]) => urls.map((src) => <img key={src} src={src} width="32" height="32" alt="" />);
const typography = (
  <span className="sb-sample-type">
    <b>Aa</b>
    <span>Aa</span>Aa
  </span>
);
const corners = (values: string[]) => values.map((v) => <i key={v} style={{ borderRadius: v }} />);
const icons = {
  System: ['widget-2', 'palette-round', 'layers', 'magic-stick-3'].map((name) => (
    <Icon key={name} name={name} size={28} />
  )),
  Flags: artwork(brazil, japan, france, sweden),
  Payments: artwork(bitcoin, ethereum, tether, usd),
  Brands: artwork(google, figma, spotify, discord),
};
const tokenSamples: Record<string, ReactNode> = {
  'prim-color': samples(['indigo', 'teal', 'lime', 'yellow', 'fuchsia'].map((k) => 'color-' + k + '-500')),
  'prim-type': typography,
  'prim-rounding': corners(['0', 'var(--rounding-4)', 'var(--rounding-12)', '50%']),
  'prim-spacing': [16, 24, 32, 40, 48].map((height) => (
    <i key={height} style={{ width: 12, height, borderRadius: 3 }} />
  )),
  'prim-size': [16, 24, 32, 40, 48].map((width) => <i key={width} style={{ width, height: width, borderRadius: 4 }} />),
  'brand-color': samples([450, 500, 550, 600].map((v) => 'brand-color-solid-' + v)),
  'brand-contrast': ['default', 'contrast'].map((v) => <i key={v} data-contrast={v} className="sb-sample-panel" />),
  'brand-rounding': corners(['none', 'm', '2xl', 'full'].map((k) => 'var(--rounding-' + k + ')')),
  'brand-type': typography,
  'brand-icon': (['bold', 'linear', 'outline'] as const).map((iconStyle) => (
    <Icon key={iconStyle} name="star" size={32} iconStyle={iconStyle} />
  )),
  'sys-color': samples(
    ['neutral', 'informative', 'positive', 'warning', 'negative'].map((k) => 'system-color-' + k + '-500'),
  ),
  'sys-theme': ['light', 'dark'].map((v) => (
    <i key={v} className="sb-sample-panel" data-theme={v} style={{ background: 'var(--surface-base-fill-raised)' }} />
  )),
  'sys-appearance': ['solid', 'soft', 'outline', 'ghost'].map((v) => (
    <i className="sb-sample-control" key={v} data-appearance={v} data-state="default" />
  )),
  'sys-state': ['default', 'hover', 'active', 'disabled'].map((v) => (
    <i className="sb-sample-control" key={v} data-appearance="solid" data-state={v} />
  )),
  'sys-status': ['information', 'positive', 'warning', 'negative'].map((v) => (
    <i key={v} data-status={v} style={{ background: 'var(--status-fill-solid)' }} />
  )),
  'sys-responsive': [64, 48, 32, 20].map((width) => (
    <i
      key={width}
      style={{ width, background: 'none', border: '1px solid var(--accent-fill-solid)', borderRadius: 4 }}
    />
  )),
  'sys-position': (
    <span className="sb-sample-group">
      {['row-first', 'middle', 'row-last'].map((v) => (
        <i key={v} data-position={v} />
      ))}
    </span>
  ),
};

type Entry = { name: string; story: string; sample: ReactNode };
const sections: [string, Entry[]][] = [
  ...(['Primitives', 'Brand', 'System'] as const).map((group, i): [string, Entry[]] => [
    group,
    COLLECTION_ORDER.filter((key) => key.startsWith(['prim-', 'brand-', 'sys-'][i])).map((key) => ({
      name: collections[key].figmaName.replace(/^[◉★❖]\s*/, ''),
      story: STORY_OF[key],
      sample: tokenSamples[key],
    })),
  ]),
  [
    'Icons',
    Object.entries(icons).map(([name, sample]) => ({
      name,
      story: 'icons-' + name.toLowerCase() + '--' + name.toLowerCase(),
      sample,
    })),
  ],
  ...Object.entries(componentGroups).map(([group, items]): [string, Entry[]] => [
    group,
    items.map((name) => ({
      name,
      story: 'components-' + name.toLowerCase().replaceAll(' ', '-') + '--variants',
      sample: previews[name],
    })),
  ]),
];
function Tile({ group, entry: { name, story, sample } }: { group: string; entry: Entry }) {
  const label = group + ' / ' + name;
  const node = nodes[story as keyof typeof nodes];
  return (
    <article className="sb-card sb-catalog__tile" data-story={story}>
      <h3>
        <span>{group}</span>
        <span>/</span>
        {name}
      </h3>
      <div className="sb-catalog__preview" inert aria-hidden="true">
        <div>{sample}</div>
      </div>
      <div className="sb-catalog__links">
        <a
          href={'./?path=/story/' + story}
          target="_top"
          aria-label={'Storybook — ' + label}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.altKey || event.shiftKey || event.button !== 0) return;
            event.preventDefault();
            addons.getChannel().emit(SELECT_STORY, { storyId: story });
          }}
        >
          <img src={storybook} width="16" height="16" alt="" />
          Storybook
        </a>
        <a
          href={
            'https://www.figma.com/design/gbgGmuUBQ7sIfL256KaDXX/Foundation---Core?node-id=' + node.replace(':', '-')
          }
          target="_blank"
          rel="noopener noreferrer"
          aria-label={'Figma — ' + label}
        >
          <img src={figma} width="16" height="16" alt="" />
          Figma
        </a>
      </div>
    </article>
  );
}
const anchor = (group: string) => 'overview-' + group.toLowerCase().replaceAll(' ', '-');
export function OverviewCatalog() {
  return (
    <>
      <nav className="sb-catalog-nav" aria-label="Разделы обзора">
        {[...sections.map(([title]) => title), 'Начало работы'].map((title) => (
          <a key={title} target="_self" href={'#' + anchor(title)}>
            {title}
          </a>
        ))}
      </nav>
      {sections.map(([title, items]) => (
        <Section key={title} id={anchor(title)} title={title}>
          <div className="sb-catalog">
            {items.map((item) => (
              <Tile key={item.story} group={title} entry={item} />
            ))}
          </div>
        </Section>
      ))}
    </>
  );
}
