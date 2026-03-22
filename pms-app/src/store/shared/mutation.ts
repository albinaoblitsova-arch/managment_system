import { restore } from 'effector';

import type { Mutation } from '@farfetched/core';

export const extractMutationError = <Params, Data, Error>(
    mutation: Mutation<Params, Data, Error>,
) => restore(mutation.finished.failure, null).map(error => error?.error ?? null);
