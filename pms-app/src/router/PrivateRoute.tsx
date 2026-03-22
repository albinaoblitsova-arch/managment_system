import { useGate, useUnit } from 'effector-react';

import { Navigate, Outlet } from 'react-router-dom';

import { PrivateRouteGate } from '~/store/private/model';
import { $isLoggedIn } from '~/store/user/model';

import { TaskPage } from '~/pages/TaskPage/TaskPage';

import { HomeDrawer } from '~/components/Home/Drawer/Drawer';
import { SearchModal } from '~/components/SearchModal/SearchModal';
import { LogoutConfirm } from '~/components/shared/LogoutConfirm';
import { SharingModal } from '~/components/Sharing/SharingModal';
import { TaskCreationModal } from '~/components/TaskCreationModal/TaskCreationModal';

export const PrivateRoute = () => {
    useGate(PrivateRouteGate);
    const isLoggedIn = useUnit($isLoggedIn);

    if (!isLoggedIn) {
        return <Navigate to="/login" replace />;
    }

    return (
        <>
            <Outlet />
            <TaskPage />
            <TaskCreationModal />
            <SharingModal />
            <SearchModal />
            <LogoutConfirm />
            <HomeDrawer />
        </>
    );
};
