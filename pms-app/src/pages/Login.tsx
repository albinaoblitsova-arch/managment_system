import type { FC } from 'react';

import { useUnit } from 'effector-react';

import { $isLoginUrlLoading, loginStarted } from '~/store/auth/login-enter';

import { LoginScreen } from '~/components/LoginScreen/LoginScreen';

export const Login: FC = () => {
    const { login, isLoading } = useUnit({ login: loginStarted, isLoading: $isLoginUrlLoading });
    return <LoginScreen onLogin={login} isLoading={isLoading} />;
};
