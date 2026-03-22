import { createApi, createEvent, createStore, merge, sample } from 'effector';

import { condition, not } from 'patronum';

import { createLogoutMutation } from '~/api/auth';
import { logoutByUnauthorizedError } from '~/api/base';

import { showLogoutByUnauthorizedErrorFx, showLogoutSuccessSnackbarFx } from './lib';

import { setDefault, setInModal } from '../app-status';

const logoutMutation = createLogoutMutation();
const logoutByUnauthorizedErrorMutation = createLogoutMutation();

export const logoutApproved = createEvent();

export const $logoutInProgress = createStore(false);
export const $logoutPending = logoutMutation.$pending;

export const logoutEndInitiated = createEvent();

export const { logoutStarted, logoutEnded } = createApi($logoutInProgress, {
    logoutStarted: () => true,
    logoutEnded: () => false,
});

export const logoutFinished = merge([
    logoutMutation.finished.finally,
    logoutByUnauthorizedErrorMutation.finished.finally,
]);

sample({ clock: logoutEndInitiated, filter: not($logoutPending), target: logoutEnded });
sample({ clock: logoutApproved, target: logoutMutation.start });
sample({ clock: logoutByUnauthorizedError, target: logoutByUnauthorizedErrorMutation.start });
sample({ clock: logoutMutation.finished.finally, target: showLogoutSuccessSnackbarFx });
sample({
    clock: logoutByUnauthorizedErrorMutation.finished.finally,
    target: showLogoutByUnauthorizedErrorFx,
});

condition({
    source: $logoutInProgress,
    if: $logoutInProgress,
    then: setInModal,
    else: setDefault,
});
