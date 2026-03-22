import type { FC, PropsWithChildren } from 'react';

import { useGate } from 'effector-react';

import { useLocation, useNavigate } from 'react-router-dom';

import { RoutingGate } from './model';

export const RoutingProvider: FC<PropsWithChildren> = ({ children }) => {
    const location = useLocation();
    const navigate = useNavigate();

    useGate(RoutingGate.gate, { navigate, location });
    return children;
};
