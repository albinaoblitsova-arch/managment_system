import { useUnit } from 'effector-react';

import { pipe } from 'fp-ts/lib/function';

import { isAfter, isFuture, isSameDay } from 'date-fns';
import { sub } from 'date-fns/fp';

import { useNow } from '~/store/shared/current-date/model';
import { $currentUser } from '~/store/user/model';

import type { ProjectSpace } from '~/api/projects/contracts';
import type { CurrentUser, TimeRecordSchema } from '~/api/user/contracts';

import { GuildPermissions } from '~/types/guild/GuildPermissions';

export enum ProjectUserType {
    MEMBER = 'member',
    ALL = 'all',
}

export const isProjectsList = (space?: ProjectSpace | null) => space?.name === 'Projects';

export const getProjectAvailableUsersType = (isPrivateProject: boolean, isPrivateSpace: boolean) =>
    !isPrivateProject && !isPrivateSpace ? ProjectUserType.ALL : ProjectUserType.MEMBER;

type LogForOthersPermissions = {
    canLogForOthers: boolean;
    canLogForOthersInPast: boolean;
    canLogInPast: boolean;
};

const userCanLogForOthers = (user: CurrentUser | null): LogForOthersPermissions => {
    if (user === null) {
        console.error('User is null');
        return { canLogForOthers: false, canLogForOthersInPast: false, canLogInPast: false };
    }

    if (!('guild' in user) || user.guild === null)
        return { canLogForOthers: false, canLogForOthersInPast: false, canLogInPast: false };

    return {
        canLogForOthers: user.guild.permissions.includes(GuildPermissions.LogTimeInPresentForAll),
        canLogForOthersInPast: user.guild.permissions.includes(
            GuildPermissions.LogTimeInDistantPastForAll,
        ),
        canLogInPast:
            user.guild.permissions.includes(GuildPermissions.LogTimeInDistantPastForSelf) ||
            user.guild.permissions.includes(GuildPermissions.LogTimeInDistantPastForAll),
    };
};

const getEarliestAvailableDateToLog = (date: Date) => pipe(date, sub({ hours: 24 }));

const canLogAtDate = ({
    canLogInPast,
    canLogForOthersInPast,
    currentDate,
    date,
    forCurrentUser,
}: {
    canLogInPast: boolean;
    canLogForOthersInPast: boolean;
    currentDate: Date;
    date: Date;
    forCurrentUser: boolean;
}): boolean => {
    const earliestAvailableDateToLog = getEarliestAvailableDateToLog(currentDate);
    const isEarliestAvailableDateToLog = isSameDay(date, earliestAvailableDateToLog);
    const isAfterEarliestAvailableDateToLog = isAfter(date, earliestAvailableDateToLog);
    const sameOrAfterEarliestAvailableDateToLog =
        isEarliestAvailableDateToLog || isAfterEarliestAvailableDateToLog;
    return (
        ((forCurrentUser ? canLogInPast : canLogForOthersInPast)
            ? true
            : sameOrAfterEarliestAvailableDateToLog) && !isFuture(date)
    );
};

type UserRights = {
    canLogForOthers: boolean;
    canLogAtDate: (date: Date, forCurrentUser: boolean) => boolean;
};

const getUserRights = (currentDate: Date, user: CurrentUser): UserRights => {
    const { canLogForOthers, canLogForOthersInPast, canLogInPast } = userCanLogForOthers(user);
    return {
        canLogForOthers: canLogForOthers || canLogForOthersInPast,
        canLogAtDate: (date: Date, forCurrentUser: boolean) =>
            canLogAtDate({
                canLogInPast,
                canLogForOthersInPast,
                currentDate,
                date,
                forCurrentUser,
            }),
    };
};

export const useCurrentUserRights = () => {
    const { currentUser } = useUnit({ currentUser: $currentUser });
    const { currentTime } = useNow();
    if (currentUser === null)
        return {
            canLogForOthers: false,
            canLogAtDate: () => false,
        };
    return getUserRights(currentTime, currentUser);
};

export const reduceTimeRecords = (records: TimeRecordSchema[]) =>
    records.reduce((seconds, { time_record: { time_in_seconds } }) => seconds + time_in_seconds, 0);

export const formatRecordedTime = (totalSeconds: number): string => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);

    let formattedTime = '';
    if (hours > 0) {
        formattedTime += `${hours}h `;
    }
    if (minutes > 0 || (hours === 0 && minutes === 0)) {
        formattedTime += `${minutes}m`;
    }

    return formattedTime.trim();
};
