import { constant } from 'fp-ts/function';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';

export const addCommentFailedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Ошибка при добавлении комментария',
    variant: 'error',
});

export const updateCommentFailedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Ошибка при обновлении комментария',
    variant: 'error',
});

export const deleteCommentFailedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Ошибка при удалении комментария',
    variant: 'error',
});
