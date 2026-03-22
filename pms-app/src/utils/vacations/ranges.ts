import { VacationDateRangeType } from '~/api/vacations/contracts';

import type { VacationDateRange } from '~/types/vacations/VacationTaskConstraints';

import { ISODateIso } from '~/utils/opaque/iso-date';

export const getCurrentRangeType = (date: Date, ranges: VacationDateRange[]) => {
    const currentRange = ranges.find(
        item => item.startDate <= ISODateIso.to(date) && item.endDate >= ISODateIso.to(date),
    );
    return currentRange?.type ?? VacationDateRangeType.Allowed;
};
