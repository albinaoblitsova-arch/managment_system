import { sample } from 'effector';

import { createTaskHideNearlyExceededWarningModel } from '~/store/task-details/hide-nearly-exceeded-warnings';

import { createCopyTaskActionModel } from './actions/copy-task';
import { createTaskDetailsCreateSubtaskModel } from './actions/create-subtask';
import { createTaskDetailsCustomFieldsModel } from './actions/custom-fields';
import { createTaskDetailsDeleteSubtaskModel } from './actions/delete-subtask';
import { createTaskDetailsManageCommentsModel } from './actions/manage-comments';
import { createTaskDetailsMoveToOtherListModel } from './actions/move-to-other-list';
import { createTaskDetailsTimeTrackingModel } from './actions/time-tracking';
import { createTaskDetailsUpdateAssigneesModel } from './actions/update-assignees';
import { createTaskBugOnProductionModel } from './actions/update-bug-on-production';
import { createTaskDetailsUpdateDescriptionModel } from './actions/update-description';
import { createTaskDetailsUpdateEstimateModel } from './actions/update-estimate';
import { createTaskDetailsUpdateInitialEstimateModel } from './actions/update-initial-estimate';
import { createTaskDetailsUpdateNameModel } from './actions/update-name';
import { createTaskDetailsUpdateRangeModel } from './actions/update-range';
import { createTaskDetailsUpdateStatusModel } from './actions/update-status';
import { createTaskDetailsModel } from './shared';

import { taskOpened, TaskPageGate } from '../view-specific/task';

export const taskDetailsModel = createTaskDetailsModel({
    init: taskOpened,
    factories: {
        updateStatus: createTaskDetailsUpdateStatusModel,
        updateAssignees: createTaskDetailsUpdateAssigneesModel,
        updateName: createTaskDetailsUpdateNameModel,
        updateRange: createTaskDetailsUpdateRangeModel,
        updateDescription: createTaskDetailsUpdateDescriptionModel,
        updateEstimate: createTaskDetailsUpdateEstimateModel,
        createSubtask: createTaskDetailsCreateSubtaskModel,
        deleteSubtask: createTaskDetailsDeleteSubtaskModel,
        timeTracking: createTaskDetailsTimeTrackingModel,
        manageComments: createTaskDetailsManageCommentsModel,
        customFields: createTaskDetailsCustomFieldsModel,
        moveToOtherList: createTaskDetailsMoveToOtherListModel,
        bugOnProduction: createTaskBugOnProductionModel,
        copyTask: createCopyTaskActionModel,
        updateInitialEstimate: createTaskDetailsUpdateInitialEstimateModel,
    },
});

export const hideNearlyExceededWarningModel = createTaskHideNearlyExceededWarningModel({
    currentTaskId: taskOpened,
});

sample({
    clock: TaskPageGate.close,
    target: taskDetailsModel.reinit,
});
