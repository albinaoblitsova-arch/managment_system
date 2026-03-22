import { combine, createEvent, createStore, sample } from 'effector';

import { constant, pipe } from 'fp-ts/function';

import { concurrency } from '@farfetched/core';
import { match } from 'ts-pattern';

import { $filteredBySearchTasks } from '~/store/project/views/shared';

import { createGetProjectInfoQuery, initialProjectInfo } from '~/api/projects';
import { type ProjectInfo, ProjectInfoLens } from '~/api/projects/contracts';
import { createGetProjectMembersQuery } from '~/api/user';

import { getListTypeFromProjectInfo } from '~/utils/projects/list-type';
import { getProjectAvailableUsersType, ProjectUserType } from '~/utils/projectUtils';

import { $users } from '../private/model';

export type ProjectInfoDescriptionUpdatedPayload = Pick<ProjectInfo, 'id' | 'description'>;

export const getProjectInfoQuery = createGetProjectInfoQuery();
export const getProjectMembersQuery = createGetProjectMembersQuery();

export const projectInfoDescriptionUpdated = createEvent<ProjectInfoDescriptionUpdatedPayload>();

export const $projectInfo = createStore<ProjectInfo>(initialProjectInfo);
const $projectMembers = getProjectMembersQuery.$data;

export const $hasLoadedTasks = $filteredBySearchTasks.map(items => items.length > 0);

export const $projectListType = $projectInfo.map(getListTypeFromProjectInfo);

export const $assignableUsers = combine(
    $projectInfo,
    $users,
    $projectMembers,
    (project, allUsers, projectMembers) =>
        match(getProjectAvailableUsersType(project.isPrivate, project.space?.isPrivate ?? false))
            .with(ProjectUserType.ALL, constant(allUsers))
            .with(ProjectUserType.MEMBER, constant(projectMembers))
            .exhaustive(),
);

sample({
    clock: getProjectInfoQuery.finished.success,
    fn: ({ result }) => result,
    target: $projectInfo,
});
sample({
    clock: projectInfoDescriptionUpdated,
    source: $projectInfo,
    filter: (project, projectPatch) => project.id === projectPatch.id,
    fn: (project, projectPatch) =>
        pipe(project, ProjectInfoLens('description').set(projectPatch.description)),
    target: $projectInfo,
});

concurrency(getProjectInfoQuery, { strategy: 'TAKE_LATEST' });
concurrency(getProjectMembersQuery, { strategy: 'TAKE_LATEST' });
