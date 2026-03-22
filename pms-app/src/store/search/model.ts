import { combine, createApi, createEvent, createStore, sample } from 'effector';

import { constFalse, constTrue } from 'fp-ts/function';

import { condition, or } from 'patronum';

import { createGetProjectsByNameQuery } from '~/api/projects';
import { createGetTasksByNameQuery } from '~/api/tasks';
import { createFindUsersQuery } from '~/api/user';

import {
    commandExecutedWithSuccess,
    commandExecutionInitiated,
    praysCommandExecuted,
    resetCommands,
} from './commands';

import { setDefault, setInModal } from '../app-status';

export const $isSearchModalOpened = createStore(false);

export const $searchTerm = createStore('');

const getTasksByNameQuery = createGetTasksByNameQuery();
const getProjectsByNameQuery = createGetProjectsByNameQuery();
const findUsersQuery = createFindUsersQuery();

export const $isSearchPending = or(
    getProjectsByNameQuery.$pending,
    getTasksByNameQuery.$pending,
    findUsersQuery.$pending,
);
export const $projectsSearchResults = getProjectsByNameQuery.$data;
export const $tasksSearchResults = getTasksByNameQuery.$data;
export const $usersSearchResults = findUsersQuery.$data;
export const $isSearchHasInitialStatus = combine(
    getProjectsByNameQuery.$status,
    getTasksByNameQuery.$status,
    findUsersQuery.$status,
    (projectsStatus, tasksStatus, usersStatus) =>
        projectsStatus === 'initial' && tasksStatus === 'initial' && usersStatus === 'initial',
);
export const { searchModalOpened, searchModalClosed } = createApi($isSearchModalOpened, {
    searchModalOpened: constTrue,
    searchModalClosed: constFalse,
});

export const searchTermChanged = createEvent<string>();

export const searchInitiated = createEvent();

const searchStarted = createEvent<string>();

sample({
    clock: searchTermChanged,
    target: [$searchTerm, resetCommands],
});

const searchInitiatedWithTerm = sample({
    clock: searchInitiated,
    source: $searchTerm,
});

condition({
    source: searchInitiatedWithTerm,
    if: name => name.startsWith('/'),
    then: commandExecutionInitiated,
    else: searchStarted,
});

sample({
    clock: searchStarted,
    fn: name => ({ name }),
    target: [getProjectsByNameQuery.start, getTasksByNameQuery.start],
});

sample({
    clock: searchStarted,
    fn: query => ({ query }),
    target: findUsersQuery.start,
});

sample({
    clock: commandExecutedWithSuccess,
    target: [searchModalClosed, $searchTerm.reinit],
});

sample({
    clock: praysCommandExecuted,
    target: [getProjectsByNameQuery.reset, getTasksByNameQuery.reset],
});

condition({
    source: $isSearchModalOpened,
    if: $isSearchModalOpened,
    then: setInModal,
    else: setDefault,
});
