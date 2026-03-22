import { sample } from 'effector';

import { or } from 'patronum';

import { enqueueSnackbarFx } from '~/store/shared/notistack';
import { navigateToHomeFx } from '~/store/shared/routing/home';
import { $isProjectPage } from '~/store/shared/routing/model';
import { ProjectPageSafeGate } from '~/store/view-specific/project';
import { $isTaskOpened } from '~/store/view-specific/task';

import { createUpdateProjectDescriptionMutation } from '~/api/projects/update';
import { getUsersQuery } from '~/api/user';

import { projectDescriptionFactory } from './description';
import { currentProjectParamsChanged } from './filters';
import {
    $projectInfo,
    getProjectInfoQuery,
    getProjectMembersQuery,
    projectInfoDescriptionUpdated,
} from './info';
import { initialProjectLoadFailedSnackbarParams } from './lib';
import { getInitialProjectTasksQuery } from './tasks';

export const $isProjectLoading = or(
    getProjectInfoQuery.$pending,
    getInitialProjectTasksQuery.$pending,
    getUsersQuery.$pending,
);

export const projectDescription = projectDescriptionFactory({
    $project: $projectInfo.map(({ id, description, name }) => ({ id, description, name })),
    updateDescriptionMutation: createUpdateProjectDescriptionMutation(),
    descriptionUpdated: projectInfoDescriptionUpdated,
});

const projectOpenedAfterTaskClosed = sample({
    clock: $isTaskOpened,
    source: $isProjectPage,
    filter: (isProject, isTaskOpened) => isProject && !isTaskOpened,
});

sample({
    clock: ProjectPageSafeGate.validated,
    fn: ({ projectId }) => ({ id: projectId }),
    target: [getProjectInfoQuery.start, getProjectMembersQuery.start],
});

sample({
    clock: [currentProjectParamsChanged, projectOpenedAfterTaskClosed],
    source: currentProjectParamsChanged,
    target: getInitialProjectTasksQuery.start,
});

sample({
    clock: [getProjectInfoQuery.finished.failure, getInitialProjectTasksQuery.finished.failure],
    fn: initialProjectLoadFailedSnackbarParams,
    target: [enqueueSnackbarFx, navigateToHomeFx],
});
