import type { FC } from 'react';
import { useEffect } from 'react';

import { Tooltip } from '@mantine/core';

import { useUnit } from 'effector-react';

import { animated, useTransition } from '@react-spring/web';
import { closeSnackbar, enqueueSnackbar } from 'notistack';
import { styled } from 'styled-components';

import {
    $isSidebarCollapsed,
    $isSnowfallEnabled,
    $isSnowfallSeason,
    snowfallEnabledToggled,
} from '~/store/settings/model';

import { SnowfallNotification } from '~/components/SnowfallNotification';

import SnowflakeIcon from '~/assets/icons/snowflake.svg?react';

import { sidebarSpringConfig } from '../Sidebar/utils';

type SnowToggleProps = {
    className?: string;
};
export const SnowToggle: FC<SnowToggleProps> = ({ className }) => {
    const { isSnowfallEnabled, toggleSnowfallEnabled, isSidebarCollapsed, isSnowfallSeason } =
        useUnit({
            isSnowfallEnabled: $isSnowfallEnabled,
            isSnowfallSeason: $isSnowfallSeason,
            toggleSnowfallEnabled: snowfallEnabledToggled,
            isSidebarCollapsed: $isSidebarCollapsed,
        });

    const transition = useTransition(!isSidebarCollapsed, {
        from: { opacity: 0 },
        enter: { opacity: 1 },
        leave: { opacity: 0 },
        config: sidebarSpringConfig,
    });

    useEffect(() => {
        const hasShownNotification = localStorage.getItem('snowfall_notification_shown');

        // TODO ensure this is not needed: now.getTime() >= SNOWFALL_CONFIG.startDate.getTime()
        // start date was 1 dec 2024
        if (isSnowfallSeason && hasShownNotification !== 'true') {
            enqueueSnackbar({
                preventDuplicate: true,
                autoHideDuration: null,
                anchorOrigin: {
                    vertical: 'bottom',
                    horizontal: 'right',
                },
                action: key => (
                    <SnowfallNotification
                        onClose={() => {
                            closeSnackbar(key);
                            localStorage.setItem('snowfall_notification_shown', 'true');
                        }}
                    />
                ),
            });
        }
    }, [isSnowfallSeason]);

    if (!isSnowfallSeason) return null;

    return transition(
        (style, show) =>
            show && (
                <Tooltip label="Сменить погоду" position="left" withArrow offset={8}>
                    <ToggleButton
                        style={style}
                        onClick={toggleSnowfallEnabled}
                        $active={isSnowfallEnabled}
                        className={className}
                        type="button"
                    >
                        <SnowflakeIcon />
                    </ToggleButton>
                </Tooltip>
            ),
    );
};

const ToggleButton = styled(animated.button)<{ $active: boolean }>`
    width: 32px;
    height: 32px;
    border-radius: 8px;
    border: none;
    background: transparent;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    padding: 0;
    margin-left: auto;
    margin-right: 4px;
    position: relative;
    transition: transform 0.2s ease;

    &::after {
        position: absolute;
        opacity: ${props => (props.$active ? 0.5 : 0)};
        transition: opacity 0.3s ease;
        inset: 0;
        border-radius: 8px;
        background: ${props => (props.$active ? 'var(--mantine-color-blue-1)' : 'transparent')};
        content: '';
    }

    &:hover {
        transform: scale(1.05);
    }

    &:active {
        transform: scale(0.95);
    }

    svg {
        transform: ${props => (props.$active ? 'rotate(180deg)' : 'rotate(0)')};
        z-index: 1;
        transition: all 0.3s ease;
        width: 20px;
        height: 20px;
        color: ${props =>
            props.$active ? 'var(--mantine-color-dark-9)' : 'var(--mantine-color-gray-6)'};
    }

    &:hover svg {
        color: var(--mantine-color-dark-9);
    }

    &:active svg {
        color: var(--mantine-color-dark);
    }
`;
