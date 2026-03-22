import type { Event, Store } from 'effector';
import { createEvent, createStore, sample } from 'effector';
import { createAction } from 'effector-action';
import { persist } from 'effector-storage/local';

import { pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import { addDays, subDays } from 'date-fns/fp';
import { and, not, readonly } from 'patronum';

import { $currentDate } from '~/store/shared/current-date/model';
import { enqueueSnackbarFx } from '~/store/shared/notistack';
import { $isHomePage } from '~/store/shared/routing/model';
import { taskDetailsModel } from '~/store/task-details';
import { $isTaskOpened } from '~/store/view-specific/task';

import { createGetMyTasksQuery } from '~/api/tasks';
import {
    createUpdateTaskGroupMutation,
    createUpdateTaskRangeMutation,
    createUpdateTaskStatusMutation,
} from '~/api/tasks/update';
import type { User } from '~/api/user/contracts';

import type { HomeTask } from '~/types/task/Task';
import type { TaskFull } from '~/types/task/TaskFull';

import { indexArrayFromPredicate } from '~/utils/lens';
import { type ISODate, ISODateIso } from '~/utils/opaque/iso-date';

import {
    calculateGroupedTasksOrder,
    calculateGroupsCollapsed,
    groupTasks,
    toggleTaskCollapsed,
} from '../lib/grouping';
import type { TaskMovedPayload } from '../lib/move';
import { moveTask } from '../lib/move';
import type { SectionSortSettings, TaskGroup, TaskOrder, TasksCollapsed } from '../lib/shared';
import {
    errorTaskRangeUpdateSnackbarPayload,
    errorTaskUpdateSnackbarPayload,
    successTaskRangeUpdateSnackbarPayload,
    successTaskUpdateSnackbarPayload,
} from '../lib/shared';

/**  @public */
export type UserHomeFactoryParams = {
    $user: Store<User | null>;
    // HomePageGate.open
    initialized: Event<unknown>;
    allowPersist: boolean;
};

type HomeTasksUpdatedPayload = TaskFull;
type TaskCollapsedToggledPayload = string;

type TaskOrderSettingsUpdatedPayload = {
    sectionId: string;
    groupTitle: string;
    settings: SectionSortSettings;
};

// TODO: get date by group ID instead of group title
const groupIndexToApiDate = (now: Date, groupTitle: string): ISODate | null => {
    switch (groupTitle) {
        case 'Сегодня':
            return ISODateIso.to(now);
        case 'Просрочено':
            return pipe(now, subDays(1), ISODateIso.to);
        case 'Следующие':
            return pipe(now, addDays(1), ISODateIso.to);
        case 'Не запланировано':
            return null;
        default:
            return null;
    }
};
const initialTaskOrder: TaskOrder = {
    version: 1,
    groups: {},
    groupSettings: {},
};

const homeTasksIndex = indexArrayFromPredicate<HomeTask, string>((item, id) => item.id === id);

export const userHomeFactory = ({ $user, initialized, allowPersist }: UserHomeFactoryParams) => {
    const updateTaskStatusMutation = createUpdateTaskStatusMutation();
    const updateTaskRangeMutation = createUpdateTaskRangeMutation();
    const updateTaskGroupMutation = createUpdateTaskGroupMutation();

    const getMyTasksQuery = createGetMyTasksQuery();
    const refreshMyTasksQuery = createGetMyTasksQuery();

    const $tasks = createStore<HomeTask[]>([]);
    const $isLoading = getMyTasksQuery.$pending;
    const $isRefreshing = refreshMyTasksQuery.$pending;

    const homeTasksRefreshed = createEvent();

    const homeTasksUpdated = createEvent<HomeTasksUpdatedPayload>();

    const homeTaskInsertOrUpdate = createEvent<HomeTask>();
    const homeTaskRemoved = createEvent<string>();

    const statusUpdateInitiated = updateTaskStatusMutation.start;
    const rangeUpdateInitiated = updateTaskRangeMutation.start;

    const taskCollapsedToggled = createEvent<TaskCollapsedToggledPayload>();
    const taskMoveInitiated = createEvent<TaskMovedPayload>();

    const tasksOrderSettingsUpdated = createEvent<TaskOrderSettingsUpdatedPayload>();

    const $groupedTasks = createStore<TaskGroup[]>([]);

    const $tasksOrder = createStore<TaskOrder>(initialTaskOrder);
    const $groupsCollapsed = createStore<TasksCollapsed>({});

    sample({
        clock: initialized,
        source: $user,
        filter: Boolean,
        fn: user => ({ assignee_id: user.id }),
        target: getMyTasksQuery.start,
    });

    sample({
        clock: homeTasksRefreshed,
        source: $user,
        filter: Boolean,
        fn: user => ({ assignee_id: user.id }),
        target: refreshMyTasksQuery.start,
    });

    sample({
        clock: [getMyTasksQuery.finished.success, refreshMyTasksQuery.finished.success],
        fn: ({ result }) => result,
        target: $tasks,
    });

    createAction(homeTasksUpdated, {
        source: $user,
        target: {
            homeTaskInsertOrUpdate,
            homeTaskRemoved,
        },
        fn: (target, user, task) => {
            if (user === null) return;

            if (task.assignee.some(assigned => assigned.id === user.id)) {
                target.homeTaskInsertOrUpdate(task);
            } else {
                target.homeTaskRemoved(task.id);
            }
        },
    });

    sample({
        clock: homeTaskInsertOrUpdate,
        source: $tasks,
        fn: (homeTasks, updatedTask) =>
            pipe(
                homeTasks,
                O.fromPredicate(tasks => tasks.some(task => task.id === updatedTask.id)),
                O.map(homeTasksIndex.index(updatedTask.id).set(updatedTask)),
                O.getOrElse(() => homeTasks.concat(updatedTask)),
            ),
        target: $tasks,
    });

    sample({
        clock: homeTaskRemoved,
        source: $tasks,
        fn: (homeTasks, removedTaskId) => homeTasks.filter(task => task.id !== removedTaskId),
        target: $tasks,
    });

    // state sync
    sample({
        clock: $isTaskOpened,
        filter: and($isHomePage, taskDetailsModel.$taskWasUpdated, not($isTaskOpened)),
        target: homeTasksRefreshed,
    });

    sample({
        clock: $tasks,
        source: { tasksCollapsed: $groupsCollapsed, tasksOrder: $tasksOrder, now: $currentDate },
        fn: ({ tasksCollapsed, tasksOrder, now }, tasks) =>
            groupTasks({ tasks, tasksCollapsed, tasksOrder, now }),
        target: $groupedTasks,
    });

    sample({
        clock: $groupedTasks,
        source: $tasksOrder,
        fn: (tasksOrder, groupedTasks) => calculateGroupedTasksOrder({ groupedTasks, tasksOrder }),
        target: $tasksOrder,
    });

    sample({
        clock: $groupedTasks,
        fn: groups => calculateGroupsCollapsed({ groups }),
        target: $groupsCollapsed,
    });

    sample({
        clock: taskCollapsedToggled,
        source: $groupedTasks,
        fn: (groupedTasks, groupTitle) => toggleTaskCollapsed({ groupTitle, groupedTasks }),
        target: $groupedTasks,
    });

    sample({
        clock: tasksOrderSettingsUpdated,
        source: $tasksOrder,
        fn: (tasksOrder, { settings, sectionId, groupTitle }) => ({
            ...tasksOrder,
            groupSettings: {
                ...tasksOrder.groupSettings,
                [sectionId]: {
                    ...tasksOrder.groupSettings[sectionId],
                    [groupTitle]: settings,
                },
            },
        }),
        target: $tasksOrder,
    });

    sample({
        clock: taskMoveInitiated,
        source: $currentDate,
        filter: (_, { fromGroup, toGroup }) => fromGroup !== toGroup,
        fn: (now, { taskId, toGroup }) => ({
            id: taskId,
            due_date: groupIndexToApiDate(now, toGroup),
        }),
        target: updateTaskGroupMutation.start,
    });

    sample({
        clock: taskMoveInitiated,
        source: { groupedTasks: $groupedTasks },
        filter: (_, { fromGroup, toGroup }) => fromGroup === toGroup,
        fn: ({ groupedTasks }, taskMovedPayload) => moveTask({ groupedTasks, taskMovedPayload }),
        target: $groupedTasks,
    });

    sample({
        clock: [
            updateTaskStatusMutation.finished.success,
            updateTaskRangeMutation.finished.success,
            updateTaskGroupMutation.finished.success,
        ],
        fn: ({ result }) => result,
        target: homeTaskInsertOrUpdate,
    });

    sample({
        clock: updateTaskRangeMutation.finished.success,
        fn: successTaskRangeUpdateSnackbarPayload,
        target: enqueueSnackbarFx,
    });

    sample({
        clock: updateTaskRangeMutation.finished.failure,
        fn: errorTaskRangeUpdateSnackbarPayload,
        target: enqueueSnackbarFx,
    });

    sample({
        clock: updateTaskGroupMutation.finished.success,
        fn: successTaskUpdateSnackbarPayload,
        target: enqueueSnackbarFx,
    });

    sample({
        clock: updateTaskGroupMutation.finished.failure,
        fn: ({ error }) => errorTaskUpdateSnackbarPayload(error),
        target: enqueueSnackbarFx,
    });

    if (allowPersist) {
        persist({ store: $tasksOrder, key: 'tasksOrder' });
        persist({ store: $groupsCollapsed, key: 'tasksCollapsed' });
    }

    return {
        $groupedTasks: readonly($groupedTasks),
        $tasksOrder: readonly($tasksOrder),
        $isLoading,
        $isRefreshing,

        statusUpdateInitiated,
        rangeUpdateInitiated,
        taskCollapsedToggled,
        tasksOrderSettingsUpdated,
        taskMoveInitiated,
    };
};

export type UserHomeModel = ReturnType<typeof userHomeFactory>;
