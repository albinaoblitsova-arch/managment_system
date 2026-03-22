import { declareParams } from '@farfetched/core';
import { z } from 'zod';

import {
    CREATE_SPACE,
    DELETE_SPACE,
    GET_PROJECTS_WITH_FOLDERS,
    UPDATE_SPACE,
} from '~/graphql/spaces';

import {
    CreateSpaceMutationResponseContract,
    GetSpacesQueryResponseContract,
    UpdateSpaceMutationResponseContract,
} from './contracts';

import { createGraphqlMutation, createGraphqlQuery } from '../base';

export const createGetSpacesQuery = () =>
    createGraphqlQuery({
        request: {
            query: GET_PROJECTS_WITH_FOLDERS,
        },
        response: {
            contract: GetSpacesQueryResponseContract,
            mapData: ({ result }) => result.spaces.data,
        },
    });

export type CreateSpaceMutationParams = {
    name: string;
};

export const createCreateSpaceMutation = () =>
    createGraphqlMutation({
        params: declareParams<CreateSpaceMutationParams>(),
        request: {
            query: CREATE_SPACE,
            variables: ({ name }) => ({ input: { name, is_private: false, is_archived: false } }),
        },
        response: {
            contract: CreateSpaceMutationResponseContract,
            mapData: ({ result }) => result.createSpace,
        },
    });

type RenameSpaceMutationParams = {
    id: string;
    name: string;
};

export const createRenameSpaceMutation = () =>
    createGraphqlMutation({
        params: declareParams<RenameSpaceMutationParams>(),
        request: {
            query: UPDATE_SPACE,
            variables: ({ id, name }) => ({ id, input: { name } }),
        },
        response: {
            contract: UpdateSpaceMutationResponseContract,
        },
    });

type DeleteSpaceMutationParams = {
    id: string;
};

export const createDeleteSpaceMutation = () =>
    createGraphqlMutation({
        params: declareParams<DeleteSpaceMutationParams>(),
        request: {
            query: DELETE_SPACE,
        },
        response: {
            contract: z.unknown(),
        },
    });
