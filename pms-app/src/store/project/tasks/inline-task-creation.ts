import type { EventCallable, Store } from 'effector';
import { combine, createEvent, createStore, merge, sample } from 'effector';

import { omit } from 'fp-ts-std/Struct';

import type { DeleteArrayKVValueParams, ReplaceArrayKVValueParams } from '~/store/shared/kv/array';
import { createTaskCreationModel } from '~/store/task-actions/task-creation';

import type { CreateTaskInput } from '~/api/tasks/create/lib';
import type { ShortUserInfo } from '~/api/user/contracts';

import type { Task } from '~/types/task/Task';
import type { TaskStatusNew } from '~/types/task/TaskStatus';

import type { ProjectTasksActionFactory } from './shared';

type CreateTaskParams = Omit<CreateTaskInput, 'status'> & {
    assignees: ShortUserInfo[];
    status: TaskStatusNew;
};

type InlineTaskCreationPosition = 'top' | 'bottom';
type InlineTaskCreationStartedParams = CreateTaskParams & {
    position: InlineTaskCreationPosition;
};

type ProjectTaskInlineCreationModel = {
    taskCreationStarted: EventCallable<InlineTaskCreationStartedParams>;
    $creatingTaskIds: Store<Set<string>>;
};

export const createProjectTaskInlineCreationModel: ProjectTasksActionFactory<
    ProjectTaskInlineCreationModel
> = ({ kv }) => {
    const taskCreationModel = createTaskCreationModel();

    const taskCreationStarted = createEvent<InlineTaskCreationStartedParams>();

    // Store для отслеживания ID создающихся задач
    const $creatingTaskIds = createStore<Set<string>>(new Set());

    // Store для хранения последней созданной оптимистичной задачи
    const $lastOptimisticTask = createStore<Task | null>(null);

    // Сохраняем оптимистичную задачу и добавляем её ID в множество создающихся
    sample({
        clock: taskCreationModel.optimisticTaskGenerated,
        target: $lastOptimisticTask,
    });

    sample({
        clock: taskCreationModel.optimisticTaskGenerated,
        source: $creatingTaskIds,
        fn: (creatingIds, task) => new Set([...creatingIds, task.id]),
        target: $creatingTaskIds,
    });

    // Удаляем ID оптимистичной задачи при успешном создании
    sample({
        clock: taskCreationModel.creationSucceed,
        source: combine({
            creatingIds: $creatingTaskIds,
            lastOptimisticTask: $lastOptimisticTask,
        }),
        fn: ({ creatingIds, lastOptimisticTask }) => {
            const newSet = new Set(creatingIds);
            if (lastOptimisticTask) {
                newSet.delete(lastOptimisticTask.id);
            }
            return newSet;
        },
        target: $creatingTaskIds,
    });

    // Удаляем ID оптимистичной задачи при ошибке создания
    sample({
        clock: taskCreationModel.creationFailed,
        source: combine({
            creatingIds: $creatingTaskIds,
            lastOptimisticTask: $lastOptimisticTask,
        }),
        fn: ({ creatingIds, lastOptimisticTask }) => {
            const newSet = new Set(creatingIds);
            if (lastOptimisticTask) {
                newSet.delete(lastOptimisticTask.id);
            }
            return newSet;
        },
        target: $creatingTaskIds,
    });

    sample({
        clock: taskCreationStarted,
        fn: params => omit(['position'])(params),
        target: taskCreationModel.creationStarted,
    });

    sample({
        clock: taskCreationModel.optimisticTaskGenerated,
        source: taskCreationStarted,
        filter: ({ position }) => position === 'top',
        fn: (_, task) => task,
        target: kv.prepend,
    });

    sample({
        clock: taskCreationModel.optimisticTaskGenerated,
        source: taskCreationStarted,
        filter: ({ position }) => position === 'bottom',
        fn: (_, task) => task,
        target: kv.upsert,
    });

    sample({
        clock: taskCreationModel.creationFailed,
        source: taskCreationModel.optimisticTaskGenerated,
        fn: ({ id }): DeleteArrayKVValueParams<Task> => ({ find: task => task.id === id }),
        target: kv.delete,
    });

    sample({
        clock: taskCreationModel.creationSucceed,
        source: taskCreationModel.optimisticTaskGenerated,
        fn: ({ id: fakeId }, newValue): ReplaceArrayKVValueParams<Task> => ({
            newValue,
            find: task => task.id === fakeId,
        }),
        target: [kv.replace],
    });

    return {
        taskCreationStarted,
        $creatingTaskIds,
        refresh: merge([taskCreationModel.creationSucceed, taskCreationModel.creationFailed]),
        abortRefresh: taskCreationStarted,
    };
};
