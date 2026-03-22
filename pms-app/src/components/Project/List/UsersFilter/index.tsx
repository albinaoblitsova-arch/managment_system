import { forwardRef } from 'react';

import { ActionIcon, HoverCard } from '@mantine/core';

import { IconX } from '@tabler/icons-react';

import styles from './users-filter.module.scss';

import UserGroupIcon from '~/assets/icons/user-group.svg?react';

import { FilterButton } from '../../FilterButton';

type UsersFilterProps = {
    isActive: boolean;
    onToggle: () => void;
    onClear: () => void;
};

export const UsersFilter = forwardRef<HTMLButtonElement, UsersFilterProps>(
    ({ isActive, onToggle, onClear }, ref) => (
        <FilterButton
            className={styles.root}
            ref={ref}
            $active={isActive}
            onClick={onToggle}
            $disablePadding
        >
            <HoverCard
                classNames={{ dropdown: styles.dropdown }}
                position="top-end"
                radius="xl"
                offset={{ mainAxis: -10, crossAxis: 10 }}
            >
                <HoverCard.Target>
                    <div className={styles.inner}>
                        <UserGroupIcon style={{ width: '12px', height: '12px' }} />
                        <span>Исполнители</span>
                    </div>
                </HoverCard.Target>

                {isActive ? (
                    <HoverCard.Dropdown variant="transparent" p={0}>
                        <ActionIcon
                            size="xs"
                            variant="transparent"
                            color="gray"
                            radius="xl"
                            onClick={event => {
                                event.stopPropagation();
                                onClear();
                            }}
                        >
                            <IconX />
                        </ActionIcon>
                    </HoverCard.Dropdown>
                ) : null}
            </HoverCard>
        </FilterButton>
    ),
);
