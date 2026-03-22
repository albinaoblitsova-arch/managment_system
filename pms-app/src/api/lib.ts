/* eslint-disable @typescript-eslint/no-explicit-any */
import type { createStore, Json, Store } from 'effector';
import { createEffect } from 'effector';

import type {
    DynamicallySourcedField,
    JsonApiRequestError,
    ParamsDeclaration,
    Validator,
} from '@farfetched/core';
import { zodContract } from '@farfetched/zod';
import { captureException } from '@sentry/react';
import { obj } from '@withease/contracts';
import type { DocumentNode } from 'graphql';
import { print } from 'graphql';
import type { ZodType } from 'zod';

type StaticOrReactive<T> = T | Store<Exclude<T, undefined>>;
type Serialize<Data> = NonNullable<Parameters<typeof createStore<Data>>[1]>['serialize'];

type SharedFactoryConfigWithParams<Params, Data> = {
    params: ParamsDeclaration<Params>;
    request: {
        url?: string;
        query: DocumentNode;
        variables?: (params: Params) => Json;
    };
    enabled?: StaticOrReactive<boolean>;
    serialize?: Serialize<{ data: Data }>;
    handleUnauthorized?: boolean;
};

type SharedFactoryConfigNoParams<Data> = {
    request: {
        url?: string;
        query: DocumentNode;
    };
    enabled?: StaticOrReactive<boolean>;
    serialize?: Serialize<{ data: Data }>;
    handleUnauthorized?: boolean;
};

// QUERY
export type CreateGraphqlQueryConfigWithParamsWithMapData<
    Params,
    Data,
    TransformedData,
    ValidationSource = void,
    DataSource = void,
> = SharedFactoryConfigWithParams<Params, Data> & {
    response: {
        contract: ZodType<Data>;
        mapData: DynamicallySourcedField<
            { result: Data; params: Params },
            TransformedData,
            DataSource
        >;
        validate?: Validator<TransformedData, Params, ValidationSource>;
    };
};

export type CreateGraphqlQueryConfigWithParamsWithMapDataWithInitialData<
    Params,
    Data,
    TransformedData,
    ValidationSource = void,
    DataSource = void,
> = SharedFactoryConfigWithParams<Params, Data> & {
    initialData?: TransformedData;
    response: {
        contract: ZodType<Data>;
        mapData: DynamicallySourcedField<
            { result: Data; params: Params },
            TransformedData,
            DataSource
        >;
        validate?: Validator<TransformedData, Params, ValidationSource>;
    };
};

export type CreateGraphqlQueryConfigWithParams<
    Params,
    Data,
    ValidationSource = void,
> = SharedFactoryConfigWithParams<Params, Data> & {
    response: {
        contract: ZodType<Data>;
        validate?: Validator<Data, Params, ValidationSource>;
    };
};

export type CreateGraphqlQueryConfigWithParamsWithInitialData<
    Params,
    Data,
    ValidationSource = void,
> = SharedFactoryConfigWithParams<Params, Data> & {
    initialData?: Data;
    response: {
        contract: ZodType<Data>;
        validate?: Validator<Data, Params, ValidationSource>;
    };
};

export type CreateGraphqlQueryConfigNoParamsWithMapData<
    Data,
    TransformedData,
    ValidationSource = void,
    DataSource = void,
> = SharedFactoryConfigNoParams<Data> & {
    response: {
        contract: ZodType<Data>;
        mapData: DynamicallySourcedField<{ result: Data }, TransformedData, DataSource>;
        validate?: Validator<TransformedData, void, ValidationSource>;
    };
};

export type CreateGraphqlQueryConfigNoParamsWithMapDataWithInitialData<
    Data,
    TransformedData,
    ValidationSource = void,
    DataSource = void,
> = SharedFactoryConfigNoParams<Data> & {
    initialData?: TransformedData;
    response: {
        contract: ZodType<Data>;
        mapData: DynamicallySourcedField<{ result: Data }, TransformedData, DataSource>;
        validate?: Validator<TransformedData, void, ValidationSource>;
    };
};

export type CreateGraphqlQueryConfigNoParams<
    Data,
    ValidationSource = void,
> = SharedFactoryConfigNoParams<Data> & {
    response: {
        contract: ZodType<Data>;
        validate?: Validator<Data, void, ValidationSource>;
    };
};

export type CreateGraphqlQueryConfigNoParamsWithInitialData<
    Data,
    ValidationSource = void,
> = SharedFactoryConfigNoParams<Data> & {
    initialData?: Data;
    response: {
        contract: ZodType<Data>;
        validate?: Validator<Data, void, ValidationSource>;
    };
};

export type CreateGraphqlQueryConfig<
    Data,
    TransformedData = void,
    ValidationSource = void,
    DataSource = void,
    Params = void,
