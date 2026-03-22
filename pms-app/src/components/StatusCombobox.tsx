import type { ReactElement } from 'react';
import { forwardRef, useCallback } from 'react';

import { Combobox, Flex, Text, useCombobox } from '@mantine/core';

import { IconCheck } from '@tabler/icons-react';
import { styled } from 'styled-components';

import type { TaskStatusNew } from '~/types/task/TaskStatus';

import { getStringStatusText } from '~/utils/taskStatusUtils';

import { TaskIconNew } from '~/components/TaskIcon';

import { comboboxStyles } from '~/styles/shared';

type StatusComboboxProps = {
    value: TaskStatusNew[];
    allowedStatuses: TaskStatusNew[];
    singleChoice?: boolean;
    withinPortal?: boolean;
    onChange: (value: TaskStatusNew[]) => void;
    children: (args: { toggleDropdown: () => void }) => ReactElement;
    disabled?: boolean;
};

export const StatusCombobox = forwardRef<HTMLDivElement, StatusComboboxProps>(
    (
        {
            value,
            allowedStatuses,
            onChange,
            children,
            withinPortal = true,
            singleChoice = true,
            disabled = false,
        },
        ref,
    ) => {
        const combobox = useCombobox({
            onDropdownClose: () => {
                combobox.resetSelectedOption();
            },
            onDropdownOpen: eventSource => {
                if (eventSource === 'keyboard') {
                    combobox.selectActiveOption();
                } else {
                    combobox.updateSelectedOptionIndex('active');
                }
            },
        });

        const handleValueSelect = useCallback(
            (statusName: string) => {
                const selectedUser =
                    allowedStatuses.find(({ name }) => name === statusName) ??
                    value.find(status => status.name === statusName);

                if (!selectedUser) return;

                if (singleChoice) {
                    onChange([selectedUser]);
                } else {
                    const newValue = value.some(status => status.name === statusName)
                        ? value.filter(status => status.name !== statusName)
                        : [...value, selectedUser];
                    onChange(newValue);
                }

                combobox.closeDropdown();
            },
            [singleChoice, onChange, value, allowedStatuses, combobox],
        );

        return (
            <Combobox
                store={combobox}
                width="300px"
                size="xs"
                position="bottom-start"
                resetSelectionOnOptionHover
                withinPortal={withinPortal}
                onOptionSubmit={handleValueSelect}
                styles={comboboxStyles}
                disabled={disabled}
            >
                <Combobox.Target ref={ref}>
                    {children({ toggleDropdown: combobox.toggleDropdown })}
                </Combobox.Target>
                <StatusComboboxDropdown>
                    {allowedStatuses.map(status => {
                        const isActive = value.some(s => s.name === status.name);
                        return (
                            <Combobox.Option
                                key={status.name}
                                value={status.name}
                                active={isActive}
                            >
                                <Flex align="center" gap="xs">
                                    <TaskIconNew status={status} />
                                    <Text size="xs" flex={1}>
                                        {getStringStatusText(status.name)}
                                    </Text>
                                    {isActive ? (
                                        <IconCheck
                                            size={18}
                                            style={{
                                                color: 'var(--mantine-color-gray-9)',
                                            }}
                                        />
                                    ) : null}
                                </Flex>
                            </Combobox.Option>
                        );
                    })}
                </StatusComboboxDropdown>
            </Combobox>
        );
    },
);

const StatusComboboxDropdown = styled(Combobox.Dropdown)`
    overflow-y: auto;
    max-height: 35vh;
`;
