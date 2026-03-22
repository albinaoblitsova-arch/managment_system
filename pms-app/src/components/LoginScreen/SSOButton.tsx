import type { FC } from 'react';

import { styled } from 'styled-components';

import logoSvg from '~/assets/google-logo.svg';

type SSOButtonProps = {
    onClick: () => void;
};

export const SSOButton: FC<SSOButtonProps> = ({ onClick }) => (
    <StyledSSOButton onClick={onClick}>
        <ButtonContent>
            <ButtonIcon loading="lazy" src={logoSvg} />
            <ButtonText>Войти через SSO</ButtonText>
        </ButtonContent>
    </StyledSSOButton>
);

const StyledSSOButton = styled.button`
    width: fit-content;
    border-radius: 10px;
    background-color: #ffffff;
    box-shadow: 0 0 3px rgb(0 0 0 / 8.4%);
    display: flex;
    margin-top: 56px;
    flex-direction: column;
    color: rgb(0 0 0 / 54%);
    padding: 0 58px;
    font:
        20px Roboto,
        sans-serif;
    border: none;
    cursor: pointer;

    @media (width <= 991px) {
        margin-top: 40px;
        padding: 0 20px;
    }
`;

const ButtonContent = styled.div`
    border-radius: 10px;
    background-color: #ffffff;
    display: flex;
    align-items: center;
    gap: 15px;
    justify-content: flex-start;
    padding: 15px;
`;

const ButtonIcon = styled.img`
    aspect-ratio: 1;
    object-fit: contain;
    object-position: center;
    width: 24px;
`;

const ButtonText = styled.span`
    flex-grow: 1;
`;
