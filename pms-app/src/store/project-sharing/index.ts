import { combine, createEvent, createStore, sample } from 'effector';

import * as A from 'fp-ts/Array';
import { flow, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import { concurrency } from '@farfetched/core';

import type {
    AddUserToProjectMutationParams,
    UpdateProjectPrivacyMutationParams,
} from '~/api/projects/update';
import {
    createAddUserToProjectMutation,
    createGetProjectSharingQuery,
    createUpdateProjectPrivacyMutation,
} from '~/api/projects/update';
import type { ShortUserInfo } from '~/api/user/contracts';

import { getJsonApiErrorText } from '~/utils/ErrorHandler';

import {
    addUserToProjectFailedSnackbarParams,
    addUserToProjectSucceedSnackbarParams,
    updateProjectPrivacyFailedSnackbarParams,
    updateProjectPrivacySucceedSnackbarParams,
} from './lib';

import { createModal } from '../shared/modal';
import { extractMutationError } from '../shared/mutation';
import { enqueueSnackbarFx } from '../shared/notistack';
import { createRefreshModel } from '../shared/refresh-model';

const getProjectSharingInfoQuery = createGetProjectSharingQuery();
const addUserToProjectMutation = createAddUserToProjectMutation();
const updateProjectPrivacyMutation = createUpdateProjectPrivacyMutation();

const modal = createModal<string>();

const $projectInfo = getProjectSharingInfoQuery.$data;
const $userToShare = createStore<ShortUserInfo | null>(null);

const userToShareChanged = createEvent<ShortUserInfo>();

const addUserToProjectInitiated = createEvent();
const updateProjectPrivacyInitiated = createEvent<boolean>();

sample({
    clock: modal.opened,
    filter: Boolean,
    fn: id => ({ id }),
    target: getProjectSharingInfoQuery.start,
});

sample({
    clock: userToShareChanged,
    target: $userToShare,
});

sample({
    clock: addUserToProjectInitiated,
    source: combine(
        $projectInfo,
        $userToShare,
        (projectInfo, userToShare): AddUserToProjectMutationParams | null =>
            pipe(
                O.Do,
                O.bind('projectInfo', () => O.fromNullable(projectInfo)),
                O.bind('userToShare', () => O.fromNullable(userToShare)),
                O.map(({ projectInfo: { id: projectId }, userToShare: { id: userId } }) => ({
                    project_id: projectId,
                    user_id: userId,
                })),
                O.toNullable,
            ),
    ),
    filter: Boolean,
    target: addUserToProjectMutation.start,
});

sample({
    clock: updateProjectPrivacyInitiated,
    source: $projectInfo.map(
        flow(
            O.fromNullable,
            O.map(projectInfo => projectInfo.id),
            O.toNullable,
        ),
    ),
    filter: Boolean,
    fn: (id, is_private): UpdateProjectPrivacyMutationParams => ({ id, is_private }),
    target: updateProjectPrivacyMutation.start,
});

sample({
    clock: [
        addUserToProjectMutation.finished.success.map(addUserToProjectSucceedSnackbarParams),
        addUserToProjectMutation.finished.failure.map(addUserToProjectFailedSnackbarParams),
        updateProjectPrivacyMutation.finished.success.map(({ params }) =>
            updateProjectPrivacySucceedSnackbarParams(params.is_private),
        ),
        updateProjectPrivacyMutation.finished.failure.map(updateProjectPrivacyFailedSnackbarParams),
    ],
    target: enqueueSnackbarFx,
});

sample({
    clock: addUserToProjectMutation.finished.finally,
    target: $userToShare.reinit,
});

const { refresh, abortRefresh } = createRefreshModel({
    actions: {
        share: {
            refresh: addUserToProjectMutation.finished.finally,
            abortRefresh: addUserToProjectMutation.started,
        },
        updatePrivacy: {
            refresh: updateProjectPrivacyMutation.finished.finally,
            abortRefresh: updateProjectPrivacyMutation.started,
        },
    },
});

sample({
    clock: refresh,
    source: $projectInfo,
    filter: Boolean,
    fn: ({ id }) => ({ id }),
    target: getProjectSharingInfoQuery.start,
});

concurrency(getProjectSharingInfoQuery, { strategy: 'TAKE_LATEST', abortAll: abortRefresh });

export const sharingModel = {
    modal,
    $projectInfo,
    $isLoading: getProjectSharingInfoQuery.$pending,
    $error: combine(
        getProjectSharingInfoQuery.$error,
        extractMutationError(addUserToProjectMutation),
        extractMutationError(updateProjectPrivacyMutation),
        (...errors) =>
            pipe(
                errors,
                A.findFirst(error => error !== null),
                O.map(getJsonApiErrorText),
                O.toNullable,
            ),
    ),

    share: {
        $userToShare,
        userToShareChanged,

        updateInitiated: addUserToProjectInitiated,
        $isLoading: addUserToProjectMutation.$pending,
    },

    updatePrivacy: {
        updateInitiated: updateProjectPrivacyInitiated,
        $isLoading: updateProjectPrivacyMutation.$pending,
    },
};
