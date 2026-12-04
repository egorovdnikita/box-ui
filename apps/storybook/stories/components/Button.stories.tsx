import type { Meta, StoryObj } from '@storybook/react-vite';
import { useGlobals } from 'storybook/preview-api';
import { Icon } from '@box-ui/icons';
import { Button, type ButtonSize, type ControlAppearance, type ControlState, type StatusTone } from '@box-ui/react';
import { Page } from '../_ui';

const meta: Meta = { id: 'components-button', title: 'Компоненты/Button' };
export default meta;

const sizes: ButtonSize[] = ['xxl', 'xl', 'l', 'm', 's', 'xs', 'xxs'];
const types = { accent: 'Priority', status: 'Status', static: 'Static', neutral: 'Neutral' } as const;

export const Variants: StoryObj = {
  name: 'Варианты',
  render: function Render() {
    const [globals] = useGlobals();
    const modes = {
      appearance: globals.appearance as ControlAppearance,
      state: globals.state as ControlState,
      status: globals.status as StatusTone,
      disabled: globals.state === 'disabled',
    };
    return (
      <Page title="Button">
        {Object.entries(types).map(([key, title]) => {
          const family = key as keyof typeof types;
          return (
            <section key={family}>
              <h2>{title}</h2>
              <div style={{ display: 'flex', gap: 'var(--spacing-m)', flexWrap: 'wrap' }}>
                {sizes.map((size) => (
                  <div
                    key={size}
                    style={{ display: 'grid', justifyItems: 'center', alignContent: 'start', gap: 'var(--spacing-xs)' }}
                  >
                    <span>{size.toUpperCase()}</span>
                    <Button {...modes} family={family} size={size}>
                      Button
                    </Button>
                    <Button
                      {...modes}
                      family={family}
                      size={size}
                      iconOnly
                      aria-label={`Иконка · ${title} · ${size}`}
                      startIcon={<Icon name="default" />}
                    />
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </Page>
    );
  },
};
