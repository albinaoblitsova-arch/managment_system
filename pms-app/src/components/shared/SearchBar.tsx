import type { ChangeEvent, FC } from 'react';

import { TextInput } from '@mantine/core';

import { IconSearch } from '@tabler/icons-react';

type SearchBarProps = {
    onChange: (value: string) => void;
    value: string;
};

export const SearchBar: FC<SearchBarProps> = ({ onChange, value }) => {
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const newValue = event.target.value;
        onChange(newValue);
    };

    return (
        <TextInput
            variant="search-bar"
            placeholder="Поиск…"
            leftSection={<IconSearch size={16} />}
            onChange={handleChange}
            value={value}
        />
    );
};
