import { createEvent, createStore, sample } from 'effector';

import { enqueueSnackbarFx } from '~/store/shared/notistack';

import type { UpdateCommentMutationParams } from '~/api/comments';
import { createUpdateCommentMutation } from '~/api/comments';

import { updateCommentFailedSnackbarParams } from '~/utils/notifications/task/comments';

export const createTaskDetailsUpdateCommentModel = () => {
    const updateCommentMutation = createUpdateCommentMutation();
    const updateCommentInitiated = createEvent();

    const editCanceled = createEvent();
    const editStarted = createEvent<UpdateCommentMutationParams>();
    const $editingDraft = createStore<UpdateCommentMutationParams | null>(null);
    const currentDraftChanged = createEvent<string>();

    sample({
        clock: editStarted,
        target: $editingDraft,
    });

    sample({
        clock: editCanceled,
        target: $editingDraft.reinit,
    });

    sample({
        clock: currentDraftChanged,
        source: $editingDraft,
        filter: Boolean,
        fn: ({ id }, text) => ({ id, text }),
        target: $editingDraft,
    });

    sample({
        clock: updateCommentInitiated,
        source: $editingDraft,
        filter: Boolean,
        target: updateCommentMutation.start,
    });

    sample({
        clock: updateCommentMutation.finished.failure,
        fn: updateCommentFailedSnackbarParams,
        target: enqueueSnackbarFx,
    });

    sample({
        clock: updateCommentMutation.finished.success,
        target: $editingDraft.reinit,
    });

    return {
        updateCommentInitiated,
        editCanceled,
        editStarted,
        $editingDraft,
        $isCommentUpdating: updateCommentMutation.$pending,
        currentDraftChanged,

        updateCommentMutation,
        reinit: $editingDraft.reinit,
    };
};

export type TaskDetailsUpdateCommentModel = ReturnType<typeof createTaskDetailsUpdateCommentModel>;
