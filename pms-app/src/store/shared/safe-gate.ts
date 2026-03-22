import { createStore, sample } from 'effector';
import { createGate } from 'effector-react';

/** @public */
export type CreateSafeGateParams<Params, ValidParams extends Params> = {
    isValid: (params: Params) => params is ValidParams;
    updateFilter?: (update: ValidParams | null, current: ValidParams | null) => boolean;
};

/** @public */
export const createSafeGate = <Params, ValidParams extends Params>({
    isValid,
    updateFilter,
}: CreateSafeGateParams<Params, ValidParams>) => {
    const Gate = createGate<Params>();

    const $state = createStore<ValidParams | null>(null, { updateFilter });

    sample({
        clock: Gate.state,
        filter: isValid,
        target: $state,
    });

    const validated = sample({
        clock: $state,
        filter: Boolean,
    });

    return { gate: Gate, validated, $state };
};
