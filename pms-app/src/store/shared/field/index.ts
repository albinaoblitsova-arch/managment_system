import { createApi, createStore } from 'effector';

import { readonly } from 'patronum';

import { storeChangedEvent } from '../lib';

export const createField = <T>(initialValue: T) => {
    const $value = createStore<T>(initialValue);
    const { change } = createApi($value, {
        change: (_, value: T) => value,
    });

    const changed = storeChangedEvent($value);

    return { $value: readonly($value), change, changed, reinit: $value.reinit };
};

export type FieldModel<T> = ReturnType<typeof createField<T>>;
