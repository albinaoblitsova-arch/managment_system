import { createProjectTaskCopyModel } from '~/store/project/tasks/copy-task';
import { createSetProjectTaskInitialEstimateModel } from '~/store/project/tasks/update-initial-estimate';

import { createGetProjectTasksQuery } from '~/api/projects';

import { createProjectTaskDeleteModel } from './delete';
import { createGlobalTaskCreationModel } from './global-creation-sync';
import { createProjectTaskInlineCreationModel } from './inline-task-creation';
import { createProjectTaskMoveToOtherListModel } from './move-to-other-list';
import { createProjectTasksModel } from './shared';
import { createProjectTaskAssigneesUpdateModel } from './update-assignees';
import { createProjectTaskNameUpdateModel } from './update-name';
import { createProjectTaskRangeUpdateModel } from './update-range';
import { createUpdateProjectTaskStatusModel } from './update-status';

export const getInitialProjectTasksQuery = createGetProjectTasksQuery();

// NOTE: to implement new action, create new factory which implements type ProjectTasksActionFactory and put it into factories record
const projectTasksModel = createProjectTasksModel({
    getInitialTasksQuery: getInitialProjectTasksQuery,
    factories: {
        updateRange: createProjectTaskRangeUpdateModel,
        updateAssignees: createProjectTaskAssigneesUpdateModel,
        updateStatus: createUpdateProjectTaskStatusModel,
        delete: createProjectTaskDeleteModel,
        inlineCreation: createProjectTaskInlineCreationModel,
        updateName: createProjectTaskNameUpdateModel,
        moveToOtherList: createProjectTaskMoveToOtherListModel,
        copy: createProjectTaskCopyModel,
        globalCreationSync: createGlobalTaskCreationModel,
        updateInitialEstimate: createSetProjectTaskInitialEstimateModel,
    },
});

export const {
    projectTasksKV,
    $projectTasksRefreshing,
    projectTaskGroupsCollapsedKV,
    projectTaskGroupInputVisibleKV,
    projectTaskGroupCollapseToggled,
    projectTaskGroupInputVisibleChanged,
} = projectTasksModel;

export const {
    updateRange: updateRangeModel,
    updateAssignees: updateAssigneesModel,
    updateStatus: updateStatusModel,
    delete: deletionModel,
    inlineCreation: inlineCreationModel,
    updateName: nameUpdateModel,
    moveToOtherList: moveToOtherListModel,
    copy: copyModel,
    updateInitialEstimate: updateInitialEstimateModel,
} = projectTasksModel.actions;

export const { $creatingTaskIds } = inlineCreationModel;
