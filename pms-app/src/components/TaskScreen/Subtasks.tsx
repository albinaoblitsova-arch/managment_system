import type { ChangeEvent, FC } from 'react';
import { Fragment, useEffect, useMemo, useRef } from 'react';

import { TextInput } from '@mantine/core';

import { useUnit } from 'effector-react';

import { styled } from 'styled-components';

import { $isTaskModalInitialEstimateToggled } from '~/store/settings/model';
import { taskDetailsModel } from '~/store/task-details';

import type { Task } from '~/types/task/Task';

import { composeHotKeys, enter, escape } from '~/utils/keyboard';

import { useTaskInputScroll } from '~/pages/TaskPage/use-inputs-scroll';

import { media } from '~/styles/media';

import Plus from '~/assets/icons/plus.svg';

import { TaskItem } from '../shared/TaskItem/TaskItem';
import {
    AddTaskButton,
    ColumnHeader,
    TaskGroupContainer,
    TaskListContainer,
} from '../TaskList/Tables';

type SubtasksProps = {
    subtasks: Task[];
    canAddSubtasks: boolean;
    showClosed: boolean;
    onShowClosedChange: (value: boolean) => void;
    canEditInitialEstimate: boolean;
};

const updateStatusModel = taskDetailsModel.actions.updateStatus.subtask;
const updateAssigneesModel = taskDetailsModel.actions.updateAssignees.subtask;
const updateRangeModel = taskDetailsModel.actions.updateRange.subtask;
const updateNameModel = taskDetailsModel.actions.updateName.subtask;
const createTaskModel = taskDetailsModel.actions.createSubtask;
const deleteTaskModel = taskDetailsModel.actions.deleteSubtask;
const moveToOtherListModel = taskDetailsModel.actions.moveToOtherList.subtask;
const copyTaskModel = taskDetailsModel.actions.copyTask;
const updateInitial = taskDetailsModel.actions.updateInitialEstimate.subtask;

const TableHeader = styled.div<{ $showInitial?: boolean }>`
    display: grid;
    grid-template-columns: auto 1fr repeat(
            ${({ $showInitial = false }) => ($showInitial ? '4' : '3')},
            max-content
        );
    gap: 8px;
    padding: 8px 16px;
    flex: 1;
`;

