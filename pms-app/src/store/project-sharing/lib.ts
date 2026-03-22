import { constant } from 'fp-ts/function';

import type { EnqueueSnackbarFxParams } from '../shared/notistack';

export const addUserToProjectSucceedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Пользователь добавлен в проект',
    variant: 'success',
});

export const addUserToProjectFailedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Ошибка при добавлении пользователя в проект',
    variant: 'error',
});

export const updateProjectPrivacySucceedSnackbarParams = (
    isPrivate: boolean,
): EnqueueSnackbarFxParams => ({
    message: isPrivate ? 'Проект стал приватным' : 'Проект стал публичным',
    variant: 'success',
});

export const updateProjectPrivacyFailedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Ошибка при обновлении приватности проекта',
    variant: 'error',
});
