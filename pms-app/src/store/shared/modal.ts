import { createEvent, createStore, sample } from 'effector';

import { not } from 'fp-ts/Predicate';

import { readonly, spread } from 'patronum';

export const createModal = <T>() => {
    const $payload = createStore<T | null>(null);
    const $isOpen = createStore(false);

    const open = createEvent<T>();
    const update = createEvent<T>();

    const delayClose = createEvent();
    const close = createEvent();

    spread({
        source: open.map(payload => ({ payload, isOpen: true })),
        targets: {
            payload: $payload,
            isOpen: $isOpen,
        },
    });

    sample({
        clock: update,
        target: $payload,
    });

    sample({
        clock: delayClose,
        fn: () => false,
        target: $isOpen,
    });

    spread({
        source: close.map(() => ({ payload: null, isOpen: false })),
        targets: {
            payload: $payload,
            isOpen: $isOpen,
        },
    });

    return {
        $payload: readonly($payload),
        $isOpen,

        open,
        update,
        delayClose,
        close,

        opened: sample({
            clock: $payload,
            filter: Boolean,
        }),
        closed: sample({
            clock: $payload,
            filter: not(Boolean),
        }),
    };
};
