import { attach, createEvent, sample } from 'effector';

import { getGoogleRedirectUrlQuery } from '~/api/auth';

import { showGoogleSSOAuthErrorFx } from './lib';

export const loginStarted = createEvent();
export const $isLoginUrlLoading = getGoogleRedirectUrlQuery.$pending;

const navigateToLoginFx = attach({
    source: getGoogleRedirectUrlQuery.$data,
    effect: url => {
        if (url !== null) window.location.href = url;
    },
});

sample({ clock: loginStarted, target: getGoogleRedirectUrlQuery.start });

sample({
    clock: getGoogleRedirectUrlQuery.finished.success,
    target: navigateToLoginFx,
});

sample({
    clock: getGoogleRedirectUrlQuery.finished.failure,
    target: showGoogleSSOAuthErrorFx,
});
