import type { FC } from 'react';
import { useEffect, useState } from 'react';

import { ActionIcon, CloseIcon, Tooltip } from '@mantine/core';

import { IconRefresh } from '@tabler/icons-react';
import { useSnackbar } from 'notistack';
import { styled } from 'styled-components';

const UPDATE_CHECK_INTERVAL = 60000; // Проверять каждую минуту

const UpdateNotificationWrapper = styled.div`
    margin-left: -16px;
    display: flex;
    gap: 8px;
    align-items: center;
    justify-content: space-between;
`;

const UpdateNotificationText = styled.span({});

const UpdateNotificationActions = styled.div`
    display: flex;
    gap: 4px;
`;

const UpdateNotification: FC<{ onClose: () => void }> = ({ onClose }) => (
    <UpdateNotificationWrapper>
        <UpdateNotificationText>Доступна новая версия приложения</UpdateNotificationText>
        <UpdateNotificationActions>
            <ActionIcon
                variant="transparent"
                onClick={() => {
                    window.location.reload();
                }}
            >
                <Tooltip withArrow label="Обновить страницу" zIndex={10000}>
                    <IconRefresh color="white" />
                </Tooltip>
            </ActionIcon>
            <ActionIcon variant="transparent" onClick={onClose}>
                <CloseIcon color="white" />
            </ActionIcon>
        </UpdateNotificationActions>
    </UpdateNotificationWrapper>
);
export const UpdateChecker: FC = () => {
    const { enqueueSnackbar, closeSnackbar } = useSnackbar();

    const [showUpdate, setShowUpdate] = useState(false);

    useEffect(() => {
        // Получаем текущую версию при монтировании
        const currentVersion =
            import.meta.env.VITE_APP_VERSION ||
            document.documentElement.getAttribute('data-version');

        const checkForUpdates = async () => {
            try {
                const response = await fetch(window.location.origin + '/index.html', {
                    cache: 'no-cache',
                });
                const html = await response.text();

                const parser = new DOMParser();
                const doc = parser.parseFromString(html, 'text/html');
                const newVersion = doc.documentElement.getAttribute('data-version');

                if (
                    newVersion !== null &&
                    currentVersion !== null &&
                    newVersion !== currentVersion
                ) {
                    enqueueSnackbar({
                        preventDuplicate: true,
                        autoHideDuration: null,
                        anchorOrigin: {
                            vertical: 'bottom',
                            horizontal: 'right',
                        },
                        action: key => (
                            <UpdateNotification
                                onClose={() => {
                                    closeSnackbar(key);
                                }}
                            />
                        ),
                    });

                    setShowUpdate(true);
                }
            } catch (error) {
                console.error('Failed to check for updates:', error);
            }
        };

        const interval = setInterval(() => {
            void checkForUpdates();
        }, UPDATE_CHECK_INTERVAL);

        if (showUpdate) clearInterval(interval);

        return () => {
            clearInterval(interval);
        };
    }, [closeSnackbar, enqueueSnackbar, showUpdate]);

    return null;
};
