import { type FC, useCallback, useMemo } from 'react';

import { Button, TextInput } from '@mantine/core';

import { useUnit } from 'effector-react';

import { css, styled } from 'styled-components';

import {
    $allowedStatuses,
    $allowedUsers,
    $isTaskCreationInProgress,
    $isUsersLoading,
    datesChanged,
    descriptionField,
    dueDateField,
    initialEstimateField,
    nameField,
    projectSearchModel,
    startDateField,
    statusField,
    taskCreationStarted,
    usersField,
} from '~/store/shared/task-creation-modal';
import { $currentUser } from '~/store/user/model';

import type { ShortUserInfo } from '~/api/user/contracts';

import type { TaskStatusNew } from '~/types/task/TaskStatus';

import { getDateRangeString } from '~/utils/dateUtils';
import { isProjectsList } from '~/utils/projectUtils';

import { EnchantedDatePicker } from '~/components/EnchantedDatepicker/EnchantedDatePicker';
import { EnhancedPickUserCombobox } from '~/components/EnhancedPickUserCombobox';
import { ExpandableInitialEstimateInput } from '~/components/shared/ExpandapleInitialEstimateInput';
import { TextEditor } from '~/components/shared/TextEditor/TextEditor';
import { DatePickerButton } from '~/components/TaskCreationModal/DatePickerButton';
import { NewTaskStatusButton } from '~/components/TaskCreationModal/NewTaskStatusButton';
import {
    ActionRow,
    BottomActions,
    TextEditorContainer,
} from '~/components/TaskCreationModal/TaskCreationModal';
import { UserAvatarGroup } from '~/components/UserAvatarGroup';

import styles from './TaskCreationModal.module.scss';

import UserGroupIcon from '~/assets/icons/user-group.svg?react';

export const CommonTaskCreationForm: FC = () => {
    const {
        isLoading,
        onTaskCreate,

        allowedUsers,
        selectedUsers,
        isUsersLoading,
        onUsersChanged,

        selectedProject,
        allowedStatuses,
        status,

        name,
        onNameChange,

        description,
        onDescriptionChange,

        initialEstimate,
        onInitialEstimateChange,

        startDate,
        dueDate,
        onDatesChange,
        onStatusChange,
    } = useUnit({
        isLoading: $isTaskCreationInProgress,
        onTaskCreate: taskCreationStarted,

        allowedUsers: $allowedUsers,
        currentUser: $currentUser,
        selectedUsers: usersField.$value,
        onUsersChanged: usersField.change,
        isUsersLoading: $isUsersLoading,

        selectedProject: projectSearchModel.$selectedProject,
        allowedStatuses: $allowedStatuses,
        status: statusField.$value,
        onStatusChange: statusField.change,

        name: nameField.$value,
        onNameChange: nameField.change,

        description: descriptionField.$value,
        onDescriptionChange: descriptionField.change,

        initialEstimate: initialEstimateField.$value,
        onInitialEstimateChange: initialEstimateField.change,

        startDate: startDateField.$value,
        dueDate: dueDateField.$value,
        onDatesChange: datesChanged,
    });

    const actualStatus = status ?? allowedStatuses[0];
    const isInitialShown = isProjectsList(selectedProject?.space);

    const isFormValid = useMemo(
        () => selectedProject !== null && status !== null && name.trim() !== '',
        [selectedProject, status, name],
    );

    const handleStatusChange = useCallback(
        (newStatus: TaskStatusNew) => {
            onStatusChange(newStatus);
        },
        [onStatusChange],
    );

    const handleUserChange = useCallback(
        (value: ShortUserInfo[]) => {
            onUsersChanged(value);
        },
        [onUsersChanged],
    );

    return (
        <>
            <TextInput
                value={name}
                onChange={e => {
                    onNameChange(e.target.value);
                }}
                placeholder="Название задачи..."
                required
                styles={{
                    input: {
                        fontSize: '32px',
                        fontWeight: '600',
                        lineHeight: '32px',
                        border: 'none',
                        padding: '0',
                    },
                }}
            />
            <TextEditorContainer>
                <TextEditor
                    value={description}
                    onChange={onDescriptionChange}
                    placeholder="Описание…"
                    className={styles.descriptionField}
                />
            </TextEditorContainer>
            <ActionRow>
                {allowedStatuses.length > 0 && actualStatus !== undefined && (
                    <NewTaskStatusButton
                        status={actualStatus}
                        onChange={handleStatusChange}
                        allowedStatuses={allowedStatuses}
                    />
                )}
                <EnchantedDatePicker
                    initialDateFrom={startDate}
                    initialDateTo={dueDate}
                    onDateRangeSelected={dateRange => {
                        onDatesChange(dateRange);
                    }}
                >
                    <DatePickerButton value={getDateRangeString(startDate, dueDate)} />
                </EnchantedDatePicker>

                {isInitialShown && (
                    <ExpandableInitialEstimateInput
                        initialEstimate={initialEstimate}
                        onChange={onInitialEstimateChange}
                        className={styles.estimateInputTrigger}
                    />
                )}

                <EnhancedPickUserCombobox
                    data={allowedUsers}
                    value={selectedUsers}
                    onChange={handleUserChange}
                    position="bottom-start"
                    middlewares={{ flip: { mainAxis: false }, shift: { crossAxis: true } }}
                    loading={isUsersLoading}
                >
                    {({ toggleDropdown }) => (
                        <FilterButton
                            $active={selectedUsers.length > 0}
                            onClick={() => {
                                toggleDropdown();
                            }}
                        >
                            {selectedUsers.length > 0 ? (
                                <UserAvatarGroup
                                    users={selectedUsers}
                                    size="xs"
                                    max={1}
                                    onUserRemoved={handleUserChange}
                                />
                            ) : (
                                <>
                                    <UserGroupIcon style={{ width: '12px', height: '12px' }} />
                                    Исполнители
                                </>
                            )}
                        </FilterButton>
                    )}
                </EnhancedPickUserCombobox>
            </ActionRow>
            <BottomActions>
                <Button onClick={onTaskCreate} loading={isLoading} disabled={!isFormValid}>
                    Создать таск
                </Button>
            </BottomActions>
        </>
    );
};

type FilterButtonProps = {
    $active?: boolean;
};

const FilterButton = styled.button<FilterButtonProps>`
    align-self: stretch;
    border-radius: 4px;
    display: flex;
    min-height: 24px;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
    justify-content: center;
    margin: auto 0;
    padding: 0 10px 0 8px;
    border: 1px solid #dee2e6;
    font: inherit;
    cursor: pointer;
    height: 32px;
    background-color: transparent;
    color: #495057;
    font-size: 14px;
    font-weight: 400;

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    &:not(:disabled) {
        &:hover {
            border-color: rgb(34 139 230 / 80%);
            background-color: rgb(34 139 230 / 8%);
            color: rgb(76 110 245 / 80%);
        }

        ${({ $active }) =>
            $active === true &&
            css`
                background-color: rgb(34 139 230 / 12%);
                color: rgb(76 110 245 / 100%);
                border-color: rgb(34 139 230 / 100%);
            `}
    }
`;
