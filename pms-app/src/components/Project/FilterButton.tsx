import { darken } from '@mantine/core';

import { styled } from 'styled-components';

export const FilterButton = styled.button<{
    $active: boolean;
    $variant?: 'primary' | 'secondary';
    $disablePadding?: boolean;
}>`
    border-radius: 4px;
    display: flex;
    min-height: 24px;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
    justify-content: center;
    padding: ${({ $disablePadding = false }) => ($disablePadding ? '0' : '0 10px 0 8px')};
    border: 1px solid #dee2e6;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;

    ${({ $variant }) =>
        $variant === 'secondary' &&
        `
        background-color: #4C6EF5;
        color: white;
        border-color: #4C6EF5;
    `}

    &:not(:disabled) {
        &:hover {
            ${({ $variant }) =>
                $variant === 'secondary'
                    ? `
                background-color: ${darken('#4C6EF5', 0.1)};
                color: white;
                border-color: ${darken('#4C6EF5', 0.1)};
            `
                    : `
            background-color: rgba(34, 139, 230, 0.08);
            color: rgba(76, 110, 245, 0.8);
            border-color: rgba(34, 139, 230, 0.8);

        `}
        }

        ${({ $active }) =>
            $active &&
            `background-color: rgba(34, 139, 230, 0.12);
            color: rgba(76, 110, 245, 1);
            border-color: rgba(34, 139, 230, 1);`}
    }

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }
`;
