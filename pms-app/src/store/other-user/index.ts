import { combine, createStore, merge, sample } from 'effector';
import { createAction } from 'effector-action';

import { pipe } from 'fp-ts/function';
import * as RA from 'fp-ts/ReadonlyArray';

import { debounce } from 'patronum';

import { createFindUsersQuery, createGetUserByIdQuery } from '~/api/user';
import type { User } from '~/api/user/contracts';

import { getUserRouteFromLocation } from '~/utils/taskUtils';

import { UserEq } from './domain';

import { userHomeFactory } from '../home/model/factory';
import { createField } from '../shared/field';
import { enqueueSnackbarFx } from '../shared/notistack';
import { $location, $querySearchParams, useNavigateFunctionFx } from '../shared/routing/model';

const findUsersQuery = createFindUsersQuery();
const recoverUserFromCommentTagQuery = createFindUsersQuery();
const getUserByIdQuery = createGetUserByIdQuery();

const userNameQuery = createField('');
const selectedUserId = createField<string | null>(null);

const $users = createStore<readonly User[]>([]);
const $comboboxUsers = $users.map(users => users.map(user => user.id));
const $selectedUser = combine(
    {
        users: $users,
        id: selectedUserId.$value,
    },
    ({ users, id }) => users.find(user => user.id === id) ?? null,
);

const $urlUserId = $querySearchParams.map(params => params.get('userId'));

const usersExtended = createAction({
    source: $users,
    target: $users,
    fn: (target, users, newUsers: readonly User[]) => {
        target(pipe(newUsers, RA.union(UserEq)(users)));
    },
});

createAction($urlUserId, {
    source: $users,
    target: {
        getUserById: getUserByIdQuery.start,
        selectUserId: selectedUserId.change,
    },
    fn: (target, users, id) => {
        if (id === null || users.some(user => user.id === id)) {
            target.selectUserId(id);
        } else {
            target.getUserById({ id });
        }
    },
});

createAction(getUserByIdQuery.finished.success, {
    target: {
        selectedUserId: selectedUserId.change,
        usersExtended,
    },
    fn: (target, { result }) => {
        if (result !== null) {
            target.usersExtended([result]);
            target.selectedUserId(result.id);
        }
    },
});

const isUserNameQueryValid = (query: string) => query.length > 2;
const userNameQueryValidated = sample({
    clock: userNameQuery.changed,
    filter: isUserNameQueryValid,
});

const $queryChangedAndSearchNotFinished = createStore(false);

const queryChangedDebounced = debounce(userNameQueryValidated, 750);

sample({
    clock: userNameQueryValidated,
    fn: () => true,
    target: $queryChangedAndSearchNotFinished,
});

sample({
    clock: queryChangedDebounced,
    fn: query => ({ query }),
    target: findUsersQuery.start,
});

sample({
    clock: findUsersQuery.finished.success,
    fn: ({ result }) => result,
    target: usersExtended,
});

sample({
    clock: findUsersQuery.finished.finally,
    fn: () => false,
    target: $queryChangedAndSearchNotFinished,
});

createAction($selectedUser, {
    source: { $location, $urlUserId },
    target: useNavigateFunctionFx,
    fn: (target, { location, urlUserId }, user) => {
        if (urlUserId !== user?.id) {
            target({
                to: getUserRouteFromLocation({ userId: user?.id ?? null, location }),
            });
        }
    },
});

createAction(recoverUserFromCommentTagQuery.finished.success, {
    source: $location,
    target: {
        usersExtended,
        selectUserId: selectedUserId.change,
        useNavigateFunctionFx,
        enqueueSnackbarFx,
    },
    fn: (target, location, { result }) => {
        if (RA.isNonEmpty(result)) {
            target.usersExtended([result[0]]);
            target.useNavigateFunctionFx({
                to: getUserRouteFromLocation({
                    userId: result[0].id,
                    location,
                    clearSearchParams: true,
                }),
            });
        } else {
            target.enqueueSnackbarFx({ message: 'Пользователь не найден', variant: 'error' });
        }
    },
});

createAction(
    [
        recoverUserFromCommentTagQuery.finished.failure,
        findUsersQuery.finished.failure,
        getUserByIdQuery.finished.failure,
    ],
    {
        target: enqueueSnackbarFx,
        fn: enqueueSnackbar => {
            enqueueSnackbar({
                message: 'Произошла ошибка при поиске пользователя',
                variant: 'error',
            });
        },
    },
);

const $filteredUsers = combine(
    {
        users: $users,
        query: userNameQuery.$value,
    },
    ({ users, query }) => {
        const normalizedQuery = query.toLowerCase().trim();
        return users.filter(user => user.name.toLowerCase().includes(normalizedQuery));
    },
);

const $notFoundMessage = combine(
    {
        query: userNameQuery.$value,
        users: $filteredUsers,
        queryChangedAndSearchNotFinished: $queryChangedAndSearchNotFinished,
    },
    ({ query, users, queryChangedAndSearchNotFinished }) => {
        if (!isUserNameQueryValid(query) && users.length === 0) {
            return 'Введите 3 символа, чтобы начать поиск';
        }

        if (!queryChangedAndSearchNotFinished && users.length === 0) {
            return 'Ничего не найдено';
        }

        return null;
    },
);

const home = userHomeFactory({
    initialized: merge([$selectedUser]),
    $user: $selectedUser,
    allowPersist: false,
});

export const model = {
    userNameQuery,
    selectedUserId,
    $users: $filteredUsers,
    $comboboxUsers,
    $selectedUser,
    $notFoundMessage,
    $isUsersPending: findUsersQuery.$pending,
    home,
    tryToRecoverTaggedUserInitiated: recoverUserFromCommentTagQuery.start,
};
