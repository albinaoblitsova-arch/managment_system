import { useUnit } from 'effector-react';

import { Navigate, Outlet } from 'react-router-dom';

import { $isLoggedIn } from '~/store/user/model';

export const GuestRoute = () => {
    const { isLoggedIn } = useUnit({ isLoggedIn: $isLoggedIn });

    if (isLoggedIn) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
};
