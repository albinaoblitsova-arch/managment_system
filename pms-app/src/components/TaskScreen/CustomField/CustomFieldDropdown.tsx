import type { FC, ReactNode } from 'react';
import { useState } from 'react';

import { CheckIcon, Combobox, Group, ScrollArea, useCombobox } from '@mantine/core';

import { CustomFieldType, type CustomFieldViewModel } from '~/types/task/CustomField';

import { StyledComboboxSearch } from '~/styles/StyledComboboxSearch';

type EnhancedCustomFieldDropdownProps = {
    field: CustomFieldViewModel;
    value: string;
    placeholder?: string;
    onChange: (value: string) => void;
    children: (args: { toggleDropdown: () => void }) => ReactNode;
};

export const EnhancedCustomFieldDropdown: FC<EnhancedCustomFieldDropdownProps> = ({
    field,
    onChange,
    children,
    value,
    placeholder = 'Поиск',
}) => {
    const [search, setSearch] = useState('');

    const combobox = useCombobox({
        onDropdownClose: () => {
            combobox.resetSelectedOption();
            combobox.focusTarget();
            setSearch('');
        },
        onDropdownOpen: () => {
            combobox.focusSearchInput();
        },
    });

    if (field.type !== CustomFieldType.Dropdown) {
        console.error('EnhancedCustomFieldDropdown received non-Dropdown field type');
        return null;
    }

    const options = field.options as Array<{ label: string; value: string }>;

    const filteredOptions = options
        .filter(option => option.label.toLowerCase().includes(search.toLowerCase()))
        .map(option => (
            <Combobox.Option
                key={option.value}
                value={option.value}
                active={option.value === value}
            >
                <Group gap="xs">
                    <span style={{ flex: 1 }}>{option.label}</span>
                    {option.value === value && <CheckIcon size={12} />}
                </Group>
            </Combobox.Option>
        ));

    return (
        <Combobox
            width={300}
            store={combobox}
            position="bottom-start"
            onOptionSubmit={newValue => {
                onChange(newValue);
                combobox.closeDropdown();
            }}
        >
            <Combobox.Target>
                {children({ toggleDropdown: combobox.toggleDropdown })}
            </Combobox.Target>
            <Combobox.Dropdown>
                <StyledComboboxSearch
                    value={search}
                    onChange={event => {
                        setSearch(event.currentTarget.value);
                    }}
                    placeholder={placeholder}
                />
                <Combobox.Options>
                    <ScrollArea.Autosize type="scroll" mah={250}>
                        {filteredOptions.length > 0 ? (
                            filteredOptions
                        ) : (
                            <Combobox.Empty>Nothing found</Combobox.Empty>
                        )}
                    </ScrollArea.Autosize>
                </Combobox.Options>
            </Combobox.Dropdown>
        </Combobox>
    );
};
