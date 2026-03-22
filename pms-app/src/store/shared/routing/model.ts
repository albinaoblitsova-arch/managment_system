import { attach, createStore, sample } from 'effector';

import type { Location, NavigateFunction, NavigateOptions, To } from 'react-router-dom';

import { createSafeGate } from '../safe-gate';

type RoutingGateRawParams = {
    navigate: NavigateFunction | undefined;
    location: Location | undefined;
};

type RoutingGateParams = {
    navigate: NavigateFunction;
    location: Location;
};

export type UseNavigateFunctionFxParams = {
    to: To;
    options?: NavigateOptions;
};

export const RoutingGate = createSafeGate<RoutingGateRawParams, RoutingGateParams>({
    isValid: (params): params is RoutingGateParams =>
        params.navigate !== undefined && params.location !== undefined,
});

const $navigateFn = RoutingGate.$state.map(gate => gate?.navigate, { skipVoid: false });
export const $location = RoutingGate.$state.map(gate => gate?.location, { skipVoid: false });

const getQuerySearchParamsFx = attach({
    source: $location,
    effect: location => new URLSearchParams(location?.search),
});

export const $querySearchParams = createStore<URLSearchParams>(new URLSearchParams());

export const useNavigateFunctionFx = attach({
    source: $navigateFn,
    effect: (navigateFn, { to, options }: UseNavigateFunctionFxParams) => navigateFn?.(to, options),
});

export const $isHomePage = $location.map(location => location?.pathname === '/home');
export const $isProjectPage = $location.map(
    location => location?.pathname.startsWith('/projects') ?? false,
);

sample({
    clock: $location,
    target: getQuerySearchParamsFx,
});

sample({
    clock: getQuerySearchParamsFx.doneData,
    target: $querySearchParams,
});
