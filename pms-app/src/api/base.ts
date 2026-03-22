/* eslint-disable @typescript-eslint/no-explicit-any */
import { createEvent, sample } from 'effector';

import { not } from 'fp-ts/Predicate';

import type { JsonApiRequestError, Mutation, Query } from '@farfetched/core';
import { createJsonMutation, createJsonQuery, isHttpErrorCode } from '@farfetched/core';
import { debug } from 'patronum';

import type {
    CreateGraphqlMutationConfig,
    CreateGraphqlMutationConfigNoParams,
    CreateGraphqlMutationConfigNoParamsWithMapData,
    CreateGraphqlMutationConfigWithParams,
    CreateGraphqlMutationConfigWithParamsWithMapData,
    CreateGraphqlQueryConfig,
    CreateGraphqlQueryConfigNoParams,
    CreateGraphqlQueryConfigNoParamsWithInitialData,
    CreateGraphqlQueryConfigNoParamsWithMapData,
    CreateGraphqlQueryConfigNoParamsWithMapDataWithInitialData,
    CreateGraphqlQueryConfigWithParams,
    CreateGraphqlQueryConfigWithParamsWithInitialData,
    CreateGraphqlQueryConfigWithParamsWithMapData,
    CreateGraphqlQueryConfigWithParamsWithMapDataWithInitialData,
    TrackGraphQLErrorOptions,
} from './lib';
import { combineBody, combineResponse, trackGraphQLErrorFx } from './lib';

export const logoutByUnauthorizedError = createEvent();

// With params
export function createGraphqlQuery<
    Params,
    Data,
    TransformedData,
    ValidationSource = void,
    DataSource = void,
>(
    config: CreateGraphqlQueryConfigWithParamsWithMapData<
        Params,
        Data,
        TransformedData,
        ValidationSource,
        DataSource
    >,
): Query<Params, TransformedData, JsonApiRequestError>;

export function createGraphqlQuery<
    Params,
    Data,
    TransformedData,
    ValidationSource = void,
    DataSource = void,
>(
    config: CreateGraphqlQueryConfigWithParamsWithMapDataWithInitialData<
        Params,
        Data,
        TransformedData,
        ValidationSource,
        DataSource
    >,
): Query<Params, TransformedData, JsonApiRequestError, TransformedData>;

export function createGraphqlQuery<Params, Data, ValidationSource = void>(
    config: CreateGraphqlQueryConfigWithParams<Params, Data, ValidationSource>,
): Query<Params, Data, JsonApiRequestError>;

export function createGraphqlQuery<Params, Data, ValidationSource = void>(
    config: CreateGraphqlQueryConfigWithParamsWithInitialData<Params, Data, ValidationSource>,
): Query<Params, Data, JsonApiRequestError, Data>;

// No params
export function createGraphqlQuery<
    Data,
    TransformedData,
    ValidationSource = void,
    DataSource = void,
>(
    config: CreateGraphqlQueryConfigNoParamsWithMapData<
        Data,
        TransformedData,
        ValidationSource,
        DataSource
    >,
): Query<void, TransformedData, JsonApiRequestError>;

export function createGraphqlQuery<
    Data,
    TransformedData,
    ValidationSource = void,
    DataSource = void,
>(
    config: CreateGraphqlQueryConfigNoParamsWithMapDataWithInitialData<
        Data,
        TransformedData,
        ValidationSource,
        DataSource
    >,
): Query<void, TransformedData, JsonApiRequestError, TransformedData>;

export function createGraphqlQuery<Data, ValidationSource = void>(
    config: CreateGraphqlQueryConfigNoParams<Data, ValidationSource>,
): Query<void, Data, JsonApiRequestError>;

export function createGraphqlQuery<Data, ValidationSource = void>(
    config: CreateGraphqlQueryConfigNoParamsWithInitialData<Data, ValidationSource>,
): Query<void, Data, JsonApiRequestError, Data>;

export function createGraphqlQuery<
    Data,
    ValidationSource = void,
    DataSource = void,
    Params = void,
    TransformedData = void,
>(
    config: CreateGraphqlQueryConfig<Data, TransformedData, ValidationSource, DataSource, Params>,
): any {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const body = combineBody(config);
    const response = combineResponse(config);

    const { handleUnauthorized = true, ...rest } = config;

    const query = createJsonQuery({
        ...rest,
        request: {
            url: config.request.url ?? '/graphql',
            method: 'POST',
            headers: {
                Accept: 'application/json',
            },
            query: {},
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
            body,
        },

        response,
    });

    debug({
        queryFailed: query.finished.failure,
    });

    sample({
        clock: query.finished.failure,
        filter: not(isHttpErrorCode(401)),
        fn: ({ error }): TrackGraphQLErrorOptions => ({ type: 'Query', query: body, error }),
        target: trackGraphQLErrorFx,
    });

    if (handleUnauthorized) {
        sample({
            clock: query.finished.failure,
            filter: isHttpErrorCode([401]),
            target: logoutByUnauthorizedError,
        });
    }

    return query;
}

// With params
export function createGraphqlMutation<
    Params,
    Data,
    TransformedData,
    ValidationSource = void,
    DataSource = void,
>(
    config: CreateGraphqlMutationConfigWithParamsWithMapData<
        Params,
        Data,
        TransformedData,
        ValidationSource,
        DataSource
    >,
): Mutation<Params, TransformedData, JsonApiRequestError>;

export function createGraphqlMutation<Params, Data, ValidationSource = void>(
    config: CreateGraphqlMutationConfigWithParams<Params, Data, ValidationSource>,
): Mutation<Params, Data, JsonApiRequestError>;

// No params
export function createGraphqlMutation<
    Data,
    TransformedData,
    ValidationSource = void,
    DataSource = void,
>(
    config: CreateGraphqlMutationConfigNoParamsWithMapData<
        Data,
        TransformedData,
        ValidationSource,
        DataSource
    >,
): Mutation<void, TransformedData, JsonApiRequestError>;

export function createGraphqlMutation<Data, ValidationSource = void>(
    config: CreateGraphqlMutationConfigNoParams<Data, ValidationSource>,
): Mutation<void, Data, JsonApiRequestError>;

export function createGraphqlMutation<
    Data,
    ValidationSource = void,
    DataSource = void,
    Params = void,
    TransformedData = void,
>(
    config: CreateGraphqlMutationConfig<
        Data,
        TransformedData,
        ValidationSource,
        DataSource,
        Params
    >,
): any {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    const body = combineBody(config);
    const response = combineResponse(config);

    const { handleUnauthorized = true, ...rest } = config;
    const mutation = createJsonMutation({
        ...rest,
        request: {
            url: config.request.url ?? '/graphql',
            method: 'POST',
            headers: {
                Accept: 'application/json',
            },
            query: {},
            // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
            body,
        },

        response,
    });

    debug({
        mutationFailed: mutation.finished.failure,
    });

    sample({
        clock: mutation.finished.failure,
        filter: not(isHttpErrorCode(401)),
        fn: ({ error }): TrackGraphQLErrorOptions => ({ type: 'Mutation', query: body, error }),
        target: trackGraphQLErrorFx,
    });

    if (handleUnauthorized) {
        sample({
            clock: mutation.finished.failure,
            filter: isHttpErrorCode([401]),
            target: logoutByUnauthorizedError,
        });
    }

    return mutation;
}
