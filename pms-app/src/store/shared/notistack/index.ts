import { createEffect } from 'effector';

import type { BaseVariant, OptionsWithExtraProps, SnackbarMessage } from 'notistack';
import { enqueueSnackbar } from 'notistack';

export type EnqueueSnackbarFxParams = OptionsWithExtraProps<BaseVariant> & {
    message?: SnackbarMessage;
};

export const enqueueSnackbarFx = createEffect((params: EnqueueSnackbarFxParams) => {
    enqueueSnackbar(params);
});
