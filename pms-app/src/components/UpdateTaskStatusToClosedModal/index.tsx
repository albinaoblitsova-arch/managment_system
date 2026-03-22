import type { FC } from 'react';

import { Button, Modal } from '@mantine/core';

import { useUnit } from 'effector-react';

import { styled } from 'styled-components';

import type { TaskStatusUpdateModel } from '~/store/task-actions/task-status-update';

const title = 'Закрыть сабтаски вместе с майлстоуном?';
const closeWithSubtasks = 'Да, закрыть сабтаски';
const closeWithoutSubtasks = 'Нет, закрыть только майлстоун';

type UpdateTaskStatusToClosedModalProps = {
    model: Pick<
        TaskStatusUpdateModel,
        | 'closeVariantChooseEnded'
        | 'closeWithSubtasksInitiated'
        | 'closeWithoutSubtasksInitiated'
        | '$editedTaskId'
    >;
};

export const UpdateTaskStatusToClosedModal: FC<UpdateTaskStatusToClosedModalProps> = ({
    model,
}) => {
    const {
        currentEditedTask,
        cancelStatusUpdate,
        executeUpdateWithCascade,
        executeUpdateWithoutCascade,
    } = useUnit({
        currentEditedTask: model.$editedTaskId,
        cancelStatusUpdate: model.closeVariantChooseEnded,
        executeUpdateWithCascade: model.closeWithSubtasksInitiated,
        executeUpdateWithoutCascade: model.closeWithoutSubtasksInitiated,
    });

    const isOpen = currentEditedTask !== null;

    // modal z-index + 1 to always be on top of other modals
    return (
        <ModalRoot opened={isOpen} onClose={cancelStatusUpdate} zIndex={201} size="lg">
            <Modal.Overlay />
            <Modal.Content>
                <Modal.Header>
                    <Modal.Title>{title}</Modal.Title>
                    <Modal.CloseButton />
                </Modal.Header>
                <ModalBody>
                    <ModalButton variant="outline" onClick={executeUpdateWithoutCascade}>
                        {closeWithoutSubtasks}
                    </ModalButton>
                    <ModalButton onClick={executeUpdateWithCascade}>
                        {closeWithSubtasks}
                    </ModalButton>
                </ModalBody>
            </Modal.Content>
        </ModalRoot>
    );
};

const ModalRoot = Modal.Root;

const ModalBody = styled(Modal.Body)`
    display: flex;
    gap: 10px;
`;

const ModalButton: typeof Button = styled(Button)`
    flex: 1;

    &:last-child {
        background-color: #4c6ef5;
    }
`;
