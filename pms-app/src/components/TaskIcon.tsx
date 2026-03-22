import type { FC } from 'react';

import type { TaskStatus, TaskStatusNew } from '~/types/task/TaskStatus';

import { getStatusColor } from '~/utils/taskStatusUtils';

import DefaultSVG from '~/assets/icons/default.svg?react';
import MilestoneSVG from '~/assets/icons/milestone.svg?react';

type TaskIconProps = {
    isMilestone?: boolean;
    status?: TaskStatus;
    color?: string;
    size?: number | string;
};

type TaskIconNewProps = {
    isMilestone?: boolean;
    status: TaskStatusNew;
};

export const TaskIcon: FC<TaskIconProps> = ({ isMilestone = false, status, color, size }) => {
    const currentColor = status !== undefined ? getStatusColor(status) : color;

    return isMilestone ? (
        <MilestoneSVG style={{ color: currentColor, width: size, height: size }} />
    ) : (
        <DefaultSVG style={{ color: currentColor, width: size, height: size }} />
    );
};

export const TaskIconNew: FC<TaskIconNewProps> = ({ status, isMilestone = false }) => {
    const { color } = status;

    return isMilestone ? <MilestoneSVG style={{ color }} /> : <DefaultSVG style={{ color }} />;
};
