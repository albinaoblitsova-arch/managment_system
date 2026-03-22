import type { FC, PropsWithChildren } from 'react';

import { styled } from 'styled-components';

export const DeadlineButton: FC<
    PropsWithChildren<{
        isActive?: boolean;
        onClick?: () => void;
        className?: string;
    }>
> = ({ isActive = false, onClick, children, className }) => (
    <StyledButton $isActive={isActive} onClick={onClick} className={className}>
        {children}
    </StyledButton>
);

const StyledButton = styled.button<{ $isActive: boolean }>`
    background: none;
    border: none;
    cursor: pointer;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    color: ${props =>
        props.$isActive ? 'var(--mantine-color-gray-9)' : 'var(--mantine-color-gray-6)'};
    transition: color 0.2s ease;

    &:hover {
        color: var(--mantine-color-gray-9);
    }
`;
