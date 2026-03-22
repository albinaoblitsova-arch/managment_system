import { declareParams } from '@farfetched/core';
import { z } from 'zod';

import { CREATE_FOLDER, DELETE_FOLDER, UPDATE_FOLDER } from '~/graphql/folders';

import {
    CreateFolderMutationResponseContract,
    RenameFolderMutationResponseContract,
} from './contracts';

import { createGraphqlMutation } from '../base';

export type CreateFolderMutationParams = {
    space_id: string;
    name: string;
};

export const createCreateFolderMutation = () =>
    createGraphqlMutation({
        params: declareParams<CreateFolderMutationParams>(),
        request: {
            query: CREATE_FOLDER,
            variables: ({ space_id, name }) => ({ input: { space_id, name, is_archived: false } }),
        },
        response: {
            contract: CreateFolderMutationResponseContract,
            mapData: ({ result }) => result.createFolder,
        },
    });

type RenameFolderMutationParams = {
    id: string;
    name: string;
};

export const createRenameFolderMutation = () =>
    createGraphqlMutation({
        params: declareParams<RenameFolderMutationParams>(),
        request: {
            query: UPDATE_FOLDER,
            variables: ({ id, name }) => ({ id, input: { name } }),
        },
        response: {
            contract: RenameFolderMutationResponseContract,
        },
    });

type DeleteFolderMutationParams = {
    id: string;
};

export const createDeleteFolderMutation = () =>
    createGraphqlMutation({
        params: declareParams<DeleteFolderMutationParams>(),
        request: {
            query: DELETE_FOLDER,
        },
        response: {
            contract: z.unknown(),
        },
    });
