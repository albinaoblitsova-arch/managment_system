import type { Event, EventCallable, Store } from 'effector';
import { combine, createEvent, createStore, merge, restore, sample } from 'effector';

import { constant, constNull, flow, identity, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';
import * as RA from 'fp-ts/ReadonlyArray';
import * as RR from 'fp-ts/ReadonlyRecord';

import { concurrency } from '@farfetched/core';
import { or, readonly } from 'patronum';
import { match } from 'ts-pattern';

import type { EntityActionFactory } from '~/store/shared/entity-model-factory';
import { createEntityModelFactory } from '~/store/shared/entity-model-factory';
import type { RefreshAction } from '~/store/shared/refresh-model';
import { createRefreshModel } from '~/store/shared/refresh-model';
import {
    getVacationTaskConstraintsQuery,
    getVacationTaskConstraintsWithPermissionsQuery,
} from '~/store/vacations/constraints';

import { createGetTaskByIdQuery } from '~/api/tasks';
import { createGetProjectMembersQuery } from '~/api/user';
import type { ShortUserInfo } from '~/api/user/contracts';

import { type Task, TaskIndex } from '~/types/task/Task';
import type { TaskComment } from '~/types/task/TaskComment';
import type { TaskFull } from '~/types/task/TaskFull';
import { TaskFullLensNullable } from '~/types/task/TaskFull';
import { TaskType } from '~/types/task/TaskType';

import { getJsonApiErrorText } from '~/utils/ErrorHandler';
import { isValueSet } from '~/utils/optional';
import { getProjectAvailableUsersType, ProjectUserType } from '~/utils/projectUtils';

import type { TaskDetailsDeleteTaskModel } from './delete';
import { createTaskDetailsDeleteTaskModel } from './delete';

import { $users } from '../private/model';
import { $currentUser } from '../user/model';

type CreateTaskDetailsModelParams = {
    init: Event<{ id: string }>;
};

type Comment = {
    comment: TaskComment;
    canBeEdited: boolean;
    canBeDeleted: boolean;
};

type TaskDetailsModel = {
    $currentTask: Store<TaskFull | null>;
    $isUpdating: Store<boolean>;
    $isInitialLoading: Store<boolean>;
    $error: Store<string | null>;
    $assignableUsers: Store<ShortUserInfo[]>;
    $comments: Store<Comment[]>;
    $taskWasUpdated: Store<boolean>;
    deleteTaskModel: TaskDetailsDeleteTaskModel;
    reinit: EventCallable<void>;
};

type TaskDetailsActionParams = {
    $currentTask: Store<TaskFull | null>;
    currentTaskValidated: Event<TaskFull>;
};
type TaskDetailsAction = RefreshAction & {
    updateTask?: Event<TaskFull>;
    updateSubtask?: Event<Task>;
    $isUpdating?: Store<boolean>;
    reinit?: EventCallable<void>;
};
export type TaskDetailsActionFactory<T = unknown> = EntityActionFactory<
    TaskDetailsActionParams,
    TaskDetailsAction & T
>;

export const createTaskDetailsModel = createEntityModelFactory<
    CreateTaskDetailsModelParams,
    TaskDetailsModel,
    TaskDetailsActionParams,
    TaskDetailsAction,
    'updateTask' | 'updateSubtask' | 'abortRefresh'
>(({ initActions, init }) => {
    const initialGetTaskByIdQuery = createGetTaskByIdQuery();
    const getTaskByIdQuery = createGetTaskByIdQuery();
    const getProjectMembersQuery = createGetProjectMembersQuery();

    const $currentTask = createStore<TaskFull | null>(null);

    const currentTaskValidated = sample({
        clock: $currentTask,
        filter: Boolean,
    });

    const $comments = combine($currentTask, $currentUser, (task, user) => {
        if (!task || !user) return [];

        return task.comments.map(comment => ({
            comment,

            canBeEdited: user.id === comment.author.id,
            canBeDeleted: user.id === comment.author.id, // || currentUser.role === 'admin'
        }));
    });

    const $assignableUsers = combine(
        $currentTask,
        $users,
        getProjectMembersQuery.$data,
        (currentTask, allUsers, projectMembers) =>
            pipe(
                currentTask,
                O.fromNullable,
                O.map(task =>
                    getProjectAvailableUsersType(
                        task.project.isPrivate,
                        task.project.space.isPrivate,
                    ),
                ),
                O.map(type =>
                    match(type)
                        .with(ProjectUserType.ALL, constant(allUsers))
                        .with(ProjectUserType.MEMBER, constant(projectMembers))
                        .exhaustive(),
                ),
                O.fold(constant([]), identity),
            ),
    );

    sample({
        clock: init,
        target: initialGetTaskByIdQuery.start,
    });

    sample({
        clock: initialGetTaskByIdQuery.finished.success,
        fn: ({ result }) => ({ id: result.project.id }),
        target: getProjectMembersQuery.start,
    });

    const deleteTaskModel = createTaskDetailsDeleteTaskModel({ currentTaskValidated });

    const actions = initActions({ $currentTask, currentTaskValidated });

    const actionsArray = pipe(
        actions,
        RR.toReadonlyArray,
        RA.map(entry => entry[1]),
    );

    const taskUpdated = merge(actionsArray.map(action => action.updateTask).filter(isValueSet));
    const subtaskUpdated = merge(
        actionsArray.map(action => action.updateSubtask).filter(isValueSet),
    );

    const $taskWasUpdated = restore(
        merge([taskUpdated, subtaskUpdated]).map(() => true),
        false,
    );

    const taskFetchSucceed = merge([
        initialGetTaskByIdQuery.finished.success,
        getTaskByIdQuery.finished.success,
    ]);

    sample({
        clock: [
            sample({
                clock: taskFetchSucceed,
                fn: ({ result }) => result,
            }),
            taskUpdated,
        ],
        target: $currentTask,
    });

    sample({
        clock: subtaskUpdated,
        source: $currentTask,
        filter: Boolean,
        fn: (currentTask, updatedSubtask) =>
            pipe(
                currentTask,
                TaskFullLensNullable('children', [])
                    .composeOptional(TaskIndex.index(updatedSubtask.id))
                    .set(updatedSubtask),
            ),
        target: $currentTask,
    });

    const $error = combine(
        [initialGetTaskByIdQuery.$error, getTaskByIdQuery.$error],
        flow(
            RA.findFirst(e => e !== null),
            O.map(getJsonApiErrorText),
            O.getOrElseW(constNull),
        ),
    );

    const { refresh, abortRefresh } = createRefreshModel({ actions });

    sample({
        clock: refresh,
        source: $currentTask,
        filter: Boolean,
        fn: ({ id }) => ({ id }),
        target: getTaskByIdQuery.start,
    });

    concurrency(initialGetTaskByIdQuery, { strategy: 'TAKE_LATEST' });
    concurrency(getTaskByIdQuery, {
        strategy: 'TAKE_LATEST',
        abortAll: merge([initialGetTaskByIdQuery.started, abortRefresh]),
    });

    const reinit = createEvent();

    sample({
        clock: reinit,
        target: [
            ...actionsArray.map(action => action.reinit).filter(isValueSet),
            $taskWasUpdated.reinit,
        ],
    });

    sample({
        clock: $currentTask,
        source: $currentUser,
        filter: (user, task) => task?.type === TaskType.Vacation && user !== null,
        fn: user => ({
            for_user_id: user?.id ?? '',
        }),
        target: getVacationTaskConstraintsWithPermissionsQuery.start,
    });

    sample({
        clock: $currentTask,
        filter: task =>
            task !== null && task.type === TaskType.Vacation && task.assignee.length > 0,
        fn: task => ({
            for_user_id: task?.assignee.at(0)?.id ?? '',
        }),
        target: getVacationTaskConstraintsQuery.start,
    });

    return {
        $isInitialLoading: or(initialGetTaskByIdQuery.$pending, getProjectMembersQuery.$pending),
        $isUpdating: or(
            ...actionsArray.map(action => action.$isUpdating).filter(isValueSet),
            getTaskByIdQuery.$pending,
        ),

        $currentTask: readonly($currentTask),
        $taskWasUpdated: readonly($taskWasUpdated),
        $comments,
        $error,
        $assignableUsers,
        actions,
        deleteTaskModel,
        reinit,
    };
});
