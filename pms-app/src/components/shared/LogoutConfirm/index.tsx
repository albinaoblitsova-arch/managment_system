import { Button, Group, Modal } from '@mantine/core';

import { useUnit } from 'effector-react';

import { clsx } from 'clsx';

import {
    $logoutInProgress,
    $logoutPending,
    logoutApproved,
    logoutEndInitiated,
} from '~/store/auth/logout';

import styles from './logout-confirm.module.scss';

export const LogoutConfirm = () => {
    const { isOpen, logoutPending, onClose, onLogout } = useUnit({
        isOpen: $logoutInProgress,
        logoutPending: $logoutPending,
        onClose: logoutEndInitiated,
        onLogout: logoutApproved,
    });

    return (
        <Modal.Root opened={isOpen} onClose={onClose} zIndex={301}>
            <Modal.Overlay />
            <Modal.Content>
                <Modal.Header>
                    <Modal.Title>Вы действительно хотите выйти?</Modal.Title>
                    <Modal.CloseButton />
                </Modal.Header>
                <Modal.Body component={Group}>
                    <Button
                        className={styles.button}
                        variant="outline"
                        onClick={onClose}
                        disabled={logoutPending}
                    >
                        Отмена
                    </Button>
                    <Button
                        className={clsx(styles.button, styles.primary)}
                        onClick={onLogout}
                        disabled={logoutPending}
                    >
                        Выйти
                    </Button>
                </Modal.Body>
            </Modal.Content>
        </Modal.Root>
    );
};
