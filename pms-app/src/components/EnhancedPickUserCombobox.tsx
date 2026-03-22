import type { FC, ReactElement } from 'react';
import { useCallback, useMemo, useState } from 'react';

import type { ComboboxProps } from '@mantine/core';
import { Combobox, Flex, Loader, ScrollArea, Text, useCombobox } from '@mantine/core';

import { useUnit } from 'effector-react';

import { $currentUser } from '~/store/user/model';

import type { ShortUserInfo } from '~/api/user/contracts';

import { searchPredicate } from '~/utils/searchUtils';

import { StyledComboboxSearch } from '~/styles/StyledComboboxSearch';

import { UserAvatar } from './UserAvatar';

import SearchIcon from '~/assets/icons/search.svg?react';

export type EnhancedPickUserComboboxProps = {
    data: ShortUserInfo[];
    value: ShortUserInfo[];
    position?: ComboboxProps['position'];
    middlewares?: ComboboxProps['middlewares'];
    singleChoice?: boolean;
    maxHeight?: number;
    onChange?: (value: ShortUserInfo[]) => void;
    onDismiss?: (value: ShortUserInfo[]) => void;
    withinPortal?: boolean;
    children: (args: { toggleDropdown: () => void }) => ReactElement;
    disabled?: boolean;
    open?: boolean;
    onOpenChange?: (opened: boolean) => void;
    loading?: boolean;
};

/*
    Этот комбобокс учитывает ситуации, когда в value есть пользователи, которых нет в data.
Решает потенциальную проблему "юзер заасигнен на таск, но таск в приватном проекте из которого этого юзера удалили"
*/
export const EnhancedPickUserCombobox: FC<EnhancedPickUserComboboxProps> = ({
    data,
    value: externalValue,
    singleChoice = false,
    children,
    onChange,
    disabled,
    middlewares,
    onDismiss = null,
    position = 'bottom-start',
    maxHeight = 250,
    withinPortal = true,
    open,
    onOpenChange,
    loading = false,
}) => {
    const [search, setSearch] = useState('');
    const { currentUser } = useUnit({ currentUser: $currentUser });

    const combobox = useCombobox({
        opened: open,
        onDropdownOpen: () => {
            combobox.focusSearchInput();
            onOpenChange?.(true);
        },
        onDropdownClose: () => {
            combobox.resetSelectedOption();
            combobox.focusTarget();
            setSearch('');
            onDismiss?.(externalValue);
            onOpenChange?.(false);
        },
    });

    const { toggleDropdown, closeDropdown } = combobox;

    const users = data.filter(item => item.deactivatedAt === null || externalValue.includes(item));

    const handleValueSelect = useCallback(
        (selectedId: string) => {
            setSearch('');
            const selectedUser =
                users.find(user => user.id.toString() === selectedId) ??
                externalValue.find(user => user.id.toString() === selectedId);

            if (!selectedUser) return;

            if (singleChoice) {
                onChange?.([selectedUser]);
                closeDropdown();
            } else {
                const newValue = externalValue.some(user => user.id.toString() === selectedId)
                    ? externalValue.filter(user => user.id.toString() !== selectedId)
                    : [...externalValue, selectedUser];
                onChange?.(newValue);
            }
        },
        [users, externalValue, singleChoice, onChange, closeDropdown],
    );

    const combinedData = useMemo(() => {
        const dataMap = new Map(users.map(user => [user.id.toString(), user]));
        externalValue.forEach(user => {
            if (!dataMap.has(user.id.toString())) {
                dataMap.set(user.id.toString(), user);
            }
        });
        return Array.from(dataMap.values());
    }, [users, externalValue]);

    const filteredData = useMemo(
        () =>
            search ? combinedData.filter(item => searchPredicate(search, item.name)) : combinedData,
        [combinedData, search],
    );

    const sortedData = useMemo(
        () =>
            [...filteredData].sort((a, b) => {
                const aSelected = externalValue.some(user => user.id === a.id);
                const bSelected = externalValue.some(user => user.id === b.id);
                // Проверка на наличие currentUser перед использованием
                if (currentUser) {
                    if (a.id === currentUser.id) return -1; // "Я" на первое место
                    if (b.id === currentUser.id) return 1; // "Я" на первое место
                }
                if (aSelected && !bSelected) return -1;
                if (!aSelected && bSelected) return 1;
                return 0;
            }),
        [filteredData, externalValue, currentUser],
    ); // currentUser остается в зависимостях

    return (
        <>
            {loading ? (
                <Loader size="xs" />
            ) : (
                <Combobox
                    width="240px"
                    position={position}
                    store={combobox}
                    middlewares={middlewares}
                    onOptionSubmit={handleValueSelect}
                    withinPortal={withinPortal}
                    disabled={disabled}
                >
                    <Combobox.Target>{children({ toggleDropdown })}</Combobox.Target>
                    <Combobox.Dropdown>
                        <StyledComboboxSearch
                            value={search}
                            onChange={event => {
                                setSearch(event.currentTarget.value);
                            }}
                            placeholder="Поиск пользователя"
                            leftSection={<SearchIcon style={{ width: '14px', height: '14px' }} />}
                        />
                        <Combobox.Options>
                            <ScrollArea.Autosize type="scroll" mah={maxHeight} mih={maxHeight}>
                                {sortedData.map(item => {
                                    const isSelected = externalValue.some(
                                        user => user.id === item.id,
                                    );
                                    return (
                                        <Combobox.Option
                                            key={item.id}
                                            value={item.id.toString()}
                                            active={isSelected}
                                        >
                                            <Flex align="center" gap="sm">
                                                <UserAvatar
                                                    active={isSelected}
                                                    src={item.avatarUrl}
                                                    name={item.name}
                                                />
                                                <Text size="xs">
                                                    {item.id === currentUser?.id ? 'Я' : item.name}
                                                </Text>
                                            </Flex>
                                        </Combobox.Option>
                                    );
                                })}
                                {sortedData.length === 0 && (
                                    <Combobox.Empty>Ничего не найдено</Combobox.Empty>
                                )}
                            </ScrollArea.Autosize>
                        </Combobox.Options>
                    </Combobox.Dropdown>
                </Combobox>
            )}
        </>
    );
};
