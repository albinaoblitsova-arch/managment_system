import { createEvent, createStore, sample } from 'effector';
import { persist } from 'effector-storage/local';

import { constant, flow } from 'fp-ts/function';
import * as O from 'fp-ts/Option';
import { Optional } from 'monocle-ts';

import { previous } from 'patronum';

import { appStarted } from '~/store/shared/app-started';
import { copyToClipboardFx } from '~/store/shared/clipboard';

import { googleSSOAuthMutation } from '~/api/auth';
import { createGetCurrentUserQuery } from '~/api/user';

import type { CurrentUserInfo } from './lib';
import { initialCurrentUserInfo, loggedOutCurrentUserInfo, userIsLoggedIn } from './lib';

import { logoutFinished } from '../auth/logout';

const getCurrentUserQuery = createGetCurrentUserQuery();

const $userInfo = createStore(initialCurrentUserInfo);
const $prevState = previous($userInfo);

const personalAccessTokenLens = Optional.fromPath<CurrentUserInfo>()([
    'currentUser',
    'personalAccessToken',
]);

const buildCalendarUrl = (token: string): string => {
    const url = new URL('/calendar.ics', window.location.origin);
    url.searchParams.set('personal_access_token', token);
    return url.toString();
};

export const copyCalendarURL = createEvent();

export const $isLoggedIn = $userInfo.map(userInfo => userInfo.isLoggedIn);
export const $currentUser = $userInfo.map(userInfo => userInfo.currentUser);

const $calendarURL = $userInfo.map(
    flow(personalAccessTokenLens.getOption, O.map(buildCalendarUrl)),
);
export const $hasCalendarURL = $calendarURL.map(O.isSome);

sample({
    clock: copyCalendarURL,
    source: $calendarURL,
    filter: O.isSome,
    fn: O.getOrElse(constant('')),
    target: copyToClipboardFx,
});

sample({
    clock: googleSSOAuthMutation.finished.success,
    fn: ({ result }) => ({ isLoggedIn: true, currentUser: result }),
    target: $userInfo,
});

sample({
    source: logoutFinished,
    fn: constant(loggedOutCurrentUserInfo),
    target: $userInfo,
});

sample({
    clock: $userInfo,
    source: $prevState,
    filter: (prev, current) => prev !== null && !prev.isLoggedIn && current.isLoggedIn,
    target: userIsLoggedIn,
});

sample({
    clock: getCurrentUserQuery.finished.success,
    fn: ({ result }) => ({ isLoggedIn: true, currentUser: result }),
    target: $userInfo,
});

sample({
    clock: userIsLoggedIn,
    target: getCurrentUserQuery.start,
});

persist({
    key: 'user',
    store: $userInfo,
    pickup: appStarted,
});
