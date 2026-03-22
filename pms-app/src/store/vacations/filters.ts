import { createEvent, createStore, sample } from 'effector';

import { $currentUser } from '~/store/user/model';

import type { ShortUserInfo } from '~/api/user/contracts';

export const vacationUserSelected = createEvent<ShortUserInfo | null>();

export const $vacationSelectedUser = createStore<ShortUserInfo | null>(null).on(
    vacationUserSelected,
    (_, user) => user,
);

sample({
    clock: $currentUser,
    source: $vacationSelectedUser,
    filter: (selectedUser, currentUser) => selectedUser === null && currentUser !== null,
    fn: (_, currentUser) => currentUser,
    target: $vacationSelectedUser,
});

sample({
    clock: vacationUserSelected,
    source: $currentUser,
    filter: (currentUser, payload) => payload === null && currentUser !== null,
    fn: currentUser => currentUser,
    target: $vacationSelectedUser,
});
