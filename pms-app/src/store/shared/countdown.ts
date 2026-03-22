import type { EventCallable, Store } from 'effector';
import { createApi, createEvent, createStore, sample } from 'effector';

import { interval } from 'patronum';

type CountdownModel = Readonly<{
    $timeRest: Store<number>;
    $isRunning: Store<boolean>;
    startCountdown: EventCallable<void>;
    stopCountdown: EventCallable<void>;
    finished: EventCallable<void>;
}>;

export const createCountdownModel = (seconds: number): CountdownModel => {
    const $timeRest = createStore(seconds);
    const startCountdown = createEvent();
    const stopCountdown = createEvent();
    const finished = createEvent();

    const { decrease, reset } = createApi($timeRest, {
        decrease: timeRest => timeRest - 1,
        reset: () => seconds,
    });

    const { tick, isRunning } = interval({
        timeout: 1000,
        start: startCountdown,
        stop: stopCountdown,
    });

    sample({
        clock: tick,
        target: decrease,
    });

    sample({
        clock: decrease,
        source: $timeRest,
        filter: timeRest => timeRest <= 0,
        target: stopCountdown,
    });

    sample({
        clock: stopCountdown,
        target: [reset, finished],
    });

    return {
        $timeRest,
        $isRunning: isRunning,
        startCountdown,
        stopCountdown,
        finished,
    };
};