export const Subtasks: FC<SubtasksProps> = ({
    subtasks,
    canAddSubtasks,
    showClosed,
    onShowClosedChange,
    canEditInitialEstimate,
}) => {
    const {
        onTaskStatusUpdate,
        onTaskAssigneesUpdate,
        onTaskRangeUpdate,

        onTaskCreationStarted,
        onTaskCreate,
        onTaskCreationCanceled,
        onTaskDelete,

        nameFieldValue,
        onNameFieldValueChange,
        isNameFieldVisible,
        creatingTaskId,

        userList,
        isInitialEstimateToggled,
    } = useUnit({
        onTaskStatusUpdate: updateStatusModel.updateInitiated,
        onTaskAssigneesUpdate: updateAssigneesModel.updateInitiated,
        onTaskRangeUpdate: updateRangeModel.updateInitiated,

        onTaskCreationStarted: createTaskModel.creationStarted,
        onTaskCreate: createTaskModel.creationInitiated,
        onTaskCreationCanceled: createTaskModel.creationCanceled,

        onTaskDelete: deleteTaskModel.deleteInitiated,

        nameFieldValue: createTaskModel.nameField.$value,
        onNameFieldValueChange: createTaskModel.nameField.change,
        isNameFieldVisible: createTaskModel.$isNameFieldVisible,
        creatingTaskId: createTaskModel.$creatingTaskId,

        userList: taskDetailsModel.$assignableUsers,
        isInitialEstimateToggled: $isTaskModalInitialEstimateToggled,
    });

    const isInitialShown = canEditInitialEstimate && isInitialEstimateToggled;

    const inputRef = useRef<HTMLInputElement>(null);

    const newSubtaskInputScroll = useTaskInputScroll('newSubtask');

    useEffect(() => {
        if (isNameFieldVisible) {
            inputRef.current?.focus();
        } else {
            inputRef.current?.blur();
        }
    }, [isNameFieldVisible]);

    const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
        onNameFieldValueChange(event.target.value);
    };

    const filteredSubtasks = useMemo(
        () => subtasks.filter(task => (showClosed ? true : task.status.name !== 'CLOSED')),
        [subtasks, showClosed],
    );

    const closedTasksCount = useMemo(
        () => subtasks.filter(task => task.status.name === 'CLOSED').length,
        [subtasks],
    );

    const handleInputKeyDown = composeHotKeys(enter(onTaskCreate), escape(onTaskCreationCanceled));

    return (
        <TaskGroupContainer style={{ paddingTop: '32px' }}>
            <TaskListContainer>
                <SubtasksOuterContainer>
                    <SubtasksContainer>
                        <TableHeader $showInitial={isInitialShown}>
                            <ColumnHeader style={{ width: '28px' }}>&nbsp;</ColumnHeader>
                            <ColumnHeader style={{ flex: 1 }}>Название</ColumnHeader>
                            <ColumnHeader style={{ width: '96px' }}>Исполнитель</ColumnHeader>
                            {isInitialShown && (
                                <ColumnHeader style={{ width: '54px' }}>Initial</ColumnHeader>
                            )}
                            <ColumnHeader style={{ width: '96px' }}>Дедлайн</ColumnHeader>
                            <ColumnHeader style={{ width: '36px' }}>&nbsp;</ColumnHeader>
                        </TableHeader>
                        <Separator />
                        {filteredSubtasks.map(subtask => (
                            <Fragment key={subtask.id}>
                                <TaskItem
                                    disabled={creatingTaskId === subtask.id}
                                    task={subtask}
                                    projectId={null}
                                    parentInfo={null}
                                    onDelete={taskId => onTaskDelete(taskId)}
                                    userList={userList}
                                    onDateRangeChange={(taskId, startDate, dueDate) => {
                                        onTaskRangeUpdate({ taskId, startDate, dueDate });
                                    }}
                                    onTaskStatusUpdate={onTaskStatusUpdate}
                                    onTaskAssigneesUpdate={onTaskAssigneesUpdate}
                                    nameUpdateModel={updateNameModel}
                                    moveToOtherListModel={moveToOtherListModel}
                                    copyTaskModel={copyTaskModel}
                                    showInitial={isInitialShown}
                                    initialEstimateModel={updateInitial}
                                />
                                <Separator />
                            </Fragment>
                        ))}
                        {canAddSubtasks ? (
                            isNameFieldVisible ? (
                                <InputWrapper ref={newSubtaskInputScroll?.targetRef}>
                                    <StyledTextInput
                                        ref={inputRef}
                                        value={nameFieldValue}
                                        onChange={handleInputChange}
                                        onFocus={newSubtaskInputScroll?.scrollIntoView}
                                        onKeyDown={handleInputKeyDown}
                                        placeholder="Введите название подзадачи"
                                    />
                                </InputWrapper>
                            ) : (
                                <AddTaskButton
                                    $asRowItem
                                    onClick={onTaskCreationStarted}
                                    disabled={creatingTaskId !== null}
                                >
                                    <img src={Plus} alt="Add task" />
                                    <span>Добавить подзадачу</span>
                                </AddTaskButton>
                            )
                        ) : null}
                    </SubtasksContainer>
                </SubtasksOuterContainer>
            </TaskListContainer>
            {closedTasksCount > 0 && (
                <ShowClosedButtonWrapper>
                    <ShowClosedButton
                        onClick={() => {
                            onShowClosedChange(!showClosed);
                        }}
                    >
                        {showClosed ? 'Скрыть завершенные' : 'Показать завершенные'}
                    </ShowClosedButton>
                </ShowClosedButtonWrapper>
            )}
        </TaskGroupContainer>
    );
};

const SubtasksContainer = styled.div`
    display: flex;
    flex-direction: column;
    min-width: 30em;
`;

const Separator = styled.div`
    height: 1px;
    background-color: #e9ecef;
    width: 100%;
`;

const InputWrapper = styled.div`
    padding-inline: 1em 0.25em;
    width: 100%;
    box-sizing: border-box;
`;

const StyledTextInput = styled(TextInput)`
    width: 100%;

    .mantine-TextInput-wrapper {
        width: 100%;
    }

    .mantine-TextInput-input {
        box-sizing: border-box;
        padding: 0;
        width: 100%;
        height: 48px;
        color: #212529;
        ${media.noTouchFontSize('14px')}
        font-weight: 400;
        border: none;
        border-radius: 0;
        background-color: transparent;
        font-family: Inter, sans-serif;

        &::placeholder {
            color: #adb5bd;
        }

        &:focus {
            outline: none;
            box-shadow: none;
        }
    }
`;

const SubtasksOuterContainer = styled.div`
    border: 1px solid #e9ecef;
    border-radius: 8px;
    overflow: auto;
`;

const ShowClosedButtonWrapper = styled.div`
    padding: 10px 0 0 24px;
`;

const ShowClosedButton = styled.button`
    box-sizing: border-box;
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    padding: 5px 16px;
    width: 190px;
    height: 28px;
    background: #f1f3f5;
    border: 1px solid #f1f3f5;
    border-radius: 4px;
    cursor: pointer;
    font-family: Inter, sans-serif;
    font-style: normal;
    font-weight: 500;
    font-size: 12px;
    line-height: 14px;
    color: #212529;

    &:hover {
        border-color: #e9ecef;
        background-color: #e9ecef;
    }
`;
