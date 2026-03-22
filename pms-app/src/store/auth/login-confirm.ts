import { attach, createEffect, sample } from 'effector';

import { pipe } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import { delay } from 'patronum';

import { googleSSOAuthMutation } from '~/api/auth';

import { navigateToLogin, NoCodeInUrlError, showGoogleSSOAuthErrorFx } from './lib';

import { useNavigateFunctionFx } from '../shared/routing/model';
import { createSafeGate } from '../shared/safe-gate';

export const LoginConfirmSafeGate = createSafeGate<unknown, string>({
    isValid: params => typeof params === 'string',
});

const getCodeFromLocationFx = createEffect<string, { code: string }>(search =>
    pipe(
        new URLSearchParams(search).get('code'),
        O.fromNullable,
        O.map(code => ({ code })),
        O.getOrElseW(() => {
            throw new NoCodeInUrlError();
        }),
    ),
);

const navigateToLoginFx = attach({ effect: useNavigateFunctionFx, mapParams: navigateToLogin });
const showGoogleSSOAuthErrorOnLoginConfirmStepFx = attach({ effect: showGoogleSSOAuthErrorFx });

sample({ source: LoginConfirmSafeGate.validated, target: getCodeFromLocationFx });

sample({ clock: getCodeFromLocationFx.fail, target: navigateToLoginFx });
sample({ clock: getCodeFromLocationFx.doneData, target: googleSSOAuthMutation.start });

sample({
    clock: googleSSOAuthMutation.finished.failure,
    target: showGoogleSSOAuthErrorOnLoginConfirmStepFx,
});

delay({
    source: showGoogleSSOAuthErrorOnLoginConfirmStepFx.finally,
    target: navigateToLoginFx,
    timeout: 2000,
});
