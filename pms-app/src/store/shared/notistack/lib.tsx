import type { SnackbarKey } from 'notistack';

import { CloseSnackbarAction } from '~/components/shared/CloseSnackbarAction';

export const closeSnackbarAction = (key: SnackbarKey) => <CloseSnackbarAction snackbarKey={key} />;
