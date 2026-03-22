import type { FC } from 'react';

import { Flex, Input, InputBase } from '@mantine/core';

import { useStoreMap } from 'effector-react';

import { $projectInfo } from '~/store/project/info';

import type { OperatorSet } from '~/api/projects/contracts';

import type { ConditionSetStatus } from '~/types/project/ProjectFilters';
import { OperatorSetOptions } from '~/types/project/ProjectFilters';

import { StatusCombobox } from '~/components/StatusCombobox';
import { TaskIconNew } from '~/components/TaskIcon';

import { OperatorSelect } from './OperatorSelect';

type StatusConditionProps = {
    condition: ConditionSetStatus;
    onChange: (condition: ConditionSetStatus) => void;
};

export const StatusCondition: FC<StatusConditionProps> = ({ condition, onChange }) => {
    const allowedStatuses = useStoreMap(
        $projectInfo,
        ({ allowedTaskStatuses }) => allowedTaskStatuses,
    );

    const currentValue = allowedStatuses.filter(status => condition.value.includes(status.name));

    return (
        <>
            <OperatorSelect
                data={OperatorSetOptions}
                value={condition.operator}
                onChange={(_, option) => {
                    onChange({ ...condition, operator: option.value as OperatorSet });
                }}
            />
            <StatusCombobox
                withinPortal={false}
                singleChoice={false}
                value={currentValue}
                allowedStatuses={allowedStatuses}
                onChange={statuses => {
                    onChange({ ...condition, value: statuses.map(status => status.name) });
                }}
            >
                {({ toggleDropdown }) => (
                    <InputBase
                        role="button"
                        component="button"
                        pointer
                        onClick={toggleDropdown}
                        flex={1}
                        miw={204}
                        maw={204}
                    >
                        {condition.value.length === 0 ? (
                            <Input.Placeholder>Выберите статус</Input.Placeholder>
                        ) : (
                            <Flex align="center">
                                {currentValue.map(status => (
                                    <TaskIconNew key={status.name} status={status} />
                                ))}
                            </Flex>
                        )}
                    </InputBase>
                )}
            </StatusCombobox>
        </>
    );
};
