import { fold as foldBoolean } from 'fp-ts/boolean';
import { constant } from 'fp-ts/function';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';

/** @public */
export const taskDeletionSucceedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Задача успешно удалена',
    variant: 'success',
});

/** @public */
export const taskDeletionFailedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Ошибка при удалении задачи',
    variant: 'error',
});

/** @public */
export const subtaskDeletionSucceedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Подзадача успешно удалена',
    variant: 'success',
});

/** @public */
export const subtaskDeletionFailedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Ошибка при удалении подзадачи',
    variant: 'error',
});

/**
 * @public
 * onFalse - task, onTrue - subtask
 */
export const foldDeletionSuccessSnackbarParams = foldBoolean(
    taskDeletionSucceedSnackbarParams,
    subtaskDeletionSucceedSnackbarParams,
);

/**
 * @public
 * onFalse - task, onTrue - subtask
 */
export const foldDeletionFailedSnackbarParams = foldBoolean(
    taskDeletionFailedSnackbarParams,
    subtaskDeletionFailedSnackbarParams,
);
