import { sample } from 'effector';
import { createGate } from 'effector-react';

import { getProjectsQuery } from '~/api/projects';
import { getUsersQuery } from '~/api/user';

export const PrivateRouteGate = createGate();

export const $users = getUsersQuery.$data;

sample({
    clock: PrivateRouteGate.open,
    target: [getProjectsQuery.start, getUsersQuery.start],
});
