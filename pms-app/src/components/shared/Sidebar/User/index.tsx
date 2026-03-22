import type { FC } from 'react';
import { useState } from 'react';

import { Avatar, Menu, Text, Tooltip, UnstyledButton } from '@mantine/core';

import { useUnit } from 'effector-react';

import { animated, useSpring } from '@react-spring/web';
import { IconCheck, IconLogout, IconWand } from '@tabler/icons-react';
import { styled } from 'styled-components';

import { logoutStarted } from '~/store/auth/logout';
import {
    $isGuildCustomizationEnabled,
    $isSidebarCollapsed,
    guildCustomizationToggled,
} from '~/store/settings/model';
import { $currentUser, $hasCalendarURL, copyCalendarURL } from '~/store/user/model';

import { GuildName } from '~/components/shared/GuildName/GuildName';
import {
    userHasGuildPaint,
} from '~/components/shared/GuildName/lib';
import { UserName } from '~/components/shared/UserName/UserName';

import { vwSmallDown } from '~/styles/lib';

import styles from './sidebar-user.module.scss';

import { sidebarSpringConfig } from '../utils';

const tooltipLabel = 'Настройки';

const StyledText = styled(Text<'p'>)`
    ${vwSmallDown} {
        /* stylelint-disable-next-line declaration-no-important -- intentionally */
        opacity: 1 !important;
    }
`;
const AnimatedText = animated(StyledText);
const AnimatedRoot = animated(UnstyledButton<'button'>);

const CustomizeGuildNameMenuItem: FC = () => {
    const { onGuildCustomizationToggle, isGuildCustomizationEnabled } = useUnit({
        onGuildCustomizationToggle: guildCustomizationToggled,
        isGuildCustomizationEnabled: $isGuildCustomizationEnabled,
    });

    return (
        <Menu.Item
            rightSection={
                <IconCheck
                    size={14}
                    style={{
                        visibility: isGuildCustomizationEnabled ? undefined : 'hidden',
                    }}
                />
            }
            onClick={onGuildCustomizationToggle}
        >
            Кастомизировать название гильдии
        </Menu.Item>
    );
};

export const SidebarUser: FC = () => {
    const {
        user,
        isCollapsed,
        onLogoutClicked,
        copyUrl,
        hasCalendar,
        isGuildCustomizationEnabled,
    } = useUnit({
        user: $currentUser,
        isCollapsed: $isSidebarCollapsed,
        onLogoutClicked: logoutStarted,
        hasCalendar: $hasCalendarURL,
        copyUrl: copyCalendarURL,
        isGuildCustomizationEnabled: $isGuildCustomizationEnabled,
    });

    const rootSpring = useSpring({
        width: isCollapsed ? '44px' : '100%',
        config: sidebarSpringConfig,
    });
    const contentSpring = useSpring({
        opacity: isCollapsed ? 0 : 1,
        delay: isCollapsed ? 200 : 0,
        config: sidebarSpringConfig,
    });

    const [menuOpened, setMenuOpened] = useState(false);

    if (!user) return null;

    return (
        <Menu
            opened={menuOpened}
            onChange={setMenuOpened}
            position="bottom"
            withArrow
            middlewares={{ flip: { fallbackAxisSideDirection: 'end' } }}
        >
            <Menu.Target>
                <Tooltip label={tooltipLabel} withArrow disabled={menuOpened}>
                    <AnimatedRoot style={rootSpring} p={4} classNames={{ root: styles.root }}>
                        <Avatar
                            className={styles.avatar}
                            color="initials"
                            variant="filled"
                            name={user.name}
                            size={36}
                            src={user.avatarUrl}
                        />
                        <AnimatedText style={contentSpring} fw={500} className={styles.name}>
                            <UserName {...{ user }} />
                        </AnimatedText>
                        <AnimatedText style={contentSpring} className={styles.guild}>
                            <GuildName {...{ user }} paint={isGuildCustomizationEnabled} />
                        </AnimatedText>
                    </AnimatedRoot>
                </Tooltip>
            </Menu.Target>
            <Menu.Dropdown>
                {userHasGuildPaint(user) && (
                    <>
                        <CustomizeGuildNameMenuItem />
                        <Menu.Divider />
                    </>
                )}
                {hasCalendar && (
                    <Menu.Item leftSection={<IconWand size={20} />} onClick={copyUrl}>
                        Скопировать ссылку на календарь
                    </Menu.Item>
                )}
                <Menu.Item
                    color="red"
                    leftSection={<IconLogout size={20} />}
                    onClick={onLogoutClicked}
                >
                    Выйти
                </Menu.Item>
            </Menu.Dropdown>
        </Menu>
    );
};
