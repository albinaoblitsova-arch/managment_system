import { constant } from 'fp-ts/function';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';

export const datesUpdateSucceedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Даты отпуска успешно обновлены',
    variant: 'success',
});

export const datesUpdateFailedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Не удалось обновить даты отпуска',
    variant: 'error',
});
