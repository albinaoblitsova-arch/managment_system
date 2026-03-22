import { attach } from 'effector';

import { constant } from 'fp-ts/function';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';
import { enqueueSnackbarFx } from '~/store/shared/notistack';
import type { UseNavigateFunctionFxParams } from '~/store/shared/routing/model';

export const navigateToLogin = constant<UseNavigateFunctionFxParams>({
    to: '/login',
});

const googleSSOAuthErrorSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Ошибка при SSO авторизации.',
    variant: 'error',
});

const logoutSuccessSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Вы успешно вышли из системы.',
    variant: 'success',
});

const logoutByUnauthorizedErrorSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Сессия истекла. Пожалуйста, войдите в систему заново.',
    variant: 'warning',
});

export const showGoogleSSOAuthErrorFx = attach({
    effect: enqueueSnackbarFx,
    mapParams: googleSSOAuthErrorSnackbarParams,
});

export const showLogoutSuccessSnackbarFx = attach({
    effect: enqueueSnackbarFx,
    mapParams: logoutSuccessSnackbarParams,
});

export const showLogoutByUnauthorizedErrorFx = attach({
    effect: enqueueSnackbarFx,
    mapParams: logoutByUnauthorizedErrorSnackbarParams,
});

export class NoCodeInUrlError extends Error {}
