import { sample } from 'effector';

import type { UpdateTaskCustomFieldParams } from '~/store/project/tasks/kv/custom-fields';
import type { TaskInitialEstimateUpdateModel } from '~/store/task-actions/task-initial-estimate-update';
import { createTaskInitialEstimateUpdateModel } from '~/store/task-actions/task-initial-estimate-update';

import type { CustomField } from '~/types/task/CustomField';
import { CustomFieldType } from '~/types/task/CustomField';

import { ISONumericString } from '~/utils/stringUtils';
import { INITIAL_ESTIMATE_FIELD_NAME } from '~/utils/taskUtils';

import type { ProjectTasksActionFactory } from './shared';

type ProjectTaskInitialEstimateUpdateModel = TaskInitialEstimateUpdateModel;

export const createSetProjectTaskInitialEstimateModel: ProjectTasksActionFactory<
    ProjectTaskInitialEstimateUpdateModel
> = ({ kv }) => {
    const taskInitialEstimateUpdateModel = createTaskInitialEstimateUpdateModel();

    sample({
        clock: taskInitialEstimateUpdateModel.taskInitialEstimateUpdateInitiated,
        fn: ({ taskId, value }): UpdateTaskCustomFieldParams => {
            const cfValue = ISONumericString.to(value);
            return {
                id: taskId,
                name: INITIAL_ESTIMATE_FIELD_NAME,
                value: cfValue,
                onEmpty: (): CustomField => ({
                    type: CustomFieldType.Number,
                    name: INITIAL_ESTIMATE_FIELD_NAME,
                    value: cfValue,
                    options: [],
                }),
            };
        },
        target: kv.updateCustomField,
    });

    return {
        updateInitiated: taskInitialEstimateUpdateModel.taskInitialEstimateUpdateInitiated,
        refresh: taskInitialEstimateUpdateModel.taskInitialEstimateUpdateFinished,
        abortRefresh: taskInitialEstimateUpdateModel.taskInitialEstimateUpdateStarted,
        ...taskInitialEstimateUpdateModel,
    };
};
