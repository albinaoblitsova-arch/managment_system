import type { FC } from 'react';

import { CloseButton } from '@mantine/core';

import { clsx } from 'clsx';

import type { EstimateStatus } from '~/types/task/Estimate';
import { getEstimateExceeded, mapEstimateStatusToWarningText } from '~/types/task/Estimate';

import styles from './EstimateInfo.module.scss';

type EstimateInfoProps = Readonly<{
    className?: string;
    onCloseClick?: () => void;
    timeSpent: number;
    estimate: number | null;
    status: EstimateStatus;
}>;

export const EstimateInfo: FC<EstimateInfoProps> = props => {
    const { className, status, onCloseClick, estimate, timeSpent } = props;

    if (status === 'baseline') return null;

    return (
        <div className={clsx(styles.root, className)} data-status={status}>
            {mapEstimateStatusToWarningText[status](getEstimateExceeded(timeSpent, estimate))}
            {status === 'nearly-exceeded' && (
                <CloseButton onClick={onCloseClick} size={16} className={styles.close} />
            )}
        </div>
    );
};
