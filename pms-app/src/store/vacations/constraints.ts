import { createEvent, createStore, sample } from 'effector';

import { $projectListType } from '~/store/project/info';
import { $currentUser } from '~/store/user/model';
import {
    initialVacationTaskConstraints,
    initialVacationTaskConstraintsWithPermissions,
} from '~/store/vacations/lib';

import {
    createGetVacationTaskConstraintsQuery,
    createGetVacationTaskConstraintsWithPermissionsQuery,
} from '~/api/vacations';
import type { GetVacationConstraintsPayloadDTO } from '~/api/vacations/contracts';
import {
    VacationTaskConstraintsDTOToType,
    VacationTaskConstraintsWithPermissionsDTOToType,
} from '~/api/vacations/lib';

import { ListType } from '~/types/project/ListType';
import type { VacationTaskConstraints } from '~/types/vacations/VacationTaskConstraints';

export const getVacationTaskConstraintsWithPermissionsQuery =
    createGetVacationTaskConstraintsWithPermissionsQuery();
export const getVacationTaskConstraintsWithPermissionsEv = createEvent<{
    for_user_id: string | null;
}>();
export const getVacationTaskConstraintsQuery = createGetVacationTaskConstraintsQuery();
export const getVacationTaskConstraintsEv = createEvent<{ for_user_id: string | null }>();

export const $currentUserVacationTaskConstraints = createStore(
    initialVacationTaskConstraintsWithPermissions,
);
export const $userVacationTaskConstraints = createStore(initialVacationTaskConstraints);

sample({
    clock: getVacationTaskConstraintsEv,
    filter: (data): data is GetVacationConstraintsPayloadDTO => data.for_user_id !== null,
    target: getVacationTaskConstraintsQuery.start,
});

sample({
    clock: getVacationTaskConstraintsWithPermissionsEv,
    filter: (data): data is GetVacationConstraintsPayloadDTO => data.for_user_id !== null,
    target: getVacationTaskConstraintsWithPermissionsQuery.start,
});

sample({
    clock: $projectListType,
    source: $currentUser,
    filter: (user, type) => type === ListType.Vacation && user !== null,
    fn: user => ({
        for_user_id: user?.id ?? '',
    }),
    target: getVacationTaskConstraintsWithPermissionsQuery.start,
});

sample({
    clock: getVacationTaskConstraintsWithPermissionsQuery.finished.success,
    fn: ({ result }) => VacationTaskConstraintsWithPermissionsDTOToType(result),
    target: $currentUserVacationTaskConstraints,
});

sample({
    clock: getVacationTaskConstraintsQuery.finished.success,
    fn: ({ result }) => VacationTaskConstraintsDTOToType(result),
    target: $userVacationTaskConstraints,
});

sample({
    clock: $currentUserVacationTaskConstraints,
    fn: (data): VacationTaskConstraints => ({
        daysLeftThisYear: data.daysLeftThisYear,
        daysLeftNextYear: data.daysLeftNextYear,
        ranges: data.ranges,
        user: data.user,
        vacationDaysRemainingInMonthsNextYear: data.vacationDaysRemainingInMonthsNextYear,
        vacationDaysRemainingInMonthsThisYear: data.vacationDaysRemainingInMonthsThisYear,
    }),
    target: $userVacationTaskConstraints,
});
