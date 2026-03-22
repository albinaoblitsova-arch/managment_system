import type { JsonApiRequestError, Mutation } from '@farfetched/core';
import { declareParams } from '@farfetched/core';

import { ADD_USER_TO_PROJECT, UPDATE_PROJECT } from '~/graphql/mutations';
import { GET_PROJECT_SHARING } from '~/graphql/projects';

import type { ProjectSharingInfo } from './contracts';
import {
    AddUserToProjectResponseContract,
    GetProjectSharingQueryResponseContract,
    UpdateProjectMutationContract,
} from './contracts';
import { projectSharingInfoDTOToProjectSharingInfo } from './lib';

import { createGraphqlMutation, createGraphqlQuery } from '../../base';

type GetProjectSharingQueryParams = {
    id: string;
};

export const createGetProjectSharingQuery = () =>
    createGraphqlQuery({
        params: declareParams<GetProjectSharingQueryParams>(),
        request: {
            query: GET_PROJECT_SHARING,
        },
        response: {
            contract: GetProjectSharingQueryResponseContract,
            mapData: ({ result }) =>
                projectSharingInfoDTOToProjectSharingInfo(result.projects.data[0]),
        },
    });

export type AddUserToProjectMutationParams = {
    project_id: string;
    user_id: string;
};

export const createAddUserToProjectMutation = () =>
    createGraphqlMutation({
        params: declareParams<AddUserToProjectMutationParams>(),
        request: {
            query: ADD_USER_TO_PROJECT,
        },
        response: {
            contract: AddUserToProjectResponseContract,
        },
    });

type RenameProjectMutationParams = {
    id: string;
    name: string;
};

export type UpdateProjectPrivacyMutationParams = {
    id: string;
    is_private: boolean;
};

type UpdateProjectDescriptionMutationParams = {
    id: string;
    description: string | null;
};

const transformUpdateProjectParams = ({
    id,
    ...params
}:
    | RenameProjectMutationParams
    | UpdateProjectPrivacyMutationParams
    | UpdateProjectDescriptionMutationParams) => ({
    id,
    input: { ...params },
});

export const createRenameProjectMutation = () =>
    createGraphqlMutation({
        params: declareParams<RenameProjectMutationParams>(),
        request: {
            query: UPDATE_PROJECT,
            variables: transformUpdateProjectParams,
        },
        response: {
            contract: UpdateProjectMutationContract,
            mapData: ({ result }) =>
                projectSharingInfoDTOToProjectSharingInfo(result.updateProject),
        },
    });

export const createUpdateProjectPrivacyMutation = () =>
    createGraphqlMutation({
        params: declareParams<UpdateProjectPrivacyMutationParams>(),
        request: {
            query: UPDATE_PROJECT,
            variables: transformUpdateProjectParams,
        },
        response: {
            contract: UpdateProjectMutationContract,
            mapData: ({ result }) =>
                projectSharingInfoDTOToProjectSharingInfo(result.updateProject),
        },
    });

export type UpdateProjectDescriptionMutation = Mutation<
    UpdateProjectDescriptionMutationParams,
    ProjectSharingInfo,
    JsonApiRequestError
>;

export const createUpdateProjectDescriptionMutation = (): UpdateProjectDescriptionMutation =>
    createGraphqlMutation({
        params: declareParams<UpdateProjectDescriptionMutationParams>(),
        request: {
            query: UPDATE_PROJECT,
            variables: transformUpdateProjectParams,
        },
        response: {
            contract: UpdateProjectMutationContract,
            mapData: ({ result }) =>
                projectSharingInfoDTOToProjectSharingInfo(result.updateProject),
        },
    });
