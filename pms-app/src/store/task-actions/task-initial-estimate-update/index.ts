import { createEvent, merge, sample } from 'effector';

import { debounce } from 'patronum';

import type { SetTaskInitialEstimateMutationParams } from '~/api/tasks/initial-estimate';
import { createSetTaskInitialEstimateMutation } from '~/api/tasks/initial-estimate';

import { ISONumericNullableString } from '~/utils/stringUtils';

type TaskInitialEstimateUpdateParams = {
    taskId: string;
    value: number | null;
};

export const createTaskInitialEstimateUpdateModel = () => {
    const updateTaskInitialEstimateMutation = createSetTaskInitialEstimateMutation();

    const taskInitialEstimateUpdateInitiated = createEvent<TaskInitialEstimateUpdateParams>();

    const taskInitialEstimateUpdateStarted = debounce({
        source: taskInitialEstimateUpdateInitiated,
        timeout: 500,
    });

    sample({
        clock: taskInitialEstimateUpdateInitiated,
        fn: ({ taskId, value }): SetTaskInitialEstimateMutationParams => ({
            id: taskId,
            input: { cf_number_initial_estimate: ISONumericNullableString.to(value) },
        }),
        target: updateTaskInitialEstimateMutation.start,
    });

    const taskInitialEstimateUpdated = sample({
        clock: updateTaskInitialEstimateMutation.finished.success,
        fn: ({ result }) => result,
    });

    const taskInitialEstimateUpdateFailed = updateTaskInitialEstimateMutation.finished.failure;

    const taskInitialEstimateUpdateFinished = merge([
        taskInitialEstimateUpdateFailed,
        taskInitialEstimateUpdated,
    ]);

    return {
        updateTaskInitialEstimateMutation,
        taskInitialEstimateUpdateInitiated,
        taskInitialEstimateUpdated,
        taskInitialEstimateUpdateFailed,
        taskInitialEstimateUpdateStarted,
        taskInitialEstimateUpdateFinished,
        $isUpdating: updateTaskInitialEstimateMutation.$pending,
    };
};

export type TaskInitialEstimateUpdateModel = ReturnType<
    typeof createTaskInitialEstimateUpdateModel
>;
