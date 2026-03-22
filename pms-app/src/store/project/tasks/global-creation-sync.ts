import { sample } from 'effector';

import {
    taskCreationFinished,
    taskCreationStarted,
    taskCreationSucceed,
} from '~/store/shared/task-creation-modal';

import type { ProjectTasksActionFactory } from './shared';

export const createGlobalTaskCreationModel: ProjectTasksActionFactory = ({ kv }) => {
    sample({
        clock: taskCreationSucceed,
        target: kv.upsert,
    });

    return {
        refresh: taskCreationFinished,
        abortRefresh: taskCreationStarted,
    };
};
