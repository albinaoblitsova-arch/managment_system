import * as A from 'fp-ts/Array';
import * as Eq from 'fp-ts/Eq';
import { pipe } from 'fp-ts/function';
import * as Ord from 'fp-ts/Ord';
import { Lens } from 'monocle-ts';

import type { ShortUserInfo } from '~/api/user/contracts';

import type { TaskSpecialActionPermission } from '~/types/task/TaskSpecialActionPermission';

import { indexArrayFromPredicate } from '~/utils/lens';
import type { ISODate, ISODateTime } from '~/utils/opaque/iso-date';
import { ISODateOrd } from '~/utils/opaque/iso-date';

import type { CustomField } from './CustomField';
import type { TaskComment } from './TaskComment';
import type { TaskStatusNew } from './TaskStatus';
import type { TaskType } from './TaskType';

export type Task = {
    id: string;
    name: string;
    type: TaskType;
    isMilestone: boolean;
    status: TaskStatusNew;
    startDate: ISODate | null;
    dueDate: ISODate | null;
    customFields?: CustomField[];
    estimate: number | null;
    timeSpent: number | null;
    totalTime: number | null;
    assignee: ShortUserInfo[];
    createdAt: ISODateTime;
    children?: Task[];
    parentId: string | null;
    parent: {
        id: string;
        name: string;
    } | null;
    allowedTaskStatuses: TaskStatusNew[];
    allowedTaskTypes: string[];
    order?: number;
    lastComment?: TaskComment | null;
    specialActionPermissions: TaskSpecialActionPermission[];
};

export const TaskLens = Lens.fromProp<Task>();
export const TaskIndex = indexArrayFromPredicate<Task, string>((task, id) => task.id === id);

const userEq = pipe(
    Eq.eqStrict,
    Eq.contramap((user: ShortUserInfo) => user.id),
);

export const AssigneesEq = pipe(userEq, A.getEq);

/** @public */
export const TaskAssigneesEq = pipe(
    AssigneesEq,
    Eq.contramap((task: Task) => task.assignee),
);

/** @public */
export const TimeRecordOrd = pipe(
    ISODateOrd,
    Ord.contramap((record: TimeRecorded) => record.date),
);

export type HomeTask = {
    id: string;
    name: string;
    status: TaskStatusNew;
    startDate: ISODate | null;
    dueDate: ISODate | null;
    estimate: number | null;
    totalTime: number | null;
    allowedTaskStatuses: TaskStatusNew[];
    allowedTaskTypes: string[];
    type: TaskType;
    isMilestone: boolean;
    specialActionPermissions: TaskSpecialActionPermission[];
};

export type TimeRecorded = {
    id: string;
    user: ShortUserInfo;
    timeInSeconds: number;
    formattedTime: string;
    date: ISODate;
};
