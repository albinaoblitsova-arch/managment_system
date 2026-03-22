import { createApi, createStore, sample } from 'effector';

import { readonly } from 'patronum';

export const createDisclosure = (initialState = false) => {
    const $isOpen = createStore(initialState);

    const api = createApi($isOpen, {
        open: () => true,
        close: () => false,
        toggle: prev => !prev,
        set: (_, value: boolean) => value,
    });

    const closed = sample({
        clock: $isOpen,
        filter: isOpen => !isOpen,
    });

    const opened = sample({
        clock: $isOpen,
        filter: Boolean,
    });

    return {
        $isOpen: readonly($isOpen),
        ...api,
        readonly: { closed, opened },
        reinit: $isOpen.reinit,
    };
};

export type DisclosureModel = ReturnType<typeof createDisclosure>;
