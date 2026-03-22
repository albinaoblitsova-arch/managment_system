import type { FC } from 'react';

import { useGate } from 'effector-react';

import { useLocation } from 'react-router-dom';
import { styled } from 'styled-components';

import { LoginConfirmSafeGate } from '~/store/auth/login-confirm';

import { DeveloperInfo } from '~/components/LoginScreen/DeveloperInfo';
import { Loader } from '~/components/LoginScreen/Loader';
import { Logo } from '~/components/LoginScreen/Logo';

export const LoginConfirm: FC = () => {
    const location = useLocation();
    useGate(LoginConfirmSafeGate.gate, location.search);

    return (
        <LoginScreenWrapper>
            <LoginContainer>
                <Logo />
                <Loader />
            </LoginContainer>
            <DeveloperInfo />
        </LoginScreenWrapper>
    );
};

const LoginScreenWrapper = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex-grow: 1;
    background-color: #f7f7f5;
`;

const LoginContainer = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    max-width: 400px;
    padding: 20px;
    box-sizing: border-box;
`;
