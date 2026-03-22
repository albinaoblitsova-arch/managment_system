import { createApi, createStore } from 'effector';

import * as A from 'fp-ts/Array';
import { constant, flow, pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';
import * as P from 'fp-ts/Predicate';

/** @public */
export type CreateArrayKVParams<V> = {
    initialValue: V[];
};

/** @public */
export type ReplaceArrayKVValueParams<V> = {
    find: (value: V) => boolean;
    newValue: V;
};

/** @public */
export type DeleteArrayKVValueParams<V> = {
    find: (value: V) => boolean;
};

/** @public */
export const createArrayKV = <V>(params: CreateArrayKVParams<V>) => {
    const $kv = createStore<V[]>(params.initialValue);

    const api = createApi($kv, {
        set: (_, values: V[]) => values,
        upsert: (kv, value: V) => pipe(kv, A.concat([value])),
        prepend: (kv, value: V) => pipe(kv, A.prepend(value)),
        replace: (kv, { find, newValue }: ReplaceArrayKVValueParams<V>) =>
            pipe(kv, A.map(flow(O.fromPredicate(P.not(find)), O.getOrElse(constant(newValue))))),
        delete: (kv, { find }: DeleteArrayKVValueParams<V>) => pipe(kv, A.filter(find)),
    });

    return { $kv, ...api, reinit: $kv.reinit };
};

/** @public */
export type ArrayKVModel<V> = ReturnType<typeof createArrayKV<V>>;
