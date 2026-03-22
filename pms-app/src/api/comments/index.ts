import { declareParams } from '@farfetched/core';

import { CREATE_COMMENT, DELETE_COMMENT, UPDATE_COMMENT } from '~/graphql/comments';

import {
    CreateCommentResponseContract,
    DeleteCommentResponseContract,
    UpdateCommentResponseContract,
} from './contracts';
import { foldCommentDto } from './lib';

import { createGraphqlMutation } from '../base';

/** @public */
export type AddCommentMutationParams = {
    task_id: string;
    text: string;
};

export const createAddCommentMutation = () =>
    createGraphqlMutation({
        params: declareParams<AddCommentMutationParams>(),
        request: {
            query: CREATE_COMMENT,
            variables: input => ({ input }),
        },
        response: {
            contract: CreateCommentResponseContract,
            mapData: ({ result }) => foldCommentDto(result.createComment),
        },
    });

/** @public */
export type UpdateCommentMutationParams = {
    id: string;
    text: string;
};

export const createUpdateCommentMutation = () =>
    createGraphqlMutation({
        params: declareParams<UpdateCommentMutationParams>(),
        request: {
            query: UPDATE_COMMENT,
            variables: ({ id, text }) => ({ id, input: { text } }),
        },
        response: {
            contract: UpdateCommentResponseContract,
            mapData: ({ result }) => foldCommentDto(result.updateComment),
        },
    });

/** @public */
export type DeleteCommentMutationParams = {
    id: string;
};

export const createDeleteCommentMutation = () =>
    createGraphqlMutation({
        params: declareParams<DeleteCommentMutationParams>(),
        request: {
            query: DELETE_COMMENT,
        },
        response: {
            contract: DeleteCommentResponseContract,
            mapData: ({ result }) => result.deleteComment,
        },
    });
