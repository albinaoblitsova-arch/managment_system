import { attach } from 'effector';

import { getTaskRouteFromLocation } from '~/utils/taskUtils';

import { $location, $querySearchParams, useNavigateFunctionFx } from './model';

export const navigateToTaskFx = attach({
    source: $location,
    mapParams: (taskId: string, location) => ({
        to: getTaskRouteFromLocation({ taskId, location }),
    }),
    effect: useNavigateFunctionFx,
});

export const navigateToSameSourceWithoutTaskIdFx = attach({
    source: { location: $location, querySearchParams: $querySearchParams },
    mapParams: (_, { location, querySearchParams }) => {
        if (!location) return { to: '' };
        const newSearchParams = new URLSearchParams(querySearchParams);
        newSearchParams.delete('taskId');
        const newSearch = newSearchParams.toString();
        return { to: newSearch ? `${location.pathname}?${newSearch}` : location.pathname };
    },
    effect: useNavigateFunctionFx,
});
