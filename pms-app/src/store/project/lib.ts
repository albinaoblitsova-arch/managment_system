import { constant } from 'fp-ts/function';

import type { EnqueueSnackbarFxParams } from '../shared/notistack';

export const initialProjectLoadFailedSnackbarParams = constant<EnqueueSnackbarFxParams>({
    message: 'Ошибка при загрузке данных проекта',
    variant: 'error',
});
