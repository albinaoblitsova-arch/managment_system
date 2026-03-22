import { pipe } from 'fp-ts/function';
import * as R from 'fp-ts/Record';

export type EntityActionFactory<Params, Result> = (params: Params) => Result;

type InferFactoryResult<Params, Factory> =
    Factory extends EntityActionFactory<Params, infer R> ? R : never;

export const createEntityModelFactory =
    <
        Params,
        Result,
        ActionFactoryParams,
        BaseAction,
        OmitPattern extends string | number | symbol = keyof BaseAction,
        AF extends EntityActionFactory<ActionFactoryParams, BaseAction> = EntityActionFactory<
            ActionFactoryParams,
            BaseAction
        >,
        Factories extends Record<string, AF> = Record<string, AF>,
        NonVoidParams = Params extends void ? unknown : Params,
    >(
        fn: <
            ActionFactoryResult extends BaseAction = BaseAction,
            InferredFactories extends Record<
                keyof Factories,
                EntityActionFactory<ActionFactoryParams, ActionFactoryResult>
            > = Record<
                keyof Factories,
                EntityActionFactory<ActionFactoryParams, ActionFactoryResult>
            >,
        >(
            params: NonVoidParams & {
                initActions: (params: ActionFactoryParams) => {
                    [K in keyof InferredFactories]: InferFactoryResult<
                        ActionFactoryParams,
                        InferredFactories[K]
                    >;
                };
            },
        ) => Result & {
            actions: {
                [K in keyof InferredFactories]: InferFactoryResult<
                    ActionFactoryParams,
                    InferredFactories[K]
                >;
            };
        },
    ) =>
    <
        ActionFactoryResult extends BaseAction = BaseAction,
        InferredFactories extends Record<
            keyof Factories,
            EntityActionFactory<ActionFactoryParams, ActionFactoryResult>
        > = Record<keyof Factories, EntityActionFactory<ActionFactoryParams, ActionFactoryResult>>,
    >(
        params: NonVoidParams & { factories: InferredFactories },
    ): Result & {
        actions: {
            [K in keyof InferredFactories]: Omit<
                InferFactoryResult<ActionFactoryParams, InferredFactories[K]>,
                OmitPattern
            >;
        };
    } => {
        const initActions = (actionParams: ActionFactoryParams) =>
            pipe(
                params.factories,
                R.map(factory => factory(actionParams)),
            ) as {
                [K in keyof InferredFactories]: InferFactoryResult<
                    ActionFactoryParams,
                    InferredFactories[K]
                >;
            };

        return fn<ActionFactoryResult, InferredFactories>({
            ...params,
            initActions,
        });
    };
