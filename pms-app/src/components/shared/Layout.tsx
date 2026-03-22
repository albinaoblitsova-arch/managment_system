import type { FC } from 'react';

import { useUnit } from 'effector-react';

import { Outlet } from 'react-router-dom';
import { styled } from 'styled-components';

import { searchModalOpened } from '~/store/search/model';
import { $isSidebarCollapsed, sidebarCollapsedToggled } from '~/store/settings/model';
import { $currentUser, $isLoggedIn } from '~/store/user/model';

import { Sidebar } from '~/components/shared/Sidebar/Sidebar';

export const Layout: FC = () => {
    const { currentUser, isLoggedIn, isSidebarCollapsed, toggleSidebarCollapsed, openSearchModal } =
        useUnit({
            currentUser: $currentUser,
            isLoggedIn: $isLoggedIn,
            isSidebarCollapsed: $isSidebarCollapsed,
            toggleSidebarCollapsed: sidebarCollapsedToggled,
            openSearchModal: searchModalOpened,
        });

    const showSidebar = isLoggedIn && currentUser !== null;

    return (
        <AppWrapper>
            {showSidebar ? (
                <Sidebar
                    isCollapsed={isSidebarCollapsed}
                    onToggle={toggleSidebarCollapsed}
                    user={currentUser}
                    onOpenSearch={openSearchModal}
                />
            ) : null}
            <MainContent>
                <Outlet />
            </MainContent>
        </AppWrapper>
    );
};

const AppWrapper = styled.div`
    display: flex;
    flex-grow: 1;
    min-height: 0;
`;

const MainContent = styled.div`
    container-type: inline-size;
    flex-grow: 1;
    transition: margin-left 0.3s ease;
    box-sizing: border-box;
    background-color: #f7f7f5;
    display: flex;
    flex-direction: column;
    overflow: hidden;
`;
