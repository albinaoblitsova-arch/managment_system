import { constant } from 'fp-ts/function';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';

export const deadlineUpdateSucceedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Дедлайн задачи успешно обновлен',
    variant: 'success',
});

export const deadlineUpdateFailedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Не удалось обновить дедлайн задачи',
    variant: 'error',
});
