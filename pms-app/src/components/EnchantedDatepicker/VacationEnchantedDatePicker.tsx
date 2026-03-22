import type { FC } from 'react';
import { useState } from 'react';

import { useUnit } from 'effector-react';

import {
    $currentUserVacationTaskConstraints,
    $userVacationTaskConstraints,
} from '~/store/vacations/constraints';

import type { VacationDateRangeType } from '~/api/vacations/contracts';

import { getCurrentRangeType } from '~/utils/vacations/ranges';
import {
    changeVacationEndDate,
    changeVacationStartDate,
    getBannedRanges,
} from '~/utils/vacations/vacation-dates-validate';

import type { EnchantedDatePickerProps } from '~/components/EnchantedDatepicker/EnchantedDatePicker';
import { EnchantedDatePicker } from '~/components/EnchantedDatepicker/EnchantedDatePicker';

import type { useDatesRangeWithDrafts } from './dates-range-with-drafts';

export const VacationEnchantedDatePicker: FC<EnchantedDatePickerProps> = props => {
    const {
        currentUserVacationTaskConstraints: { permissions },
        selectedUserVacationTaskConstraints,
        selectedUserVacationTaskConstraints: { ranges },
    } = useUnit({
        currentUserVacationTaskConstraints: $currentUserVacationTaskConstraints,
        selectedUserVacationTaskConstraints: $userVacationTaskConstraints,
    });

    const [needUpdate, setNeedUpdate] = useState(false);

    const bannedRangesTypes: VacationDateRangeType[] = getBannedRanges(permissions);

    const onDatePickerForVacationChange = (
        date: Date | null,
        { activeField, ...range }: ReturnType<typeof useDatesRangeWithDrafts>,
    ) => {
        if (activeField === 'start') {
            const { success } = changeVacationStartDate(
                date,
                range.parsedDueDate,
                range.setParsedDueDate,
                range.setParsedStartDate,
                permissions,
                selectedUserVacationTaskConstraints,
                bannedRangesTypes,
            );
            if (success) {
                setNeedUpdate(true);
            }
        } else {
            const { success } = changeVacationEndDate(
                date,
                range.parsedStartDate,
                range.setParsedDueDate,
                range.setParsedStartDate,
                permissions,
                selectedUserVacationTaskConstraints,
                bannedRangesTypes,
            );
            if (success) {
                setNeedUpdate(true);
            }
        }
    };

    return (
        <EnchantedDatePicker
            {...props}
            excludeDate={date => bannedRangesTypes.includes(getCurrentRangeType(date, ranges))}
            onDatesChange={onDatePickerForVacationChange}
            needDatesUpdate={needUpdate}
            setNeedDatesUpdate={setNeedUpdate}
        />
    );
};
