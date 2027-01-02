import { Icon } from '@box-ui/icons';
import { IconButton, type ControlAppearance, type StatusTone } from './components';

export type FeedbackStatus = 'neutral' | StatusTone;
export type FeedbackAppearance = Exclude<ControlAppearance, 'ghost'>;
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
      family="neutral"
      appearance="solid"
      data-focus-visible={focus || undefined}
      data-theme={onColor ? 'light' : undefined}
      icon={<Icon name="close" iconStyle="bold" size="min" />}
      onClick={onClick}
    />
  );
}
