import type { FC } from 'react';
import { useEffect } from 'react';

import { Center, Code, Modal } from '@mantine/core';

import { useGate, useUnit } from 'effector-react';

import { IconDotsVertical } from '@tabler/icons-react';
import { styled } from 'styled-components';

import { taskDetailsModel } from '~/store/task-details';
import { taskClosed, TaskPageGate } from '~/store/view-specific/task';

import { Loader } from '~/components/Loader';
import { TaskDeleteModal } from '~/components/shared/TaskDeleteModal';
import { TaskActions } from '~/components/TaskActions';
import { Activity } from '~/components/TaskScreen/Activity';
import { Details } from '~/components/TaskScreen/Details';
import { ModalHeader } from '~/components/TaskScreen/ModalHeader';
import { UpdateTaskStatusToClosedModal } from '~/components/UpdateTaskStatusToClosedModal';

import { TaskInputsScrollContext, useCreateTaskInputsScroll } from './use-inputs-scroll';

import styles from './TaskModal.module.scss';

const { deleteTaskModel } = taskDetailsModel;
const moveToOtherListModel = taskDetailsModel.actions.moveToOtherList.task;
const copyTaskModel = taskDetailsModel.actions.copyTask;

export const TaskModal: FC = () => {
    useGate(TaskPageGate);

    const {
        handleClose,
        currentTask,
        isLoading,
        error,
        onDeleteStart,
        onDeleteCancel,
        onDeleteConfirm,
        isDeleteModalOpen,
    } = useUnit({
        handleClose: taskClosed,
        currentTask: taskDetailsModel.$currentTask,
        isLoading: taskDetailsModel.$isInitialLoading,
        error: taskDetailsModel.$error,

        onDeleteStart: deleteTaskModel.deleteStarted,
        onDeleteCancel: deleteTaskModel.deleteCanceled,
        onDeleteConfirm: deleteTaskModel.deleteInitiated,
        isDeleteModalOpen: deleteTaskModel.$isDeleteModalOpen,
    });

    const taskInputsScrollModel = useCreateTaskInputsScroll();

    useEffect(() => {
        const handleEscapeKey = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                handleClose();
            }
        };

        document.addEventListener('keydown', handleEscapeKey);

        return () => {
            document.removeEventListener('keydown', handleEscapeKey);
        };
    }, [handleClose]);

    return (
        <TaskInputsScrollContext.Provider value={taskInputsScrollModel}>
            <Modal.Root
                opened
                onClose={handleClose}
                fullScreen
                styles={{
                    inner: {
                        padding: '20px',
                        inset: '0px',
                        containerType: 'size',
                    },
                    content: {
                        '--modal-content-height': '100%',
                        'maxWidth': 1440,
                        'display': 'flex',
                        'flexDirection': 'column',
                        'borderRadius': '8px',
                    },
                    header: {
                        marginBottom: 0,
                        borderBottom: '1px solid #f0f0f0',
                    },
                    body: {
                        flex: 1,
                        padding: 0,
                    },
                }}
            >
                <Modal.Overlay />
                <Modal.Content ref={taskInputsScrollModel.scrollableRef}>
                    <Modal.Header>
                        <HeaderWrapper>
                            <ModalHeader task={currentTask} />
                            <ButtonsContainer>
                                <TaskActions
                                    taskId={currentTask?.id ?? ''}
                                    taskName={currentTask?.name ?? ''}
                                    projectId={currentTask?.project.id ?? null}
                                    onDelete={onDeleteStart}
                                    moveModel={moveToOtherListModel}
                                    copyTaskModel={copyTaskModel}
                                    isSubtask={currentTask?.parentId !== null}
                                >
                                    <DotsButton>
                                        <IconDotsVertical
                                            color="gray"
                                            size="16"
                                            style={{ flexShrink: 0 }}
                                        />
                                    </DotsButton>
                                </TaskActions>

                                <Modal.CloseButton color="gray" />
                            </ButtonsContainer>
                        </HeaderWrapper>
                    </Modal.Header>
                    <Modal.Body className={styles.body}>
                        {!isLoading && error !== null ? (
                            <Center>
                                Ошибка: <Code maw="80vw">{error}</Code>
                            </Center>
                        ) : null}
                        {isLoading ? <Loader /> : null}
                        {!isLoading && error === null && currentTask ? (
                            <StyledTaskContent>
                                <DetailsWrapper>
                                    <Details />
                                </DetailsWrapper>
                                <ActivityWrapper>
                                    <Activity />
                                </ActivityWrapper>
                            </StyledTaskContent>
                        ) : null}
                    </Modal.Body>
                </Modal.Content>
                <TaskDeleteModal
                    isOpen={isDeleteModalOpen}
                    onClose={onDeleteCancel}
                    onDelete={onDeleteConfirm}
                    isSubtask={currentTask?.parentId !== null || false}
                />
                <UpdateTaskStatusToClosedModal model={taskDetailsModel.actions.updateStatus.task} />
            </Modal.Root>
        </TaskInputsScrollContext.Provider>
    );
};

const StyledTaskContent = styled.div`
    height: 100%;
    overflow: auto;

    @container (width > 62em) {
        display: flex;
        flex-direction: row;
        overflow: hidden;
    }
`;

const DetailsWrapper = styled.div`
    flex: 1.2;
    overflow: hidden;
`;

const ActivityWrapper = styled.div`
    flex: 1;
    box-sizing: border-box;
    overflow: hidden; /* Ensures content stays within bounds */
    display: flex;
    flex-flow: column wrap; /* Allows content to wrap if necessary */
    max-width: 100%; /* Ensures it cannot exceed its container */
    max-height: 100%;
`;

const ButtonsContainer = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
`;

const DotsButton = styled.button`
    height: 28px;
    width: 28px;
    background: none;
    border: none;
    outline: none;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover,
    &:focus {
        outline: none;
    }
`;

const HeaderWrapper = styled.div`
    width: 100%;
    display: grid;
    grid-template-columns: 1fr max-content;
    align-items: center;
`;
