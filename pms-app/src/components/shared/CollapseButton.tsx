import type { FC } from 'react';

import { styled } from 'styled-components';

import Collapse from '~/assets/icons/chevron-down.svg';

type CollapseButtonProps = {
    isCollapsed: boolean;
    onClick: () => void;
};

export const CollapseButton: FC<CollapseButtonProps> = ({ isCollapsed, onClick }) => (
    <CollapseButtonComponent onClick={onClick}>
        <img
            src={Collapse}
            alt="Collapse group"
            style={{
                transform: isCollapsed ? 'rotate(-90deg)' : 'rotate(0deg)',
            }}
        />
    </CollapseButtonComponent>
);

const CollapseButtonComponent = styled.button`
    align-self: stretch;
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    margin: auto 0;
    background: none;
    border: none;
    cursor: pointer;
    transition: transform 0.3s ease;
`;
