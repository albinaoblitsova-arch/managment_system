import type { FC } from 'react';

import { Button, Modal } from '@mantine/core';

import { styled } from 'styled-components';

import { taskModalStyles } from '~/styles/shared';

export const TaskDeleteModal: FC<{
    isOpen: boolean;
    onClose: () => void;
    onDelete: () => void;
    isSubtask: boolean;
}> = ({ isOpen, onClose, onDelete, isSubtask = false }) => (
    <Modal
        opened={isOpen}
        onClose={onClose}
        title="Подтверждение удаления"
        size="lg"
        styles={taskModalStyles}
    >
        <Modal.Body>
            <p>
                {isSubtask
                    ? 'Вы уверены, что хотите удалить эту подзадачу?'
                    : 'Вы уверены, что хотите удалить эту задачу и все её подзадачи?'}
            </p>
            <ModalButtonsContainer>
                <Button variant="outline" onClick={onClose}>
                    Отмена
                </Button>
                <Button color="red" onClick={onDelete}>
                    Удалить
                </Button>
            </ModalButtonsContainer>
        </Modal.Body>
    </Modal>
);

const ModalButtonsContainer = styled.div`
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    margin-top: 20px;
`;
