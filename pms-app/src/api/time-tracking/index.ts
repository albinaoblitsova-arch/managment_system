import { pipe } from 'fp-ts/lib/function';
import { merge, omit } from 'fp-ts-std/Struct';

import { declareParams } from '@farfetched/core';
import { z } from 'zod';

import { CREATE_TIME_RECORD, DELETE_TIME_RECORD, UPDATE_TIME_RECORD } from '~/graphql/mutations';

import type { ManipulateTimeRecordInput } from './contracts';
import { TimeRecordContract } from './contracts';

import { createGraphqlMutation } from '../base';
import type { ShortUserInfo } from '../user/contracts';

export type CreateTimeRecordInput = ManipulateTimeRecordInput & {
    user: ShortUserInfo;
};

export const createTimeRecordCreateMutation = () =>
    createGraphqlMutation({
        params: declareParams<CreateTimeRecordInput>(),
        request: {
            query: CREATE_TIME_RECORD,
            variables: ({ user, ...input }) => ({ input: { ...input, user_id: user.id } }),
        },
        response: {
            contract: z.object({
                createTimeRecord: TimeRecordContract,
            }),
            mapData: ({ result }) => result.createTimeRecord,
        },
    });

export type UpdateTimeRecordInput = ManipulateTimeRecordInput & {
    id: string;
    user: ShortUserInfo;
};

export const createTimeRecordUpdateMutation = () =>
    createGraphqlMutation({
        params: declareParams<UpdateTimeRecordInput>(),
        request: {
            query: UPDATE_TIME_RECORD,
            variables: ({ user, ...input }) => ({
                input: pipe(input, omit(['task_id']), merge({ user_id: user.id })),
            }),
        },
        response: {
            contract: z.object({
                updateTimeRecord: TimeRecordContract,
            }),
            mapData: ({ result }) => result.updateTimeRecord,
        },
    });

export type DeleteTimeRecordInput = ManipulateTimeRecordInput & {
    id: string;
    user: ShortUserInfo;
};

export const createTimeRecordDeleteMutation = () =>
    createGraphqlMutation({
        params: declareParams<DeleteTimeRecordInput>(),
        request: {
            query: DELETE_TIME_RECORD,
            variables: ({ id }) => ({ id }),
        },
        response: {
            contract: z.object({
                deleteTimeRecord: z.object({
                    id: z.string(),
                }),
            }),
            mapData: ({ result }) => result.deleteTimeRecord.id,
        },
    });
