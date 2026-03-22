import type { FC } from 'react';

import { InputBase } from '@mantine/core';

import type { EnhancedPickUserComboboxProps } from '~/components/EnhancedPickUserCombobox';
import { EnhancedPickUserCombobox } from '~/components/EnhancedPickUserCombobox';
import { UserAvatarGroup } from '~/components/UserAvatarGroup';

export const Condition: FC<Omit<EnhancedPickUserComboboxProps, 'children'>> = ({
    value,
    onChange,
    ...props
}) => (
    <EnhancedPickUserCombobox
        withinPortal={false}
        singleChoice={false}
        {...{ value, onChange, ...props }}
    >
        {({ toggleDropdown }) => (
            <InputBase role="button" component="button" pointer onClick={toggleDropdown} flex={1}>
                <UserAvatarGroup users={value} onUserRemoved={onChange} />
            </InputBase>
        )}
    </EnhancedPickUserCombobox>
);
