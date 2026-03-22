import type { FC } from 'react';

import { Button, Group, Loader, Modal, Text } from '@mantine/core';

import styles from './confirm-modal.module.scss';

type ConfirmModalProps = {
    isOpen: boolean;
    isLoading: boolean;
    onConfirm: () => void;
    onCancel: () => void;
    message: string;
};

export const ConfirmModal: FC<ConfirmModalProps> = ({
    isOpen,
    isLoading,
    onConfirm,
    onCancel,
    message,
}) => {
    if (!isOpen) return null;

    return (
        <Modal opened={isOpen} onClose={onCancel} classNames={{ overlay: styles.overlay }} centered>
            <Text mb="lg" ta="center">
                {message}
            </Text>
            <Group grow>
                <Button color="gray" onClick={onCancel} disabled={isLoading} autoFocus>
                    Отменить
                </Button>
                <Button color="red" onClick={onConfirm} disabled={isLoading}>
                    {isLoading ? <Loader color="gray" size="sm" /> : 'Да'}
                </Button>
            </Group>
        </Modal>
    );
};
