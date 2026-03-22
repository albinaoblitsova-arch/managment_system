import type { FC } from 'react';

import type { SelectProps } from '@mantine/core';
import { Select } from '@mantine/core';

export const OperatorSelect: FC<SelectProps> = props => (
    <Select
        w={110}
        comboboxProps={{ width: 'fit-content', position: 'bottom-start', withinPortal: false }}
        checkIconPosition="right"
        {...props}
    />
);
