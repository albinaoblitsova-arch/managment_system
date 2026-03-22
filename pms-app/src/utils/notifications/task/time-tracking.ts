import { constant } from 'fp-ts/function';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';

export const timeTrackingCreationFailedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Не удалось добавить время',
    variant: 'error',
});

export const timeTrackingUpdateFailedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Не удалось обновить время',
    variant: 'error',
});

export const timeTrackingDeletionFailedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Не удалось удалить время',
    variant: 'error',
});
