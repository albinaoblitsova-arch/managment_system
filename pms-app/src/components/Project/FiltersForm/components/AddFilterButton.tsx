import type { ButtonHTMLAttributes, FC } from 'react';

import { styled } from 'styled-components';

import AddIcon from '~/assets/icons/plus.svg?react';

export const AddFilterButton: FC<ButtonHTMLAttributes<HTMLButtonElement>> = props => (
    <StyledButton {...props}>
        <AddIcon style={{ width: 16, height: 16 }} />
        <ButtonText>Добавить фильтр</ButtonText>
    </StyledButton>
);

const StyledButton = styled.button`
    border-radius: 4px;
    align-self: start;
    display: flex;
    min-height: 24px;
    align-items: center;
    gap: 4px;
    color: rgb(73 80 87 / 100%);
    text-align: center;
    justify-content: center;
    padding: 0 10px 0 8px;
    font:
        500 12px/1 Inter,
        sans-serif;
    border: 1px solid rgb(222 226 230 / 100%);
    background: none;
    cursor: pointer;
`;

const ButtonText = styled.span`
    align-self: stretch;
    margin: auto 0;
`;
