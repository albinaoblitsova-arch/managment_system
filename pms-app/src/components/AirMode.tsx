import type { FC } from 'react';
import { useState } from 'react';

import { Button } from '@mantine/core';

import { useUnit } from 'effector-react';

import { IconWind } from '@tabler/icons-react';
import { styled } from 'styled-components';

import { $isAirEnabled, airEnabledToggled } from '~/store/settings/model';

// Styled Components
const IconWrapper = styled.div<{ $isAir: boolean }>`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;

    @keyframes draw {
        from {
            stroke-dashoffset: var(--stroke-dashoffset, 20);
        }

        to {
            stroke-dashoffset: 0;
        }
    }

    svg {
        display: block;
        transition: color 0.2s ease;
        color: ${props => (props.$isAir ? '#212529' : '#868e96')};
    }

    &[data-animating='true'] path {
        animation: draw 0.4s ease forwards;
    }

    &[data-animating='true'] path:nth-child(1) {
        stroke-dasharray: 20;
        stroke-dashoffset: 20;
        animation-delay: 0s;
    }

    &[data-animating='true'] path:nth-child(2) {
        stroke-dasharray: 26;
        stroke-dashoffset: 26;
        animation-delay: 0.1s;
    }

    &[data-animating='true'] path:nth-child(3) {
        stroke-dasharray: 20;
        stroke-dashoffset: 20;
        animation-delay: 0.2s;
    }
`;

// Toggle Button Component
export const AirModeToggle: FC = () => {
    const { toggleAirEnabled, isAirEnabled } = useUnit({
        toggleAirEnabled: airEnabledToggled,
        isAirEnabled: $isAirEnabled,
    });

    const [isAnimating, setIsAnimating] = useState(false);

    const handleClick = () => {
        setIsAnimating(true);
        toggleAirEnabled();
        setTimeout(() => {
            setIsAnimating(false);
        }, 600);
    };

    return (
        <Button variant="default" size="xs" onClick={handleClick} px={6}>
            <IconWrapper $isAir={isAirEnabled} data-animating={isAnimating}>
                <IconWind size={16} stroke={1.75} />
            </IconWrapper>
        </Button>
    );
};
