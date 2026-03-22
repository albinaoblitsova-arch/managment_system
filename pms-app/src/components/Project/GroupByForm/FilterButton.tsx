import type { FC } from 'react';

import { styled } from 'styled-components';

type FilterButtonProps = {
    iconSrc: string;
    onClick: () => void | null;
    className?: string;
};

export const FilterButton: FC<FilterButtonProps> = ({ iconSrc, onClick, className }) => (
    <StyledButton type="button" aria-label="Filter" onClick={onClick} className={className}>
        <Icon src={iconSrc} alt="" />
    </StyledButton>
);

const StyledButton = styled.button`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    min-height: 36px;
    padding: 0 8px;
    border-radius: 4px;
    border: none;
    background-color: transparent;
    cursor: pointer;
`;

const Icon = styled.img`
    width: 16px;
    height: 16px;
    object-fit: contain;
`;
