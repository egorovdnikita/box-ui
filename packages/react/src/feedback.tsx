import { Icon } from '@box-ui/icons';
import { IconButton, type ControlAppearance, type StatusTone } from './components';

export type FeedbackStatus = 'neutral' | StatusTone;
export type FeedbackAppearance = ControlAppearance;
export type FeedbackProps = {
  status?: FeedbackStatus;
  appearance?: FeedbackAppearance;
  showIcon?: boolean;
};

const icons = {
  neutral: 'info-circle',
  information: 'info-circle',
  positive: 'check-circle',
  warning: 'danger-triangle',
  negative: 'danger-circle',
} satisfies Record<FeedbackStatus, string>;

export function feedbackAttributes(status: FeedbackStatus, appearance: FeedbackAppearance) {
  return { 'data-status': status, 'data-appearance': appearance, 'data-state': 'default' };
}

export function FeedbackIcon({ status }: { status: FeedbackStatus }) {
  return (
    <span className="box-feedback__icon">
      <Icon name={icons[status]} iconStyle="bold" size="3xs" />
    </span>
  );
}

// Static Soft на цветной подложке сохраняет белый цвет во всех брендах и темах.
export function feedbackButton(onColor: boolean, appearance: 'solid' | 'ghost') {
  return onColor
    ? ({
        family: 'static',
        appearance: 'soft',
        'data-accent': 'indigo',
        'data-contrast': 'default',
        'data-theme': 'light',
      } as const)
    : ({ family: 'neutral', appearance } as const);
}

export function CloseButton({
  onClick,
  label = 'Закрыть',
  focus,
  onColor,
}: {
  onClick: () => void;
  label?: string;
  focus?: boolean;
  onColor?: boolean;
}) {
  return (
    <IconButton
      aria-label={label}
      size="xxs"
      {...feedbackButton(!!onColor, 'solid')}
      data-focus-visible={focus || undefined}
      icon={<Icon name="close" iconStyle="bold" size="min" />}
      onClick={onClick}
    />
  );
}
