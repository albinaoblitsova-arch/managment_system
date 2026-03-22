import { useLocation, useNavigate } from 'react-router-dom';

import { getTaskRouteFromLocation } from '~/utils/taskUtils';

export const useTaskNavigation = () => {
    const navigate = useNavigate();
    const location = useLocation();

    const navigateToTask = (taskId: string) => {
        navigate(getTaskRouteFromLocation({ taskId, location }));
    };

    const getTaskRoute = (taskId: string) => getTaskRouteFromLocation({ taskId, location });

    return { getTaskRoute, navigateToTask };
};
