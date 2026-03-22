import type { EventCallable } from 'effector';
import { createEvent, sample } from 'effector';

import { constant, pipe } from 'fp-ts/function';
import * as P from 'fp-ts/Predicate';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';
import { enqueueSnackbarFx } from '~/store/shared/notistack';

import { createUpdateTaskCustomFieldsMutation } from '~/api/tasks/update';

import { CustomFieldIndex, CustomFieldLens } from '~/types/task/CustomField';
import { TaskFullLens } from '~/types/task/TaskFull';

import type { TaskDetailsActionFactory } from '../shared';

type UpdateTaskCustomFieldPayload = {
    name: string;
    value: string | null;
};

type ValidUpdateTaskCustomFieldPayload = {
    name: string;
    value: string;
};

const isUpdateTaskCustomFieldPayloadValid = (
    payload: UpdateTaskCustomFieldPayload,
): payload is ValidUpdateTaskCustomFieldPayload => payload.value !== null;

/** @public */
export type UpdateTaskDetailsCustomFieldsModel = {
    updateInitiated: EventCallable<UpdateTaskCustomFieldPayload>;
    changed: EventCallable<UpdateTaskCustomFieldPayload>;
};

export const createTaskDetailsCustomFieldsModel: TaskDetailsActionFactory<
    UpdateTaskDetailsCustomFieldsModel
> = ({ currentTaskValidated }) => {
    const updateTaskCustomFieldsMutation = createUpdateTaskCustomFieldsMutation();

    const changed = createEvent<UpdateTaskCustomFieldPayload>();
    const updateInitiated = createEvent<UpdateTaskCustomFieldPayload>();

    const changeValidated = sample({
        clock: changed,
        filter: isUpdateTaskCustomFieldPayloadValid,
    });

    const updateValidated = sample({
        clock: updateInitiated,
        filter: isUpdateTaskCustomFieldPayloadValid,
    });

    sample({
        clock: [changeValidated, updateInitiated],
        filter: P.not(isUpdateTaskCustomFieldPayloadValid),
        fn: constant<EnqueueSnackbarFxParams>({
            message: 'Поле не может быть пустым',
            variant: 'error',
        }),
        target: enqueueSnackbarFx,
    });

    const updateTask = sample({
        clock: [updateValidated, changeValidated],
        source: currentTaskValidated,
        fn: (task, { name, value }) =>
            pipe(
                task,
                TaskFullLens('customFields')
                    .composeOptional(CustomFieldIndex.index(name))
                    .modify(CustomFieldLens('value').set(value)),
            ),
    });

    sample({
        clock: updateValidated,
        source: currentTaskValidated,
        fn: (task, { name, value }) => ({
            id: task.id,
            [name]: value,
        }),
        target: updateTaskCustomFieldsMutation.start,
    });

    return {
        changed,
        updateInitiated,
        updateTask,

        $isUpdating: updateTaskCustomFieldsMutation.$pending,

        refresh: updateTaskCustomFieldsMutation.finished.finally,
        abortRefresh: updateTaskCustomFieldsMutation.started,
    };
};
