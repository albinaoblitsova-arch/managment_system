import { createEvent, merge, sample } from 'effector';

import * as A from 'fp-ts/Array';
import { pipe } from 'fp-ts/function';
import { omit } from 'fp-ts-std/Struct';

import { enqueueSnackbarFx } from '~/store/shared/notistack';

import { TaskCommentIndex, TaskFullLens } from '~/types/task/TaskFull';

import {
    deleteCommentFailedSnackbarParams,
    updateCommentFailedSnackbarParams,
} from '~/utils/notifications/task/comments';

import type { TaskDetailsAddCommentModel } from './add';
import { createTaskDetailsAddCommentModel } from './add';
import type { TaskDetailsDeleteCommentModel } from './delete';
import { createTaskDetailsDeleteCommentModel } from './delete';
import type { TaskDetailsUpdateCommentModel } from './update';
import { createTaskDetailsUpdateCommentModel } from './update';

import type { TaskDetailsActionFactory } from '../../shared';

/** @public */
export type TaskDetailsManageCommentsModel = {
    addCommentModel: Omit<TaskDetailsAddCommentModel, 'addCommentMutation'>;
    updateCommentModel: Omit<TaskDetailsUpdateCommentModel, 'updateCommentMutation'>;
    deleteCommentModel: Omit<TaskDetailsDeleteCommentModel, 'deleteCommentMutation'>;
};

export const createTaskDetailsManageCommentsModel: TaskDetailsActionFactory<
    TaskDetailsManageCommentsModel
> = ({ currentTaskValidated }) => {
    const addCommentModel = createTaskDetailsAddCommentModel(currentTaskValidated);
    const updateCommentModel = createTaskDetailsUpdateCommentModel();
    const deleteCommentModel = createTaskDetailsDeleteCommentModel();

    const { addCommentMutation } = addCommentModel;
    const { updateCommentMutation } = updateCommentModel;
    const { deleteCommentMutation } = deleteCommentModel;

    const updateTask = merge([
        sample({
            clock: addCommentMutation.finished.success,
            source: currentTaskValidated,
            fn: (task, { result }) => pipe(task, TaskFullLens('comments').modify(A.append(result))),
        }),
        sample({
            clock: updateCommentMutation.finished.success,
            source: currentTaskValidated,
            fn: (task, { result }) =>
                pipe(
                    task,
                    TaskFullLens('comments').modify(TaskCommentIndex.index(result.id).set(result)),
                ),
        }),
        sample({
            clock: deleteCommentMutation.finished.success,
            source: currentTaskValidated,
            fn: (task, { params }) =>
                pipe(
                    task,
                    TaskFullLens('comments').modify(A.filter(comment => comment.id !== params.id)),
                ),
        }),
    ]);

    sample({
        clock: updateCommentMutation.finished.failure,
        fn: updateCommentFailedSnackbarParams,
        target: enqueueSnackbarFx,
    });

    sample({
        clock: deleteCommentMutation.finished.failure,
        fn: deleteCommentFailedSnackbarParams,
        target: enqueueSnackbarFx,
    });

    const reinit = createEvent();

    sample({
        clock: reinit,
        target: [addCommentModel.reinit, updateCommentModel.reinit],
    });

    return {
        reinit,
        refresh: merge([
            addCommentMutation.finished.finally,
            updateCommentMutation.finished.finally,
            deleteCommentMutation.finished.finally,
        ]),
        abortRefresh: merge([
            addCommentMutation.started,
            updateCommentMutation.started,
            deleteCommentMutation.started,
        ]),

        updateTask,

        addCommentModel: omit(['addCommentMutation'])(addCommentModel),
        updateCommentModel: omit(['updateCommentMutation'])(updateCommentModel),
        deleteCommentModel: omit(['deleteCommentMutation'])(deleteCommentModel),
    };
};
