import type { ReactElement } from 'react';

import type { ShortUserInfo } from '~/api/user/contracts';

import type { Task } from '~/types/task/Task';
import type { TaskStatusNew } from '~/types/task/TaskStatus';
import type { TaskGroupingType } from '~/types/TaskTypes';

export type ProjectTaskGroup = {
    id: string;
    title: string;
    kind: TaskGroupingType;
    widget?: ReactElement;
    tasks: Task[];
    props: TaskStatusNew | ShortUserInfo | null;
    timeInfo: {
        timeSpent: number;
        estimate: number;
    } | null;
};
