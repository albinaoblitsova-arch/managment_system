import type { FC } from 'react';

import { Avatar, Combobox, Loader, Text, UnstyledButton, useCombobox } from '@mantine/core';

import { useUnit } from 'effector-react';

import { IconChevronDown, IconSearch } from '@tabler/icons-react';
import clsx from 'clsx';

import { model as userModel } from '~/store/other-user';
import { $currentUser } from '~/store/user/model';

import { GuildName } from '~/components/shared/GuildName/GuildName';
import { UserName } from '~/components/shared/UserName/UserName';

import styles from './home-drawer-user.module.scss';

/**  @public */
export type UserProps = {
    className?: string;
};

export const User: FC<UserProps> = ({ className }) => {
    const {
        users,
        selectedUser,
        currentUser,
        onSelectedUserIdChange,
        userNameQuery,
        onUserNameQueryChange,
        notFoundMessage,
        isUsersPending,
    } = useUnit({
        users: userModel.$users,

        selectedUser: userModel.$selectedUser,
        currentUser: $currentUser,

        onSelectedUserIdChange: userModel.selectedUserId.change,

        userNameQuery: userModel.userNameQuery.$value,
        onUserNameQueryChange: userModel.userNameQuery.change,

        notFoundMessage: userModel.$notFoundMessage,
        isUsersPending: userModel.$isUsersPending,
    });

    const combobox = useCombobox({});

    const user = selectedUser ?? currentUser;

    if (!user) return null;

    return (
        <section className={clsx(styles.root, className)}>
            <Avatar
                className={styles.avatar}
                color="initials"
                variant="filled"
                name={user.name}
                size={36}
                src={user.avatarUrl}
            />

            <Combobox
                store={combobox}
                position="bottom-start"
                onOptionSubmit={value => {
                    onSelectedUserIdChange(value);
                    combobox.closeDropdown();
                }}
                withinPortal={false}
            >
                <Combobox.Target>
                    <UnstyledButton
                        className={styles.name}
                        onClick={() => {
                            combobox.toggleDropdown();
                        }}
                    >
                        <Text fw={500} className={styles.nameText}>
                            <UserName {...{ user }} />
                        </Text>
                        <IconChevronDown
                            size={16}
                            className={clsx(
                                styles.chevron,
                                combobox.dropdownOpened && styles.reversed,
                            )}
                        />
                    </UnstyledButton>
                </Combobox.Target>

                <Combobox.Dropdown className={styles.dropdown}>
                    <Combobox.Search
                        value={userNameQuery}
                        placeholder="Поиск..."
                        onChange={event => onUserNameQueryChange(event.target.value)}
                        leftSection={<IconSearch />}
                        rightSection={isUsersPending ? <Loader size="xs" /> : undefined}
                        classNames={{
                            input: styles.searchInput,
                        }}
                    />
                    <Combobox.Options className={styles.options}>
                        {notFoundMessage !== null ? (
                            <Combobox.Empty>{notFoundMessage}</Combobox.Empty>
                        ) : (
                            users.map(({ avatarUrl, id, name }) => (
                                <Combobox.Option key={id} value={id} className={styles.option}>
                                    <Avatar
                                        className={styles.avatar}
                                        color="initials"
                                        variant="filled"
                                        name={name}
                                        size={24}
                                        src={avatarUrl}
                                    />
                                    <Text truncate="end">{name}</Text>
                                </Combobox.Option>
                            ))
                        )}
                    </Combobox.Options>
                </Combobox.Dropdown>
            </Combobox>

            <Text className={styles.guild}>
                <GuildName {...{ user }} paint />
            </Text>
        </section>
    );
};
