import { attach, createStore, sample } from 'effector';

import { taskDetailsModel } from '~/store/task-details';
import { userIsLoggedIn } from '~/store/user/lib';
import { $currentUser } from '~/store/user/model';

import { createGetCurrentUserTimeRecordsQuery } from '~/api/user';
import type { UserDailyTimeRecordsSchema } from '~/api/user/contracts';

import { durationToSeconds, getNow, secondsToFormatHHMM, totalWorkHours } from '~/utils/dateUtils';
import { ISODateIso } from '~/utils/opaque/iso-date';
import { reduceTimeRecords } from '~/utils/projectUtils';
import { spaceSeparated } from '~/utils/stringUtils';

export const getCurrentUserTimeRecordsQuery = createGetCurrentUserTimeRecordsQuery();

export const $userTime = createStore<UserDailyTimeRecordsSchema | null>(null);

export const fetchCurrentUserTimeRecordsQueryFx = attach({
    source: $currentUser,
    effect: currentUser => {
        if (currentUser === null) throw new Error('Logged in, but no user info');
        const { id } = currentUser;
        const payload = { date: ISODateIso.to(getNow()), user_id: id };
        getCurrentUserTimeRecordsQuery.start(payload);
    },
});

sample({
    clock: [userIsLoggedIn, taskDetailsModel.actions.timeTracking.refresh],
    source: $currentUser,
    target: fetchCurrentUserTimeRecordsQueryFx,
});

sample({
    clock: getCurrentUserTimeRecordsQuery.finished.success,
    fn: ({ result }) => result,
    target: $userTime,
});

export const $userTimeDisplay = $userTime.map<{
    // percent: 0..100
    progress: number;
    // hours
    totalWorkHours: number;
    // seconds
    totalTimeSpent: number;
    isDailyMinimumReached: boolean;
    /* @example "04:40 / 08:00" */
    totalTimeProgressDisplay: string;
} | null>(userTime => {
    if (userTime === null) return null;
    const totalSeconds = durationToSeconds({ hours: totalWorkHours });
    const totalTimeSpent = userTime.reduce(
        (acc, { time_records }) => acc + reduceTimeRecords(time_records),
        0,
    );
    const progress = Math.min((totalTimeSpent / totalSeconds) * 100, 100);
    return {
        progress,
        totalWorkHours,
        totalTimeSpent,
        isDailyMinimumReached: progress >= 100,
        totalTimeProgressDisplay: spaceSeparated(
            secondsToFormatHHMM(durationToSeconds({ seconds: totalTimeSpent })),
            '/',
            secondsToFormatHHMM(durationToSeconds({ hours: totalWorkHours })),
        ),
    };
});
