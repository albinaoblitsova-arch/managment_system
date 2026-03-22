import { constant } from 'fp-ts/function';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';

export const successTaskCopySnackbarPayload = constant<EnqueueSnackbarFxParams>({
    message: 'Задача успешно скопирована',
    variant: 'success',
});

export const errorTaskCopySnackbarPayload = constant<EnqueueSnackbarFxParams>({
    message: 'Не удалось скопировать задачу',
    variant: 'error',
});
