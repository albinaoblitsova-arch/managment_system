import type { FC } from 'react';
import { Suspense, useEffect } from 'react';

import { useUnit } from 'effector-react';

import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { GuestRoute } from '~/router/GuestRoute';
import { PrivateRoute } from '~/router/PrivateRoute';

import { CareTaskPage } from '~/pages/CareTaskPage';
import { HomePage } from '~/pages/HomePage/HomePage';
import { Login } from '~/pages/Login';
import { LoginConfirm } from '~/pages/LoginConfirm';
import { NotFound } from '~/pages/NotFound';
import { ProjectPage } from '~/pages/ProjectPage/ProjectPage';

import { PageTitleProvider } from '~/components/PageTitleProvider';
import { Layout } from '~/components/shared/Layout';
import { UpdateChecker } from '~/components/UpdateChecker';

import { SearchModal } from './components/SearchModal/SearchModal';
import { Snowfall } from './components/Snowfall/Snowfall';
import { $canOpenModal } from './store/app-status';
import { $projectInfo } from './store/project/info';
import { searchModalOpened } from './store/search/model';
import {
    $isSnowfallEnabled,
    $isSnowfallSeason,
    sidebarCollapsedToggled,
} from './store/settings/model';
import { $isHomePage, $isProjectPage } from './store/shared/routing/model';
import { RoutingProvider } from './store/shared/routing/provider';
import { modalOpened as taskCreationModalOpened } from './store/shared/task-creation-modal';
import { $currentUser } from './store/user/model';

export const App: FC = () => {
    const {
        isSnowfallEnabled,
        isSnowfallSeason,
        user,
        canOpenModal,
        openSearchModal,
        openTaskCreationModal,
        toggleSidebar,
        isHomePage,
        isProjectPage,
        projectInfo,
    } = useUnit({
        isSnowfallEnabled: $isSnowfallEnabled,
        isSnowfallSeason: $isSnowfallSeason,
        user: $currentUser,
        openSearchModal: searchModalOpened,
        openTaskCreationModal: taskCreationModalOpened,
        toggleSidebar: sidebarCollapsedToggled,
        canOpenModal: $canOpenModal,
        isHomePage: $isHomePage,
        isProjectPage: $isProjectPage,
        projectInfo: $projectInfo,
    });

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            const { activeElement } = document;
            const isInputFocused =
                activeElement !== null &&
                (activeElement instanceof HTMLInputElement ||
                    activeElement instanceof HTMLTextAreaElement ||
                    (activeElement instanceof HTMLElement && activeElement.isContentEditable));

            if (isInputFocused) {
                return;
            }

            if (
                (event.metaKey || event.ctrlKey) &&
                (event.key === 'k' || event.key === 'л') &&
                canOpenModal
            ) {
                event.preventDefault();
                openSearchModal();
            }

            if ((event.key === 't' || event.key === 'е') && canOpenModal) {
                event.preventDefault();
                const project = isProjectPage ? projectInfo : null;
                const selectedUsers = isHomePage && user !== null ? [user] : [];
                openTaskCreationModal({ dueDate: null, selectedUsers, project });
            }

            if ((event.metaKey || event.ctrlKey) && event.key === '\\') {
                event.preventDefault();
                toggleSidebar();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [
        projectInfo,
        user,
        openSearchModal,
        toggleSidebar,
        openTaskCreationModal,
        canOpenModal,
        isProjectPage,
        isHomePage,
    ]);

    const showSnowfall = isSnowfallEnabled && isSnowfallSeason;

    return (
        <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <RoutingProvider>
                {showSnowfall ? <Snowfall /> : null}
                <PageTitleProvider>
                    <Suspense fallback={<div>Загрузка...</div>}>
                        <Routes>
                            <Route element={<GuestRoute />}>
                                <Route path="/login" element={<Login />} />
                                <Route path="/login/confirm" element={<LoginConfirm />} />
                            </Route>
                            <Route element={<PrivateRoute />}>
                                <Route element={<Layout />}>
                                    <Route path="/home" element={<HomePage />} />
                                    <Route path="/projects/:projectId" element={<ProjectPage />} />
                                </Route>
                                <Route path="/care-task" element={<CareTaskPage />} />
                            </Route>

                            <Route path="/" element={<Navigate to="/home" replace />} />
                            <Route path="*" element={<NotFound />} />
                        </Routes>
                        <SearchModal />
                    </Suspense>
                </PageTitleProvider>
                <UpdateChecker />
            </RoutingProvider>
        </BrowserRouter>
    );
};
