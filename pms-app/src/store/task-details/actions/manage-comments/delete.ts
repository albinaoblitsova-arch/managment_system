import { createApi, createStore, sample } from 'effector';

import { createDeleteCommentMutation } from '~/api/comments';

export const createTaskDetailsDeleteCommentModel = () => {
    const deleteCommentMutation = createDeleteCommentMutation();

    const $deleteCommentModalId = createStore<string | null>(null);

    const deleteCommentModalApi = createApi($deleteCommentModalId, {
        deleteCommentModalOpened: (_, id: string) => id,
        deleteCommentModalClosed: () => null,
    });

    sample({
        clock: deleteCommentMutation.finished.success,
        target: deleteCommentModalApi.deleteCommentModalClosed,
    });

    return {
        deleteCommentMutation,

        deleteCommentInitiated: deleteCommentMutation.start,
        $isDeleting: deleteCommentMutation.$pending,

        $deleteCommentModalId,
        ...deleteCommentModalApi,
    };
};

export type TaskDetailsDeleteCommentModel = ReturnType<typeof createTaskDetailsDeleteCommentModel>;