> =
    | CreateGraphqlQueryConfigNoParams<Data, ValidationSource>
    | CreateGraphqlQueryConfigNoParamsWithInitialData<Data, ValidationSource>
    | CreateGraphqlQueryConfigNoParamsWithMapData<
          Data,
          TransformedData,
          ValidationSource,
          DataSource
      >
    | CreateGraphqlQueryConfigNoParamsWithMapDataWithInitialData<
          Data,
          TransformedData,
          ValidationSource,
          DataSource
      >
    | CreateGraphqlQueryConfigWithParams<Params, Data, ValidationSource>
    | CreateGraphqlQueryConfigWithParamsWithInitialData<Params, Data, ValidationSource>
    | CreateGraphqlQueryConfigWithParamsWithMapData<
          Params,
          Data,
          TransformedData,
          ValidationSource,
          DataSource
      >
    | CreateGraphqlQueryConfigWithParamsWithMapDataWithInitialData<
          Params,
          Data,
          TransformedData,
          ValidationSource,
          DataSource
      >;

// MUTATION
export type CreateGraphqlMutationConfigWithParamsWithMapData<
    Params,
    Data,
    TransformedData,
    ValidationSource = void,
    DataSource = void,
> = SharedFactoryConfigWithParams<Params, Data> & {
    response: {
        contract: ZodType<Data>;
        mapData: DynamicallySourcedField<
            { result: Data; params: Params },
            TransformedData,
            DataSource
        >;
        validate?: Validator<TransformedData, Params, ValidationSource>;
    };
};

export type CreateGraphqlMutationConfigWithParams<
    Params,
    Data,
    TransformedData,
    ValidationSource = void,
> = SharedFactoryConfigWithParams<Params, Data> & {
    response: {
        contract: ZodType<Data>;
        validate?: Validator<TransformedData, Params, ValidationSource>;
    };
};

export type CreateGraphqlMutationConfigNoParams<
    Data,
    TransformedData,
    ValidationSource = void,
> = SharedFactoryConfigNoParams<Data> & {
    response: {
        contract: ZodType<Data>;
        validate?: Validator<TransformedData, void, ValidationSource>;
    };
};

export type CreateGraphqlMutationConfigNoParamsWithMapData<
    Data,
    TransformedData,
    ValidationSource = void,
    DataSource = void,
> = SharedFactoryConfigNoParams<Data> & {
    response: {
        contract: ZodType<Data>;
        mapData: DynamicallySourcedField<{ result: Data }, TransformedData, DataSource>;
        validate?: Validator<TransformedData, void, ValidationSource>;
    };
};

export type CreateGraphqlMutationConfig<
    Data,
    TransformedData,
    ValidationSource = void,
    DataSource = void,
    Params = void,
> =
    | CreateGraphqlMutationConfigNoParams<Data, TransformedData, ValidationSource>
    | CreateGraphqlMutationConfigNoParamsWithMapData<
          Data,
          TransformedData,
          ValidationSource,
          DataSource
      >
    | CreateGraphqlMutationConfigWithParams<Params, Data, TransformedData, ValidationSource>
    | CreateGraphqlMutationConfigWithParamsWithMapData<
          Params,
          Data,
          TransformedData,
          ValidationSource,
          DataSource
      >;

export const combineBody = <
    Data,
    TransformedData = void,
    ValidationSource = void,
    DataSource = void,
    Params = void,
>(
    config:
        | CreateGraphqlQueryConfig<Data, TransformedData, ValidationSource, DataSource, Params>
        | CreateGraphqlMutationConfig<Data, TransformedData, ValidationSource, DataSource, Params>,
) => {
    const { request } = config;
    if ('params' in config) {
        if ('variables' in request && request.variables !== undefined) {
            return (params: Params) => ({
                query: print(config.request.query),
                variables: request.variables?.(params),
            });
        }

        return (params: Params) => ({
            query: print(config.request.query),
            variables: params,
        });
    }
    // Types not resolve without 'any' because of Params void and non-void overloads
    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return {
        query: print(config.request.query),
    } as any;
};

type MapData<Data, Params> = { result: { data: Data }; params: Params };

function combineMapData<Data, ValidationSource = void, DataSource = void, Params = void>(
    config:
        | CreateGraphqlQueryConfig<Data, void, ValidationSource, DataSource, Params>
        | CreateGraphqlMutationConfig<Data, void, ValidationSource, DataSource, Params>,
): DynamicallySourcedField<{ result: { data: Data }; params: Params }, Data, DataSource>;
function combineMapData<
    Data,
    TransformedData,
    ValidationSource = void,
    DataSource = void,
    Params = void,
>(
    config:
        | CreateGraphqlQueryConfig<Data, TransformedData, ValidationSource, DataSource, Params>
        | CreateGraphqlMutationConfig<Data, TransformedData, ValidationSource, DataSource, Params>,
): DynamicallySourcedField<{ result: { data: Data }; params: Params }, TransformedData, DataSource>;
function combineMapData<
    Data,
    TransformedData = void,
    ValidationSource = void,
    DataSource = void,
    Params = void,
