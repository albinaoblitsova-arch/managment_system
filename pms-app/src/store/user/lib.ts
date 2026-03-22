import { createEvent } from 'effector';

import type { CurrentUser } from '~/api/user/contracts';

export const userIsLoggedIn = createEvent();

const initialUser: CurrentUser = {
    id: '-1',
    name: 'Unknown',
    avatarUrl: null,
    guild: null,
    personalAccessToken: null,
    deactivatedAt: null,
    tag: null,
};

export type CurrentUserInfo = {
    isLoggedIn: boolean;
    currentUser: CurrentUser | null;
};

export const initialCurrentUserInfo: CurrentUserInfo = {
    isLoggedIn: false,
    currentUser: initialUser,
};

export const loggedOutCurrentUserInfo: CurrentUserInfo = {
    isLoggedIn: false,
    currentUser: null,
};
