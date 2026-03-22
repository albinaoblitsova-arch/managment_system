import { createEvent, sample } from 'effector';

import { careTaskMutation } from '~/api/care-task';
import type { CareTaskInput } from '~/api/care-task/lib';
import {
    showCareTaskSubmitErrorSnackbarFx,
    showCareTaskSubmitSuccessSnackbarFx,
} from '~/api/care-task/lib';

export const careTaskSubmit = createEvent<CareTaskInput>();

export const $careTaskSubmitPending = careTaskMutation.$pending;

sample({ clock: careTaskSubmit, target: careTaskMutation.start });

sample({ clock: careTaskMutation.finished.success, target: showCareTaskSubmitSuccessSnackbarFx });
sample({ clock: careTaskMutation.finished.failure, target: showCareTaskSubmitErrorSnackbarFx });
