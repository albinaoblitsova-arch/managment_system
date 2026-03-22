import type { FC } from 'react';
import { useEffect, useId, useRef } from 'react';

import { ActionIcon, Tooltip } from '@mantine/core';

import { useUnit } from 'effector-react';

import { animated, useSpring } from '@react-spring/web';
import { IconMenu, IconX } from '@tabler/icons-react';
import { useLocation, useMatch } from 'react-router-dom';
import Metabase from 'simple-icons/icons/metabase.svg?react';
import { styled } from 'styled-components';

import { $currentUser } from '~/store/user/model';

import type { ShortUserInfo } from '~/api/user/contracts';

import { metaModifiedKeyLabel } from '~/utils/keyboard';
import { makeMyWeekWorkLink } from '~/utils/metabase';

import { TimeProgress } from '~/components/shared/Sidebar/TimeProgress/TimeProgress';

import { vwSmallDown, vwSmallUp } from '~/styles/lib';

import { SidebarHeader } from './Header';
import { Navigation } from './Navigation';
import { SidebarTree } from './SidebarTree';
import { sidebarSpringConfig } from './utils';

import ChevronRightIcon from '~/assets/icons/chevron-right.svg?react';

const sidebarWidthExpanded = 320;
const sidebarWidthCollapsed = 64;
const sidebarPadding = 12;

const AnimatedSidebarWrapper = styled(animated.aside)`
    display: flex;
    flex-direction: column;
    height: 100%;
    box-sizing: border-box;
    background-color: #f7f7f5;
    overflow: hidden;

    ${vwSmallDown} {
        position: fixed;
        top: 0;
        left: 0;
        transform: translateX(-100%);
        z-index: calc(var(--mantine-z-index-modal) - 1);
        transition: transform 0.3s ease-in-out;
        /* stylelint-disable-next-line declaration-no-important -- intentionally */
        width: 100% !important;
    }
`;

const FixedContent = styled.div<{ $isCollapsed: boolean }>`
    width: 100%;
    padding: 24px ${sidebarPadding}px ${sidebarPadding}px;
    border-bottom: 1px solid #e9ecef;
    margin-bottom: -1px;
    display: flex;
    flex-direction: column;
    gap: 12px;
    transition: border-color 0.2s cubic-bezier(0.4, 0, 0.2, 1);

    ${props =>
        props.$isCollapsed &&
        `
        ${vwSmallUp} {
            border-color: transparent;
        }
    `}

    > * {
        width: 100%;
    }
`;

const AnimatedScrollableContent = styled(animated.div)`
    flex-grow: 1;
    overflow: auto;
    min-height: 0;
    padding: 8px ${sidebarPadding}px ${sidebarPadding}px;
    width: 100%;

    ${vwSmallDown} {
        /* stylelint-disable-next-line declaration-no-important -- intentionally */
        transform: unset !important;
        /* stylelint-disable-next-line declaration-no-important -- intentionally */
        opacity: 1 !important;
        padding-block-end: 3.5em;
    }
`;

const SidebarContainer = styled.div`
    position: relative;
    display: flex;
    flex-flow: column;

    ${vwSmallDown} {
        width: 0;
    }
`;

const CollapseButton = styled.button`
    position: absolute;
    right: -12px;
    top: 40px;
    transform: translateY(-50%);
    background: #ffffff;
    border: 1px solid #e9ecef;
    cursor: pointer;
    padding: 2px;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
    box-sizing: border-box;
    border-radius: 50%;
    z-index: 1;
    transition: background-color 0.2s ease;

    &:hover {
        background-color: #ededeb;
    }

    ${vwSmallDown} {
        display: none;
    }
`;

const RevealButtonPosition = styled.div`
    position: fixed;
    bottom: env(safe-area-inset-bottom, 0);
    right: 0;
    padding: 0.5em;
    z-index: calc(var(--mantine-z-index-modal) - 1);

    ${vwSmallUp} {
        display: none;
    }
`;

const iconStyle = `
    transform: rotate(0deg) scaleY(1);
    opacity: 1;
    transition-property: transform, opacity;
    transition-duration: 0.2s;
    grid-row: 1;
    grid-column: 1;
`;

const RevealOpenIcon = styled(IconMenu)`
    ${iconStyle}
`;
const RevealCloseIcon = styled(IconX)`
    ${iconStyle}
`;

const transformedIconStyle = `
    transform: rotate(-90deg) scaleY(0);
    opacity: 0;
`;

