import { createApi } from 'effector';

import { createArrayKV } from '~/store/shared/kv/array';

import type { Task } from '~/types/task/Task';

import { updateTaskCustomFieldReducer } from './custom-fields';
import { deepDeleteReducer } from './delete';
import { deepPatchReducer } from './patch';
import { deepReplaceReducer } from './replace';
import { updateTaskStatusReducer } from './update-status';

export const createProjectTasksKV = () => {
    const kv = createArrayKV<Task>({
        initialValue: [],
    });

    return {
        ...kv,
        ...createApi(kv.$kv, {
            deepReplace: deepReplaceReducer,
            deepPatch: deepPatchReducer,
            deepDelete: deepDeleteReducer,
            updateTaskStatus: updateTaskStatusReducer,
            updateCustomField: updateTaskCustomFieldReducer,
        }),
    };
};

export type ProjectTasksKV = ReturnType<typeof createProjectTasksKV>;
