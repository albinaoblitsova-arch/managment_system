import * as A from 'fp-ts/Array';
import * as B from 'fp-ts/boolean';
import { pipe } from 'fp-ts/function';

import type { Task } from '~/types/task/Task';
import type { TaskStatusNew } from '~/types/task/TaskStatus';

import { mapTaskChildren, TaskChildrenLens, TaskStatusLens } from './lib';

type UpdateTaskStatusParams = {
    id: string;
    status: TaskStatusNew;
    updateSubtasksStatus: boolean;
};

const updateChildStatusIfFind = (id: string, status: TaskStatusNew, task: Task) =>
    pipe(
        task,
        mapTaskChildren(childTask =>
            pipe(
                childTask.id === id,
                B.fold(
                    () => childTask,
                    () => ({ ...childTask, status }),
                ),
            ),
        ),
    );

const updateChildrenStatusIfNeed = (
    status: TaskStatusNew,
    updateSubtasksStatus: boolean,
    children: Task[],
) =>
    pipe(
        updateSubtasksStatus,
        B.fold(
            () => children,
            () =>
                pipe(
                    children,
                    A.map(taskChild => ({ ...taskChild, status })),
                ),
        ),
    );

export const updateTaskStatusReducer = (
    kv: Task[],
    { id, status, updateSubtasksStatus }: UpdateTaskStatusParams,
): Task[] =>
    pipe(
        kv,
        A.map(task =>
            pipe(
                task.id === id,
                B.fold(
                    () => updateChildStatusIfFind(id, status, task),
                    () =>
                        pipe(
                            task,
                            TaskStatusLens.set(status),
                            TaskChildrenLens.modify(children =>
                                updateChildrenStatusIfNeed(status, updateSubtasksStatus, children),
                            ),
                        ),
                ),
            ),
        ),
    );
