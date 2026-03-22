import { declareParams, type Json } from '@farfetched/core';

import { createGraphqlMutation, createGraphqlQuery } from '~/api/base';
import { taskDetailsDTOToTaskFull } from '~/api/tasks/lib';
import type {
    CreateVacationTaskInputDTO,
    GetVacationConstraintsPayloadDTO,
} from '~/api/vacations/contracts';
import {
    CreateVacationTaskMutationContract,
    GetVacationTaskConstraintsContract,
    GetVacationTaskConstraintsWithPermissionsContract,
    UpdateVacationTaskMutationContract,
} from '~/api/vacations/contracts';

import type { ISODate } from '~/utils/opaque/iso-date';

import {
    CREATE_VACATION_TASK_MUTATION,
    GET_VACATION_TASK_CONSTRAINTS,
    GET_VACATION_TASK_CONSTRAINTS_WITH_PERMISSIONS,
    UPDATE_VACATION,
} from '~/graphql/vacation';

export const createGetVacationTaskConstraintsWithPermissionsQuery = () =>
    createGraphqlQuery({
        params: declareParams<GetVacationConstraintsPayloadDTO>(),
        request: {
            query: GET_VACATION_TASK_CONSTRAINTS_WITH_PERMISSIONS,
        },
        response: {
            contract: GetVacationTaskConstraintsWithPermissionsContract,
            mapData: ({ result: { vacationTaskConstraints } }) => vacationTaskConstraints,
        },
    });

export const createGetVacationTaskConstraintsQuery = () =>
    createGraphqlQuery({
        params: declareParams<GetVacationConstraintsPayloadDTO>(),
        request: {
            query: GET_VACATION_TASK_CONSTRAINTS,
        },
        response: {
            contract: GetVacationTaskConstraintsContract,
            mapData: ({ result: { vacationTaskConstraints } }) => vacationTaskConstraints,
        },
    });

export const createCreateVacationTaskMutation = () =>
    createGraphqlMutation({
        params: declareParams<CreateVacationTaskInputDTO>(),
        request: {
            query: CREATE_VACATION_TASK_MUTATION,
            variables: (data: CreateVacationTaskInputDTO) => ({ input: data }),
        },
        response: {
            contract: CreateVacationTaskMutationContract,
            mapData: ({ result }) => taskDetailsDTOToTaskFull(result.createVacationTaskMutation),
        },
    });

type UpdateVacationInput = {
    description?: string;
    due_date?: ISODate;
    start_date?: ISODate;
    status?: string;
};

const createVacationUpdateMutation = <Params extends { id: string } & Partial<UpdateVacationInput>>(
    variables?: (params: Params) => Json,
) =>
    createGraphqlMutation({
        params: declareParams<Params>(),
        request: {
            query: UPDATE_VACATION,
            variables: variables ?? (({ id, ...task }) => ({ input: { id, ...task } })),
        },
        response: {
            contract: UpdateVacationTaskMutationContract,
            mapData: ({ result }) => taskDetailsDTOToTaskFull(result.updateVacationTaskMutation),
        },
    });

export type UpdateVacationDescriptionMutationParams = {
    id: string;
    description: string;
};
export const createUpdateVacationDescriptionMutation = () =>
    createVacationUpdateMutation<UpdateVacationDescriptionMutationParams>();

type UpdateVacationStatusMutationParams = {
    id: string;
    status: string;
};
export const createUpdateVacationStatusMutation = () =>
    createVacationUpdateMutation<UpdateVacationStatusMutationParams>();

type UpdateVacationStartDateMutationParams = {
    id: string;
    start_date: ISODate;
    due_date: ISODate;
};
export const createUpdateVacationDatesMutation = () =>
    createVacationUpdateMutation<UpdateVacationStartDateMutationParams>();
