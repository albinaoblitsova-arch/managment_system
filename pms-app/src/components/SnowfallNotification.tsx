import type { FC } from 'react';

import { ActionIcon, CloseIcon, Tooltip } from '@mantine/core';

import { styled } from 'styled-components';

const NotificationWrapper = styled.div`
    margin-left: -16px;
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: space-between;
`;

const NotificationText = styled.span({});

const NotificationActions = styled.div`
    display: flex;
    gap: 4px;
`;

export const SnowfallNotification: FC<{ onClose: () => void }> = ({ onClose }) => (
    <NotificationWrapper>
        <NotificationText>Доступен праздничный режим со снегопадом 🎄</NotificationText>
        <NotificationActions>
            <ActionIcon variant="transparent" onClick={onClose}>
                <Tooltip withArrow label="Закрыть" zIndex={10000}>
                    <CloseIcon color="white" />
                </Tooltip>
            </ActionIcon>
        </NotificationActions>
    </NotificationWrapper>
);
