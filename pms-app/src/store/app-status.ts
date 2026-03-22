import { createApi, createStore } from 'effector';

import { readonly } from 'patronum';

type AppStatus = 'default' | 'in-modal';

const $writableStatus = createStore<AppStatus>('default');

export const { setInModal, setDefault } = createApi($writableStatus, {
    setInModal: () => 'in-modal',
    setDefault: () => 'default',
});

const $status = readonly($writableStatus);

export const $canOpenModal = $status.map(status => status === 'default');
