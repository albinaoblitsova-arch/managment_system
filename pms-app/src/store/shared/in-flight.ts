import { createApi, createStore, sample } from 'effector';

import type { Mutation, Query } from '@farfetched/core';
import { readonly } from 'patronum';

export const countInflight = <Params, Data, Error>(
    operation: Mutation<Params, Data, Error> | Query<Params, Data, Error>,
) => {
    const $inflight = createStore(0);
    const { increment, decrement } = createApi($inflight, {
        increment: inflight => inflight + 1,
        decrement: inflight => inflight - 1,
    });

    sample({
        clock: operation.started,
        target: increment,
    });
    sample({
        clock: operation.finished.finally,
        target: decrement,
    });

    return readonly($inflight);
};
