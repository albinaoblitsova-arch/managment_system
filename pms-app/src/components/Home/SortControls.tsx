import type { FC, MouseEvent } from 'react';

import { Button, Combobox, Group, Menu, Tooltip, useCombobox } from '@mantine/core';

import { useStoreMap, useUnit } from 'effector-react';

import {
    IconCheck,
    IconChevronDown,
    IconSortAscending,
    IconSortDescending,
} from '@tabler/icons-react';

import { getGroupSettings } from '~/store/home/lib/grouping';
import type { SectionSortSettings, SortMode } from '~/store/home/lib/shared';
import type { UserHomeModel } from '~/store/home/model/factory';

import { comboboxStyles } from '~/styles/shared';

const SORT_OPTIONS = [
    { value: 'time', label: 'Срок' },
    { value: 'status', label: 'Статус' },
    { value: 'estimate', label: 'Эстимейт' },
    { value: 'spent', label: 'Факт. время' },
    { value: 'manual', label: 'Мой порядок' },
] as const;

type SortControlsProps = {
    sectionId: string;
    groupTitle: string;
    onComboboxStateChange?: (isOpen: boolean) => void;
    home: UserHomeModel;
};

export const SortControls: FC<SortControlsProps> = ({
    sectionId,
    groupTitle,
    onComboboxStateChange,
    home,
}) => {
    const { updateOrderMap } = useUnit({
        updateOrderMap: home.tasksOrderSettingsUpdated,
    });

    const currentSettings = useStoreMap({
        store: home.$tasksOrder,
        keys: [sectionId, groupTitle],
        fn: orderMap => getGroupSettings(orderMap.groupSettings, sectionId, groupTitle),
    });
    const combobox = useCombobox({
        onDropdownClose: () => {
            combobox.resetSelectedOption();
            onComboboxStateChange?.(false);
        },
        onDropdownOpen: () => {
            onComboboxStateChange?.(true);
        },
    });

    const currentLabel = SORT_OPTIONS.find(opt => opt.value === currentSettings.displayMode)?.label;

    const updateSettings = (settings: SectionSortSettings) => {
        updateOrderMap({
            sectionId,
            groupTitle,
            settings,
        });
    };

    const handleSortChange = (value: string) => {
        updateSettings({
            ...currentSettings,
            displayMode: value as SortMode,
            direction: value === 'manual' ? 'asc' : currentSettings.direction,
        });
        combobox.closeDropdown();
    };

    const toggleDirection = (e: MouseEvent) => {
        e.stopPropagation();
        if (currentSettings.displayMode === 'manual') return;

        updateSettings({
            ...currentSettings,
            direction: currentSettings.direction === 'asc' ? 'desc' : 'asc',
        });
    };

    const renderSortIcon = () => {
        if (currentSettings.displayMode === 'manual') {
            return (
                <IconChevronDown
                    size={16}
                    style={{
                        display: 'block',
                        color: 'inherit',
                        transform: combobox.dropdownOpened ? 'rotate(180deg)' : 'rotate(0)',
                        transition: 'transform 200ms ease',
                    }}
                />
            );
        }

        return (
            <Tooltip
                label={currentSettings.direction === 'asc' ? 'По возрастанию' : 'По убыванию'}
                position="top-end"
                offset={8}
                withArrow
                transitionProps={{
                    transition: 'fade',
                    duration: 200,
                }}
            >
                {/* eslint-disable-next-line jsx-a11y/interactive-supports-focus,jsx-a11y/click-events-have-key-events */}
                <div
                    role="button"
                    onClick={toggleDirection}
                    style={{
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'inherit',
                    }}
                >
                    {currentSettings.direction === 'asc' ? (
                        <IconSortAscending size={16} />
                    ) : (
                        <IconSortDescending size={16} />
                    )}
                </div>
            </Tooltip>
        );
    };

    return (
        <Menu>
            <Group gap="xs" h="100%">
                <Combobox
                    store={combobox}
                    onOptionSubmit={handleSortChange}
                    width="max-content"
                    resetSelectionOnOptionHover
                    position="bottom-end"
                    transitionProps={{
                        transition: 'fade-down',
                        duration: 200,
                    }}
                    styles={(...args) => ({
                        ...comboboxStyles(...args),
                        target: {
                            height: '100%',
                        },
                    })}
                >
                    <Combobox.Target>
                        <Button
                            onClick={() => {
                                combobox.toggleDropdown();
                            }}
                            variant="transparent"
                            color="gray"
                            size="compact-sm"
                            px={0}
                            h="100%"
                            styles={theme => ({
                                root: {
                                    '--button-bg': 'transparent',
                                    '--button-hover': 'transparent',
                                    '--button-color': theme.colors.gray[6],
                                    '--button-hover-color': theme.colors.gray[9],
                                    '--button-bd': 'none',
                                    '--button-hover-bd': 'none',
                                    'fontWeight': 400,
                                    'height': '100%',
                                    'color': combobox.dropdownOpened
                                        ? theme.colors.gray[9]
                                        : undefined,
                                    '& svg': {
                                        color: 'inherit',
                                    },
                                    '&:hover': {
                                        'color': theme.colors.gray[9],
                                        '& svg': {
                                            color: 'inherit',
                                        },
                                    },
                                },
                                inner: {
                                    justifyContent: 'flex-start',
                                    height: '100%',
                                },
                            })}
                        >
                            <Group gap={4} wrap="nowrap">
                                {currentLabel}
                                {renderSortIcon()}
                            </Group>
                        </Button>
                    </Combobox.Target>

                    <Combobox.Dropdown>
                        <Combobox.Options>
                            <Combobox.Group label="Сортировка">
                                {SORT_OPTIONS.map(option => (
                                    <Combobox.Option key={option.value} value={option.value}>
                                        <Group justify="space-between" gap={16} w="100%">
                                            <span>{option.label}</span>
                                            {option.value === currentSettings.displayMode && (
                                                <IconCheck
                                                    size={18}
                                                    style={{ color: 'var(--mantine-color-gray-9)' }}
                                                />
                                            )}
                                        </Group>
                                    </Combobox.Option>
                                ))}
                            </Combobox.Group>
                        </Combobox.Options>
                    </Combobox.Dropdown>
                </Combobox>
            </Group>
        </Menu>
    );
};
