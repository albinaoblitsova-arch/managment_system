import type { EventCallable } from 'effector';
import { createEvent, merge, sample } from 'effector';

import { constant, pipe } from 'fp-ts/function';

import { debounce, or } from 'patronum';

import { createUpdateTaskDescriptionMutation } from '~/api/tasks/update';
import type { UpdateVacationDescriptionMutationParams } from '~/api/vacations';
import { createUpdateVacationDescriptionMutation } from '~/api/vacations';

import { TaskFullLens } from '~/types/task/TaskFull';
import { TaskType } from '~/types/task/TaskType';

import type { EnqueueSnackbarFxParams } from '../../shared/notistack';
import { enqueueSnackbarFx } from '../../shared/notistack';
import type { TaskDetailsActionFactory } from '../shared';

/** @public */
export type TaskDetailsUpdateDescriptionModel = {
    immediateUpdateInitiated: EventCallable<string>;
    updateInitiated: EventCallable<string>;
};

export const createTaskDetailsUpdateDescriptionModel: TaskDetailsActionFactory<
    TaskDetailsUpdateDescriptionModel
> = ({ currentTaskValidated }) => {
    const updateTaskDescriptionMutation = createUpdateTaskDescriptionMutation();
    const vacationUpdateDescriptionMutation = createUpdateVacationDescriptionMutation();
    const updateInitiated = createEvent<string>();
    const immediateUpdateInitiated = createEvent<string>();

    const updateTask = sample({
        clock: updateInitiated,
        source: currentTaskValidated,
        fn: (task, description) => pipe(task, TaskFullLens('description').set(description)),
    });

    sample({
        clock: [
            debounce(updateInitiated, 500),
            sample({
                clock: immediateUpdateInitiated,
                source: currentTaskValidated,
                filter: (task, description) => task.description !== description,
                fn: (_, description) => description,
            }),
        ],
        source: currentTaskValidated,
        filter: task => task.type !== TaskType.Vacation,
        fn: (task, description) => ({ id: task.id, description }),
        target: updateTaskDescriptionMutation.start,
    });

    sample({
        clock: [
            debounce(updateInitiated, 500),
            sample({
                clock: immediateUpdateInitiated,
                source: currentTaskValidated,
                filter: (task, description) => task.description !== description,
                fn: (_, description) => description,
            }),
        ],
        source: currentTaskValidated,
        filter: task =>
            task.type === TaskType.Vacation && task.startDate !== null && task.dueDate !== null,
        fn: (task, description): UpdateVacationDescriptionMutationParams => ({
            id: task.id,
            description,
        }),
        target: vacationUpdateDescriptionMutation.start,
    });

    sample({
        clock: [
            updateTaskDescriptionMutation.finished.failure,
            vacationUpdateDescriptionMutation.finished.failure,
        ],
        fn: constant<EnqueueSnackbarFxParams>({
            message: 'Не удалось обновить описание задачи',
            variant: 'error',
        }),
        target: enqueueSnackbarFx,
    });

    return {
        updateTask,
        refresh: merge([
            updateTaskDescriptionMutation.finished.finally,
            vacationUpdateDescriptionMutation.finished.finally,
        ]),
        abortRefresh: merge([
            updateTaskDescriptionMutation.started,
            vacationUpdateDescriptionMutation.started,
        ]),
        $isUpdating: or(
            updateTaskDescriptionMutation.$pending,
            vacationUpdateDescriptionMutation.$pending,
        ),

        updateInitiated,
        immediateUpdateInitiated,
    };
};
