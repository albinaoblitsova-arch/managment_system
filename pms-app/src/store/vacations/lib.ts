import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';

import type {
    VacationTaskConstraints,
    VacationTaskConstraintsWithPermissions,
} from '~/types/vacations/VacationTaskConstraints';

export const initialVacationTaskConstraintsWithPermissions: VacationTaskConstraintsWithPermissions =
    {
        daysLeftThisYear: -1,
        daysLeftNextYear: -1,
        permissions: [],
        ranges: [],
        user: {
            id: '',
        },
        vacationDaysRemainingInMonthsThisYear: null,
        vacationDaysRemainingInMonthsNextYear: null,
    };

export const initialVacationTaskConstraints: VacationTaskConstraints = {
    daysLeftThisYear: -1,
    daysLeftNextYear: -1,
    ranges: [],
    user: {
        id: '',
    },
    vacationDaysRemainingInMonthsThisYear: null,
    vacationDaysRemainingInMonthsNextYear: null,
};

export const vacationTaskCreationFailedSnackbarParams: EnqueueSnackbarFxParams = {
    message: 'Не удалось создать отпуск, попробуйте еще раз',
    variant: 'error',
};

export const vacationTaskCreationSucceedSnackbarParams: EnqueueSnackbarFxParams = {
    message: 'Отпуск успешно создан',
    variant: 'success',
};
