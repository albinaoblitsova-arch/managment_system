import type { ComboboxItem } from '@mantine/core';

export const toSearchItem = (item: { id: string | number; name: string }): ComboboxItem => ({
    value: item.id.toString(),
    label: item.name,
});
