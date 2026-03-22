import { createEffect, sample } from 'effector';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';
import { enqueueSnackbarFx } from '~/store/shared/notistack';

export const copyToClipboardFx = createEffect(async (text: string) => {
    await navigator.clipboard.writeText(text);
});

sample({
    clock: copyToClipboardFx.done,
    fn: (): EnqueueSnackbarFxParams => ({
        message: 'Скопировано в буфер обмена',
        variant: 'success',
        autoHideDuration: 2000,
    }),
    target: enqueueSnackbarFx,
});
