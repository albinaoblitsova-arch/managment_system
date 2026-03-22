import type { Event, StoreWritable } from 'effector';
import { createEvent, createStore, sample } from 'effector';

import { pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';
import * as R from 'fp-ts/Record';

import { readonly } from 'patronum';

type CreateRecordKVParams<V> = {
    initialValue: Record<string, V>;
    onCreate?: (kv: StoreWritable<Record<string, V>>, kvUpdated: Event<Record<string, V>>) => void;
};

type GetValueFromRecordKVWithDefaultParams<V> = {
    kv: Record<string, V>;
    key: string;
    defaultValue: V;
};

export const getValueFromRecordKVWithDefault = <V>({
    kv,
    key,
    defaultValue,
}: GetValueFromRecordKVWithDefaultParams<V>) =>
    pipe(
        kv,
        R.lookup(key),
        O.getOrElse(() => defaultValue),
    );

export type RecordKVUpsertParams<V> = {
    key: string;
    value: V;
};

export const createRecordKV = <V>(params: CreateRecordKVParams<V>) => {
    const $kv = createStore<Record<string, V>>(params.initialValue);

    const updated = createEvent<Record<string, V>>();

    const upsert = createEvent<RecordKVUpsertParams<V>>();
    const remove = createEvent<string>();

    sample({
        clock: upsert,
        source: $kv,
        fn: (kv, { key, value }) => pipe(kv, R.upsertAt(key, value)),
        target: updated,
    });

    sample({
        clock: remove,
        source: $kv,
        fn: (kv, key) => pipe(kv, R.deleteAt(key)),
        target: updated,
    });

    sample({ clock: updated, target: $kv });
    if (params.onCreate) {
        params.onCreate($kv, updated);
    }

    return {
        $kv: readonly($kv),
        upsert,
        remove,
    };
};

export type RecordKV<V> = ReturnType<typeof createRecordKV<V>>;
