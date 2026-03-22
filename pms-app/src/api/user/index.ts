import { pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import { declareParams } from '@farfetched/core';

import { foldCurrentUserShape } from '~/store/shared/lib';

import type { ISODate } from '~/utils/opaque/iso-date';

import { GET_PROJECT_MEMBERS } from '~/graphql/projects';
import {
    FIND_USERS,
    GET_CURRENT_USER,
    GET_CURRENT_USER_TIME_RECORDS,
    GET_USER_BY_ID,
    GET_USERS,
} from '~/graphql/users';

import {
    FindUsersResponseContract,
    GetCurrentUserResponseContract,
    GetCurrentUserTimeRecordsContract,
    GetUsersForProjectResponseContract,
    GetUsersResponseContract,
} from './contracts';
import { userBaseDTOToShortUserInfo, userDTOToUser } from './lib';

import { createGraphqlQuery } from '../base';

export const getUsersQuery = createGraphqlQuery({
    initialData: [],
    request: {
        query: GET_USERS,
    },
    response: {
        contract: GetUsersResponseContract,
        mapData: data => data.result.users.data.map(userBaseDTOToShortUserInfo),
    },
});

export const createGetProjectMembersQuery = () =>
    createGraphqlQuery({
        initialData: [],
        params: declareParams<{ id: string }>(),
        request: {
            query: GET_PROJECT_MEMBERS,
        },
        response: {
            contract: GetUsersForProjectResponseContract,
            mapData: data => data.result.projects.data[0].members.map(userBaseDTOToShortUserInfo),
        },
    });

export const createGetCurrentUserQuery = () =>
    createGraphqlQuery({
        initialData: null,
        request: {
            query: GET_CURRENT_USER,
        },
        response: {
            contract: GetCurrentUserResponseContract,
            mapData: ({ result }) => foldCurrentUserShape(result.currentUser),
        },
    });

export const createGetCurrentUserTimeRecordsQuery = () =>
    createGraphqlQuery({
        initialData: null,
        params: declareParams<{ date: ISODate; user_id: string }>(),
        request: {
            query: GET_CURRENT_USER_TIME_RECORDS,
        },
        response: {
            contract: GetCurrentUserTimeRecordsContract,
            mapData: ({ result: { userDailyTimeRecords } }) => userDailyTimeRecords,
        },
    });

export const createFindUsersQuery = () =>
    createGraphqlQuery({
        initialData: [],
        params: declareParams<{ query: string }>(),
        request: {
            query: FIND_USERS,
        },
        response: {
            contract: FindUsersResponseContract,
            mapData: data => data.result.users.data.map(userDTOToUser),
        },
    });

export const createGetUserByIdQuery = () =>
    createGraphqlQuery({
        initialData: null,
        params: declareParams<{ id: string }>(),
        request: {
            query: GET_USER_BY_ID,
        },
        response: {
            contract: FindUsersResponseContract,
            mapData: data =>
                pipe(
                    data.result.users.data.at(0),
                    O.fromNullable,
                    O.map(userDTOToUser),
                    O.toNullable,
                ),
        },
    });
