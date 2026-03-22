import { declareParams } from '@farfetched/core';

import { CREATE_PROJECT } from '~/graphql/projects';

import { CreateProjectResponseContract } from './contracts';

import { createGraphqlMutation } from '../../base';

type CreateProjectInFolder = {
    name: string;
    folder_id: string;
};

type CreateProjectInSpace = {
    name: string;
    space_id: string;
};
export type CreateProjectMutationParams = CreateProjectInFolder | CreateProjectInSpace;

const transformCreateProjectParams = (params: CreateProjectMutationParams) => ({
    input: { ...params, is_private: false, is_archived: false },
});

export const createCreateProjectMutation = () =>
    createGraphqlMutation({
        params: declareParams<CreateProjectMutationParams>(),
        request: {
            query: CREATE_PROJECT,
            variables: transformCreateProjectParams,
        },
        response: {
            contract: CreateProjectResponseContract,
            mapData: ({ result }) => result.createProject,
        },
    });
