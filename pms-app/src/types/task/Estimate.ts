import { formatRecordedTime } from '~/utils/projectUtils';
import { formatMinutes } from '~/utils/taskUtils';

export type EstimateStatus = 'not-set' | 'baseline' | 'nearly-exceeded' | 'exceeded';
type EstimatePreset = Readonly<{
    label: string;
    minutes: number;
}>;

export const getEstimateStatus = (value: number | null, timeSpent: number): EstimateStatus => {
    if (value === null || value === 0) return 'not-set';
    const timeSpentInMinutes = timeSpent / 60;

    if (value < timeSpentInMinutes) return 'exceeded';
    else if (timeSpentInMinutes === value) return 'baseline';
    else if (timeSpentInMinutes >= value * 0.6) return 'nearly-exceeded';

    return 'baseline';
};

export const getEstimateExceeded = (timeSpent: number, estimate: number | null): number | null => {
    if (estimate === null || timeSpent <= estimate) return null;
    return timeSpent / 60 - estimate;
};

export const formatEstimate = (minutes: number | null): string => {
    // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
    if (minutes === null || minutes === undefined || minutes === 0) return 'Не указан';
    return formatRecordedTime(minutes * 60);
};

export const mapEstimateStatusToEmoji: Record<EstimateStatus, string> = {
    'not-set': '',
    'baseline': '',
    'nearly-exceeded': ' ☢️',
    'exceeded': ' 💀',
};

export const mapEstimateStatusToWarningText: Record<
    EstimateStatus,
    (minutes: number | null) => string
> = {
    'not-set': () => 'Не забудьте поставить оценку',
    'baseline': () => '',
    'nearly-exceeded': () => 'Скоро будет превышен. Не забудьте обновить',
    'exceeded': minutes =>
        minutes !== null
            ? `Превышен на ${formatMinutes(minutes)}. Обновите оценку`
            : 'Превышен. Обновите оценку',
};

export const estimatePresets: readonly EstimatePreset[] = [
    { label: '+1h', minutes: 60 },
    { label: '+2h', minutes: 120 },
    { label: '+4h', minutes: 240 },
];
