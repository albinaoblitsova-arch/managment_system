import type { FC } from 'react';
import { useCallback, useEffect, useState } from 'react';

import { Popover, Select } from '@mantine/core';
import type { DateValue } from '@mantine/dates';
import { DatePicker } from '@mantine/dates';

import type { OperatorComparison } from '~/api/projects/contracts';

import type { ConditionComparisonDeadline } from '~/types/project/ProjectFilters';
import {
    ConditionType,
    ConditionTypeLabels,
    OperatorComparisonOptions,
} from '~/types/project/ProjectFilters';

import { enter } from '~/utils/keyboard';
import type { ISODate } from '~/utils/opaque/iso-date';
import { ISODateIso, NullableISODateIso } from '~/utils/opaque/iso-date';

import { DateInput } from '~/components/shared/DateInput';

type DeadlineConditionProps = {
    condition: ConditionComparisonDeadline;
    onChange: (condition: ConditionComparisonDeadline) => void;
};

export const DeadlineCondition: FC<DeadlineConditionProps> = ({ condition, onChange }) => {
    const [draft, setDraft] = useState<Date | null>(
        condition.value ? ISODateIso.from(condition.value) : null,
    );

    useEffect(() => {
        setDraft(condition.value ? ISODateIso.from(condition.value) : null);
    }, [condition.value]);

    const onDateChange = useCallback(
        (value: ISODate | null) => {
            onChange({ ...condition, value });
        },
        [condition, onChange],
    );

    const handleDraftSubmit = useCallback(() => {
        onDateChange(NullableISODateIso.to(draft));
    }, [draft, onDateChange]);

    const handleDateChange = useCallback(
        (value: DateValue) => {
            onDateChange(NullableISODateIso.to(value));
        },
        [onDateChange],
    );

    return (
        <>
            <Select
                w={110}
                comboboxProps={{
                    width: 'fit-content',
                    position: 'bottom-start',
                    withinPortal: false,
                }}
                checkIconPosition="right"
                data={OperatorComparisonOptions}
                value={condition.operator}
                onChange={(_, option) => {
                    onChange({ ...condition, operator: option.value as OperatorComparison });
                }}
            />
            <Popover withinPortal={false}>
                <Popover.Target>
                    <DateInput
                        placeholder={ConditionTypeLabels[ConditionType.Deadline]}
                        flex={1}
                        value={draft === null ? '' : ISODateIso.to(draft)}
                        onInput={({ currentTarget: { valueAsDate } }) => {
                            setDraft(valueAsDate);
                        }}
                        onBlur={handleDraftSubmit}
                        onKeyDown={enter(handleDraftSubmit)}
                        miw={204}
                        maw={204}
                    />
                </Popover.Target>
                <Popover.Dropdown>
                    <DatePicker
                        value={NullableISODateIso.from(condition.value)}
                        onChange={handleDateChange}
                    />
                </Popover.Dropdown>
            </Popover>
        </>
    );
};
