import { sample } from 'effector';

import * as A from 'fp-ts/Array';
import { constant, constNull, flow, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';
import { enqueueSnackbarFx } from '~/store/shared/notistack';
import type { TaskInitialEstimateUpdateModel } from '~/store/task-actions/task-initial-estimate-update';
import { createTaskInitialEstimateUpdateModel } from '~/store/task-actions/task-initial-estimate-update';

import type { CustomField } from '~/types/task/CustomField';
import { CustomFieldType } from '~/types/task/CustomField';
import type { Task } from '~/types/task/Task';
import { TaskIndex, TaskLens } from '~/types/task/Task';
import { TaskFullLensNullable } from '~/types/task/TaskFull';

import { updateOrInsert } from '~/utils/array';
import { ISONumericString } from '~/utils/stringUtils';
import { INITIAL_ESTIMATE_FIELD_NAME } from '~/utils/taskUtils';

import type { TaskDetailsActionFactory } from '../shared';

type TaskDetailsUpdateAssigneesModel = {
    subtask: TaskInitialEstimateUpdateModel;
};

export const createTaskDetailsUpdateInitialEstimateModel: TaskDetailsActionFactory<
    TaskDetailsUpdateAssigneesModel
> = ({ currentTaskValidated }) => {
    const updateSubtaskInitialEstimateModel = createTaskInitialEstimateUpdateModel();

    const updateSubtaskOptimistically = sample({
        clock: updateSubtaskInitialEstimateModel.taskInitialEstimateUpdateInitiated,
        source: currentTaskValidated,
        fn: (task, { taskId, value }) => {
            const cfValue = ISONumericString.to(value);
            const onEmpty = (): CustomField => ({
                type: CustomFieldType.Number,
                name: INITIAL_ESTIMATE_FIELD_NAME,
                value: cfValue,
                options: [],
            });

            return pipe(
                task,
                TaskFullLensNullable('children', []).get,
                TaskIndex.index(taskId).getOption,
                O.map(
                    TaskLens('customFields').modify(
                        flow(
                            O.fromNullable,
                            O.map(
                                updateOrInsert(
                                    field => field.name === INITIAL_ESTIMATE_FIELD_NAME,
                                    item => ({ ...item, value: cfValue }),
                                    onEmpty,
                                ),
                            ),
                            O.getOrElse(flow(onEmpty, A.of)),
                        ),
                    ),
                ),
                O.getOrElseW(constNull),
            );
        },
    }).filter({ fn: (subtask: Task | null) => subtask !== null });

    sample({
        clock: updateSubtaskInitialEstimateModel.taskInitialEstimateUpdated,
        fn: constant<EnqueueSnackbarFxParams>({
            message: 'Initial Estimate задачи успешно обновлены',
            variant: 'success',
        }),
        target: enqueueSnackbarFx,
    });

    sample({
        clock: updateSubtaskInitialEstimateModel.taskInitialEstimateUpdateFailed,
        fn: constant<EnqueueSnackbarFxParams>({
            message: 'Не удалось обновить Initial Estimate задачи',
            variant: 'error',
        }),
        target: enqueueSnackbarFx,
    });

    return {
        subtask: updateSubtaskInitialEstimateModel,

        updateSubtask: updateSubtaskOptimistically,

        refresh: updateSubtaskInitialEstimateModel.taskInitialEstimateUpdateFinished,
        abortRefresh: updateSubtaskInitialEstimateModel.taskInitialEstimateUpdateStarted,

        $isUpdating: updateSubtaskInitialEstimateModel.$isUpdating,
    };
};
