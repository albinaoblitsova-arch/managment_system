import { createEffect, createStore, sample } from 'effector';
import { useUnit } from 'effector-react';

import { interval } from 'patronum';

import { durationToMilliseconds, getNow } from '~/utils/dateUtils';

import { appStarted } from '../app-started';

export const $currentDate = createStore(getNow());

const getCurrentDateFx = createEffect(() => getNow());
const timer = interval({
    timeout: durationToMilliseconds({ minutes: 1 }),
    start: appStarted,
    leading: true,
});

sample({ clock: timer.tick, target: getCurrentDateFx });
sample({ clock: getCurrentDateFx.doneData, target: $currentDate });

export const useNow = () => {
    const currentTime = useUnit($currentDate);
    return { currentTime };
};
