import { constant } from 'fp-ts/function';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';

export const successTaskStatusUpdateSnackbarPayload = constant<EnqueueSnackbarFxParams>({
    message: 'Статус задачи изменен',
    variant: 'success',
});

export const errorTaskStatusUpdateSnackbarPayload = constant<EnqueueSnackbarFxParams>({
    message: 'Не удалось изменить статус задачи',
    variant: 'error',
});