const RevealInput = styled.input`
    position: absolute;
    visibility: hidden;

    &:checked {
        ~ ${AnimatedSidebarWrapper} {
            ${vwSmallDown} {
                transform: translateX(0);
            }
        }

        ~ ${RevealButtonPosition} {
            ${RevealOpenIcon} {
                ${transformedIconStyle}
            }
        }
    }

    &:not(:checked) {
        ~ ${RevealButtonPosition} {
            ${RevealCloseIcon} {
                ${transformedIconStyle}
            }
        }
    }
`;

const AnimatedCollapseIconWrapper = styled(animated.div)`
    width: 16px;
    height: 16px;
    display: flex;
    align-items: center;
    justify-content: center;

    svg {
        width: 18px;
        height: 18px;
        color: #868e96;
    }
`;

const TimeProgressRow = styled.div`
    display: flex;
    align-items: stretch;
    gap: 0.5em;
`;

const TimeProgressContainer = styled.div`
    flex-grow: 1;
`;

const MetabaseIcon = styled(Metabase)`
    width: 1em;
    height: 1em;
`;

const MetabaseLink = styled.a`
    padding: 0.5em;
`;

const delay = 200;

export const Sidebar: FC<{
    user: ShortUserInfo;
    onOpenSearch: () => void;
    isCollapsed: boolean;
    onToggle: () => void;
}> = ({ onOpenSearch, isCollapsed, onToggle }) => {
    const location = useLocation();
    const projectMatch = useMatch('/projects/:id');
    const currentProjectId = projectMatch?.params.id ?? null;

    const currentUser = useUnit($currentUser);

    const hotkeyLabel = metaModifiedKeyLabel('\\');

    const sidebarSpring = useSpring({
        width: isCollapsed ? sidebarWidthCollapsed : sidebarWidthExpanded,
        delay: isCollapsed ? delay : 0,
        config: sidebarSpringConfig,
    });

    const contentSpring = useSpring({
        opacity: isCollapsed ? 0 : 1,
        transform: isCollapsed ? 'translateY(-20px)' : 'translateY(0px)',
        delay: isCollapsed ? 0 : delay,
        config: sidebarSpringConfig,
    });

    const rotateSpring = useSpring({
        transform: isCollapsed ? 'rotate(0deg)' : 'rotate(180deg)',
        config: sidebarSpringConfig,
    });

    const revealId = useId();

    const revealInputRef = useRef<HTMLInputElement | null>(null);

    useEffect(() => {
        const { current } = revealInputRef;
        if (current === null) return;
        current.checked = false;
    }, [/* effect dep */ location]);

    return (
        <SidebarContainer>
            <RevealInput type="checkbox" id={revealId} ref={revealInputRef} />
            <AnimatedSidebarWrapper style={sidebarSpring}>
                <FixedContent $isCollapsed={isCollapsed}>
                    <SidebarHeader />
                    <TimeProgressRow>
                        <TimeProgressContainer>
                            <TimeProgress />
                        </TimeProgressContainer>
                        {currentUser !== null && (
                            <MetabaseLink
                                title="Metabase"
                                href={makeMyWeekWorkLink(currentUser.name)}
                                target="_blank"
                            >
                                <MetabaseIcon />
                            </MetabaseLink>
                        )}
                    </TimeProgressRow>
                    <Navigation
                        isCollapsed={isCollapsed}
                        currentPath={location.pathname}
                        onOpenSearch={onOpenSearch}
                    />
                </FixedContent>
                <AnimatedScrollableContent style={contentSpring}>
                    <SidebarTree currentProjectId={currentProjectId} isCollapsed={isCollapsed} />
                </AnimatedScrollableContent>
            </AnimatedSidebarWrapper>
            <RevealButtonPosition>
                <ActionIcon
                    styles={{ icon: { display: 'grid' } }}
                    size={42}
                    component="label"
                    htmlFor={revealId}
                    variant="default"
                >
                    <RevealOpenIcon size={24} />
                    <RevealCloseIcon size={24} />
                </ActionIcon>
            </RevealButtonPosition>
            <Tooltip
                label={`${isCollapsed ? 'Развернуть' : 'Свернуть'} (${hotkeyLabel})`}
                position="right"
                offset={8}
            >
                <CollapseButton
                    onClick={onToggle}
                    aria-label={isCollapsed ? 'Развернуть сайдбар' : 'Свернуть сайдбар'}
                >
                    <AnimatedCollapseIconWrapper style={rotateSpring}>
                        <ChevronRightIcon />
                    </AnimatedCollapseIconWrapper>
                </CollapseButton>
            </Tooltip>
        </SidebarContainer>
    );
};
