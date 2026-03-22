import type { FC } from 'react';

import { styled } from 'styled-components';

import { DeveloperInfo } from './DeveloperInfo';
import { Loader } from './Loader';
import { Logo } from './Logo';
import { SSOButton } from './SSOButton';

type LoginScreenProps = {
    onLogin: () => void;
    isLoading: boolean;
};

export const LoginScreen: FC<LoginScreenProps> = ({ onLogin, isLoading }) => (
    <LoginScreenWrapper>
        <LoginContainer>
            <Logo />
            {isLoading ? <Loader /> : <SSOButton onClick={onLogin} />}
        </LoginContainer>
        <DeveloperInfo />
    </LoginScreenWrapper>
);

const LoginScreenWrapper = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    flex-grow: 1;
    background-color: #f7f7f5;
`;

const LoginContainer = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex-grow: 1;
    width: 100%;
    max-width: 400px;
    padding: 20px;
    box-sizing: border-box;
`;
