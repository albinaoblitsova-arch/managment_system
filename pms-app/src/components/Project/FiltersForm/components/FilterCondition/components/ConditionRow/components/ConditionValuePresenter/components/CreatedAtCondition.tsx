import type { FC } from 'react';

import { Select } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';

import type { OperatorComparison } from '~/api/projects/contracts';

import type { ConditionComparisonCreatedAt } from '~/types/project/ProjectFilters';
import {
    ConditionType,
    ConditionTypeLabels,
    OperatorComparisonOptions,
} from '~/types/project/ProjectFilters';

import { NullableISODateIso } from '~/utils/opaque/iso-date';

type CreatedAtConditionProps = {
    condition: ConditionComparisonCreatedAt;
    onChange: (condition: ConditionComparisonCreatedAt) => void;
};

export const CreatedAtCondition: FC<CreatedAtConditionProps> = ({ condition, onChange }) => (
    <>
        <Select
            w={110}
            comboboxProps={{ width: 'fit-content', position: 'bottom-start', withinPortal: false }}
            checkIconPosition="right"
            data={OperatorComparisonOptions}
            value={condition.operator}
            onChange={(_, option) => {
                onChange({ ...condition, operator: option.value as OperatorComparison });
            }}
        />
        <DatePickerInput
            flex={1}
            popoverProps={{ withinPortal: false }}
            valueFormat="DD.MM.YYYY"
            placeholder={ConditionTypeLabels[ConditionType.CreatedAt]}
            value={NullableISODateIso.from(condition.value)}
            onChange={date => {
                onChange({ ...condition, value: NullableISODateIso.to(date) });
            }}
            miw={204}
            maw={204}
        />
    </>
);