>(
    config:
        | CreateGraphqlQueryConfig<Data, TransformedData, ValidationSource, DataSource, Params>
        | CreateGraphqlMutationConfig<Data, TransformedData, ValidationSource, DataSource, Params>,
): any {
    const { response } = config;
    if ('mapData' in response) {
        const { mapData } = response;
        if ('source' in mapData && 'fn' in mapData) {
            return {
                ...mapData,
                fn: (data: MapData<Data, Params>, source: DataSource) =>
                    mapData.fn({ ...data, result: data.result.data }, source),
            };
        }
        return (data: MapData<Data, Params>) => mapData({ ...data, result: data.result.data });
    }
    return (data: MapData<Data, Params>) => data.result.data;
}

type ValidateData<Data, TransformedData, Params> = {
    result: { data: Data } | TransformedData;
    params: Params;
};

function combineValidate<Data, ValidationSource = void, DataSource = void, Params = void>(
    config:
        | CreateGraphqlQueryConfig<Data, void, ValidationSource, DataSource, Params>
        | CreateGraphqlMutationConfig<Data, void, ValidationSource, DataSource, Params>,
): Validator<{ data: Data }, Params, ValidationSource> | undefined;
function combineValidate<
    Data,
    TransformedData,
    ValidationSource = void,
    DataSource = void,
    Params = void,
>(
    config:
        | CreateGraphqlQueryConfig<Data, TransformedData, ValidationSource, DataSource, Params>
        | CreateGraphqlMutationConfig<Data, TransformedData, ValidationSource, DataSource, Params>,
): Validator<TransformedData, Params, ValidationSource> | undefined;
function combineValidate<
    Data,
    TransformedData = void,
    ValidationSource = void,
    DataSource = void,
    Params = void,
>(
    config:
        | CreateGraphqlQueryConfig<Data, TransformedData, ValidationSource, DataSource, Params>
        | CreateGraphqlMutationConfig<Data, TransformedData, ValidationSource, DataSource, Params>,
): any {
    const { validate } = config.response;
    if (validate === undefined) return undefined;
    if ('source' in validate && 'fn' in validate) {
        return {
            ...validate,
            fn: (data: ValidateData<Data, TransformedData, Params>, source: ValidationSource) => {
                const { result } = data;
                if (typeof result === 'object' && result !== null && 'data' in result) {
                    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- Types cant resolve without 'any' because of Params void and non-void overloads
                    return validate.fn({ ...data, result: result.data } as any, source);
                }
                // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- Types cant resolve without 'any' because of Params void and non-void overloads
                return validate.fn({ ...data, result } as any, source);
            },
        };
    }

    return (data: ValidateData<Data, TransformedData, Params>) => {
        const { result } = data;
        if (typeof result === 'object' && result !== null && 'data' in result) {
            // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- Types cant resolve without 'any' because of Params void and non-void overloads
            return validate({ ...data, result: result.data } as any);
        }
        // eslint-disable-next-line @typescript-eslint/no-unsafe-argument -- Types cant resolve without 'any' because of Params void and non-void overloads
        return validate({ ...data, result } as any);
    };
}

export const combineResponse = <
    Data,
    TransformedData = void,
    ValidationSource = void,
    DataSource = void,
    Params = void,
>(
    config:
        | CreateGraphqlQueryConfig<Data, TransformedData, ValidationSource, DataSource, Params>
        | CreateGraphqlMutationConfig<Data, TransformedData, ValidationSource, DataSource, Params>,
) => ({
    contract: obj({ data: zodContract(config.response.contract) }),
    mapData: combineMapData(config),

    // Types not resolve without 'any' because of Params void and non-void overloads
    //
    // Also here is a runtime bug in farfetched/core (rare case btw): https://github.com/igorkamyshev/farfetched/issues/490
    // eslint-disable-next-line @typescript-eslint/no-unsafe-assignment
    validate: combineValidate(config) as any,
});

type GraphQLErrorType = 'Query' | 'Mutation';

class GraphQLError extends Error {
    public extra: JsonApiRequestError;
    public query: unknown;

    constructor(message: GraphQLErrorType, query: unknown, extra: JsonApiRequestError) {
        super(`${message} execution error`);
        this.name = 'GraphQLError';
        this.query = query;
        this.extra = extra;
    }
}

export type TrackGraphQLErrorOptions = {
    type: GraphQLErrorType;
    query: unknown;
    error: JsonApiRequestError;
};

export const trackGraphQLErrorFx = createEffect<TrackGraphQLErrorOptions, void>(
    (options: TrackGraphQLErrorOptions): void => {
        const exception = new GraphQLError(options.type, options.query, options.error);
        captureException(exception, { extra: { query: options.query, error: options.error } });
    },
);
