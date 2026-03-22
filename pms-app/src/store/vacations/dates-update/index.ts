import { createEvent, sample } from 'effector';

import { concurrency } from '@farfetched/core';

import { enqueueSnackbarFx } from '~/store/shared/notistack';
import {
    datesUpdateFailedSnackbarParams,
    datesUpdateSucceedSnackbarParams,
} from '~/store/vacations/dates-update/lib';

import { createUpdateVacationDatesMutation } from '~/api/vacations';

import { ISODateIso } from '~/utils/opaque/iso-date';

type VacationDatesUpdateInitiatedParams = {
    taskId: string;
    startDate: Date | null;
    dueDate: Date | null;
};

type VacationDatesForUpdate = {
    taskId: string;
    startDate: Date;
    dueDate: Date;
};

export const createVacationRangeUpdateModel = () => {
    const vacationDatesUpdateInitiated = createEvent<VacationDatesUpdateInitiatedParams>();
    const updateVacationDatesMutation = createUpdateVacationDatesMutation();
    concurrency(updateVacationDatesMutation, { strategy: 'TAKE_LATEST' });

    sample({
        clock: vacationDatesUpdateInitiated,
        filter: (data): data is VacationDatesForUpdate =>
            data.startDate !== null && data.dueDate !== null,
        fn: (data: VacationDatesForUpdate) => ({
            id: data.taskId,
            start_date: ISODateIso.to(data.startDate),
            due_date: ISODateIso.to(data.dueDate),
        }),
        target: updateVacationDatesMutation.start,
    });

    sample({
        clock: updateVacationDatesMutation.finished.success,
        fn: datesUpdateSucceedSnackbarParams,
        target: enqueueSnackbarFx,
    });

    sample({
        clock: updateVacationDatesMutation.finished.failure,
        fn: datesUpdateFailedSnackbarParams,
        target: enqueueSnackbarFx,
    });

    return {
        $isUpdating: updateVacationDatesMutation.$pending,

        taskRangeUpdateInitiated: vacationDatesUpdateInitiated,
        taskRangeUpdateStarted: updateVacationDatesMutation.started,
        taskRangeUpdateSucceed: updateVacationDatesMutation.finished.success,
        taskRangeUpdateFinishedFinally: updateVacationDatesMutation.finished.finally,
    };
};
