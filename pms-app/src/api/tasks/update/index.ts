import { sample } from 'effector';

import { enqueueSnackbarFx } from '~/store/shared/notistack';

import type { ISODate } from '~/utils/opaque/iso-date';

import { createTaskUpdateMutation } from './base';
import {
    errorTaskStatusUpdateSnackbarPayload,
    successTaskStatusUpdateSnackbarPayload,
} from './lib';

type UpdateTaskGroupMutationParams = {
    id: string;
    due_date: ISODate | null;
};
export const createUpdateTaskGroupMutation = () =>
    createTaskUpdateMutation<UpdateTaskGroupMutationParams>();

type UpdateTaskStatusMutationParams = {
    id: string;
    status: string;
    update_children_status?: boolean;
};

type CreateUpdateTaskStatusMutationParams = {
    withDefaultNotifications?: boolean;
};
export const createUpdateTaskStatusMutation = (
    params: CreateUpdateTaskStatusMutationParams = {},
) => {
    const { withDefaultNotifications = true } = params;

    const mutation = createTaskUpdateMutation<UpdateTaskStatusMutationParams>(
        ({ id, status, update_children_status = false }) => ({
            id,
            task: { status, update_children_status },
        }),
    );

    if (withDefaultNotifications) {
        sample({
            clock: mutation.finished.success,
            fn: successTaskStatusUpdateSnackbarPayload,
            target: enqueueSnackbarFx,
        });

        sample({
            clock: mutation.finished.failure,
            fn: errorTaskStatusUpdateSnackbarPayload,
            target: enqueueSnackbarFx,
        });
    }

    return mutation;
};
export type UpdateTaskStatusMutation = ReturnType<typeof createUpdateTaskStatusMutation>;

type UpdateTaskRangeMutationParams = {
    id: string;
    due_date: ISODate | null;
    start_date: ISODate | null;
};
export const createUpdateTaskRangeMutation = () =>
    createTaskUpdateMutation<UpdateTaskRangeMutationParams>();

type MoveTaskToOtherProjectMutationParams = {
    id: string;
    project_id: string;
};
export const createMoveTaskToOtherProjectMutation = () =>
    createTaskUpdateMutation<MoveTaskToOtherProjectMutationParams>();

export type UpdateTaskNameMutationParams = {
    id: string;
    name: string;
};
export const createUpdateTaskNameMutation = () =>
    createTaskUpdateMutation<UpdateTaskNameMutationParams>();

type UpdateTaskDescriptionMutationParams = {
    id: string;
    description: string;
};
export const createUpdateTaskDescriptionMutation = () =>
    createTaskUpdateMutation<UpdateTaskDescriptionMutationParams>();

export type UpdateTaskEstimateMutationParams = {
    id: string;
    estimate: number | null;
};
export const createUpdateTaskEstimateMutation = () =>
    createTaskUpdateMutation<UpdateTaskEstimateMutationParams>();

type UpdateTaskCustomFieldMutationParams = {
    id: string;
} & Record<string, string>;
export const createUpdateTaskCustomFieldsMutation = () =>
    createTaskUpdateMutation<UpdateTaskCustomFieldMutationParams>();

type UpdateTaskBugOnProductionMutationParams = { id: string; flag: boolean };
export const createUpdateTaskBugOnProductionMutation = () =>
    createTaskUpdateMutation<UpdateTaskBugOnProductionMutationParams>(({ id, flag }) => ({
        id,
        task: { is_bug_on_prod: flag },
    }));
