import { attach } from 'effector';

import { constant } from 'fp-ts/function';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';
import { enqueueSnackbarFx } from '~/store/shared/notistack';

export type CareTaskInput = Readonly<{
    title: string;
    description?: string;
    isAnonymous: boolean;
}>;

const careTaskSubmitSuccessSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Запрос успешно отправлен!',
    variant: 'success',
});

const careTaskSubmitErrorSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Ошибка обработки запроса!',
    variant: 'error',
});

export const showCareTaskSubmitSuccessSnackbarFx = attach({
    effect: enqueueSnackbarFx,
    mapParams: careTaskSubmitSuccessSnackbarParams,
});

export const showCareTaskSubmitErrorSnackbarFx = attach({
    effect: enqueueSnackbarFx,
    mapParams: careTaskSubmitErrorSnackbarParams,
});
