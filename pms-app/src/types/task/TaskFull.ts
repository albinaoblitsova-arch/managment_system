import { Lens } from 'monocle-ts';

import type { ProjectSpace } from '~/api/projects/contracts';
import type { ShortUserInfo } from '~/api/user/contracts';

import type { Task } from '~/types/task/Task';

import { indexArrayFromPredicate } from '~/utils/lens';
import type { ISODate } from '~/utils/opaque/iso-date';

import type { CustomField } from './CustomField';
import type { TaskComment } from './TaskComment';
import type { TaskStatusNew } from './TaskStatus';

export type TaskFull = Task & {
    description: string | null;
    project: {
        id: string;
        name: string;
        space: ProjectSpace;
        allowedTaskStatuses: TaskStatusNew[];
        allowedTaskTypes: string[];
        isPrivate: boolean;
    };
    comments: TaskComment[];
    time_recorded_by_users: TaskTimeSpent[];
    isBugOnProduction: boolean;
    customFields: CustomField[];
    weeekId: string | null;
    author: ShortUserInfo | null;
    validationErrors: string[];
};

export const TaskFullLens = Lens.fromProp<TaskFull>();
export const TaskFullLensNullable = Lens.fromNullableProp<TaskFull>();

/** @public */
export const TaskFullIndex = indexArrayFromPredicate<TaskFull, string>(
    (task, id) => task.id === id,
);
export const TaskCommentIndex = indexArrayFromPredicate<TaskComment, string>(
    (comment, id) => comment.id === id,
);

export type ActivityComment = {
    comment: TaskComment;
    canBeEdited: boolean;
    canBeDeleted: boolean;
};

export type TaskTimeSpent = {
    id: string;
    time_in_seconds: number;
    date: ISODate;
    user: ShortUserInfo;
};
