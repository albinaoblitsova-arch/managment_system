import type { FC } from 'react';

import { Tooltip } from '@mantine/core';

import { animated, useSpring } from '@react-spring/web';
import { Link } from 'react-router-dom';
import { styled } from 'styled-components';

import { metaModifiedKeyLabel } from '~/utils/keyboard';

import { vwSmallDown } from '~/styles/lib';

import { sidebarSpringConfig } from './utils';

import ClipboardIcon from '~/assets/icons/clipboard.svg?react';
import FeipIndexIcon from '~/assets/icons/feip-index.svg?react';
import SearchIcon from '~/assets/icons/search.svg?react';

const Nav = styled.nav<{ $isCollapsed: boolean }>`
    display: flex;
    flex-direction: column;
    gap: 4px;
    font:
        400 14px/1 Inter,
        sans-serif;
    position: relative;
`;

const NavItemWrapper = styled.div`
    display: flex;
    width: 100%;
    justify-content: flex-start;
`;

const NavItem = styled.a<{ $active?: boolean; $isCollapsed: boolean }>`
    border-radius: 8px;
    background-color: ${({ $active = false }) => ($active ? '#EDEDEB' : 'transparent')};
    display: flex;
    align-items: center;
    gap: var(--mantine-spacing-xs);
    padding: 8px;
    width: 100%;
    height: 40px;
    color: #212529;
    text-decoration: none;
    cursor: pointer;
    overflow: hidden;

    &:hover {
        background-color: #ededeb;
    }

    &:active {
        background-color: #e8e8e4;
    }
`;

const NavIcon = styled.div`
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    transform-origin: center;

    svg {
        width: 24px;
        height: 24px;
    }
`;

const AnimatedNavLabel = animated(styled.span<{ $isCollapsed: boolean }>`
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex: 1;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    ${vwSmallDown} {
        /* stylelint-disable-next-line declaration-no-important -- intentionally */
        opacity: 1 !important;
    }
`);

const HotkeyHint = styled.span`
    margin-left: auto;
    color: #868e96;
    font-size: 12px;
    padding: 2px 6px;
    background: #ededeb;
    border-radius: 4px;
`;

const delay = 200;

const ConfiguredTooltip = Tooltip.withProps({
    position: 'right',
    offset: 8,
    middlewares: { flip: { fallbackPlacements: ['bottom-start'] } },
    multiline: true,
});

export const Navigation: FC<{
    isCollapsed: boolean;
    currentPath: string;
    onOpenSearch: () => void;
}> = ({ isCollapsed, currentPath, onOpenSearch }) => {
    const hotkeyLabel = metaModifiedKeyLabel('K');

    const labelSpring = useSpring({
        opacity: isCollapsed ? 0 : 1,
        delay: isCollapsed ? delay : 0,
        config: sidebarSpringConfig,
    });

    return (
        <Nav $isCollapsed={isCollapsed}>
            <ConfiguredTooltip label="Мои задачи" disabled={!isCollapsed}>
                <NavItemWrapper>
                    <NavItem
                        as={Link}
                        to="/home"
                        $active={currentPath === '/home'}
                        $isCollapsed={isCollapsed}
                        data-collapsed={isCollapsed}
                    >
                        <NavIcon>
                            <ClipboardIcon />
                        </NavIcon>
                        <AnimatedNavLabel style={labelSpring} $isCollapsed={isCollapsed}>
                            Мои задачи
                        </AnimatedNavLabel>
                    </NavItem>
                </NavItemWrapper>
            </ConfiguredTooltip>

            <ConfiguredTooltip
                label={
                    <>
                        Поиск <HotkeyHint>{hotkeyLabel}</HotkeyHint>
                    </>
                }
                disabled={!isCollapsed}
            >
                <NavItemWrapper>
                    <NavItem as="div" onClick={onOpenSearch} $isCollapsed={isCollapsed}>
                        <NavIcon>
                            <SearchIcon />
                        </NavIcon>
                        <AnimatedNavLabel style={labelSpring} $isCollapsed={isCollapsed}>
                            Поиск
                            <HotkeyHint>{hotkeyLabel}</HotkeyHint>
                        </AnimatedNavLabel>
                    </NavItem>
                </NavItemWrapper>
            </ConfiguredTooltip>

            <ConfiguredTooltip label="Ссылки на внутренние ресурсы FEIP">
                <NavItemWrapper>
                    <NavItem
                        as={Link}
                        to="https://index.feip.dev"
                        target="_blank"
                        $isCollapsed={isCollapsed}
                        data-collapsed={isCollapsed}
                    >
                        <NavIcon>
                            <FeipIndexIcon />
                        </NavIcon>
                        <AnimatedNavLabel style={labelSpring} $isCollapsed={isCollapsed}>
                            Индекс
                        </AnimatedNavLabel>
                    </NavItem>
                </NavItemWrapper>
            </ConfiguredTooltip>
        </Nav>
    );
};
