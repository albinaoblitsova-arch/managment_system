import { type FC, useMemo } from 'react';

import { Button } from '@mantine/core';
import { DatePickerInput } from '@mantine/dates';

import { useUnit } from 'effector-react';

import { $currentUser } from '~/store/user/model';
import {
    $currentUserVacationTaskConstraints,
    $userVacationTaskConstraints,
    getVacationTaskConstraintsQuery,
} from '~/store/vacations/constraints';
import {
    $allowedStatuses,
    $allowedUsers,
    $isTaskCreationInProgress,
    $isUsersLoading,
    descriptionField,
    dueDateField,
    startDateField,
    statusField,
    taskCreationStarted,
} from '~/store/vacations/creation';
import { $vacationSelectedUser, vacationUserSelected } from '~/store/vacations/filters';

import type { ShortUserInfo } from '~/api/user/contracts';
import type { VacationDateRangeType } from '~/api/vacations/contracts';
import { VacationTaskConstraintPermission } from '~/api/vacations/contracts';

import { getCurrentRangeType } from '~/utils/vacations/ranges';
import {
    changeVacationEndDate,
    changeVacationStartDate,
    getBannedRanges,
} from '~/utils/vacations/vacation-dates-validate';

import {
    ClearButton,
    ClearButtonPlaceholder,
} from '~/components/EnchantedDatepicker/EnchantedDatePicker';
import { EnhancedPickUserCombobox } from '~/components/EnhancedPickUserCombobox';
import { FilterButton } from '~/components/Project/FilterButton';
import { TextEditor } from '~/components/shared/TextEditor/TextEditor';
import { NewTaskStatusButton } from '~/components/TaskCreationModal/NewTaskStatusButton';
import {
    ActionRow,
    BottomActions,
    TextEditorContainer,
} from '~/components/TaskCreationModal/TaskCreationModal';
import styles from '~/components/TaskCreationModal/TaskCreationModal.module.scss';
import { UserAvatarGroup } from '~/components/UserAvatarGroup';

import CalendarIcon from '~/assets/icons/calendar.svg?react';
import ClearIcon from '~/assets/icons/clear.svg?react';

export const VacationTaskCreationForm: FC = () => {
    const {
        isLoading,
        onTaskCreate,

        allowedUsers,
        currentUser,

        selectedUser,
        onUserChanged,
        isUsersLoading,

        allowedStatuses,

        status,
        onStatusChange,

        description,
        onDescriptionChange,

        startDate,
        dueDate,
        onStartDateChanged,
        onDueDateChanged,

        currentUserVacationTaskConstraints: { permissions },
        selectedUserVacationTaskConstraints,
        selectedUserVacationTaskConstraints: { ranges, daysLeftThisYear, daysLeftNextYear },
        getVacationTaskConstraints,
    } = useUnit({
        isLoading: $isTaskCreationInProgress,
        onTaskCreate: taskCreationStarted,

        allowedUsers: $allowedUsers,
        currentUser: $currentUser,

        selectedUser: $vacationSelectedUser,
        onUserChanged: vacationUserSelected,
        isUsersLoading: $isUsersLoading,

        allowedStatuses: $allowedStatuses,

        status: statusField.$value,
        onStatusChange: statusField.change,

        description: descriptionField.$value,
        onDescriptionChange: descriptionField.change,

        startDate: startDateField.$value,
        dueDate: dueDateField.$value,
        onStartDateChanged: startDateField.change,
        onDueDateChanged: dueDateField.change,

        currentUserVacationTaskConstraints: $currentUserVacationTaskConstraints,
        selectedUserVacationTaskConstraints: $userVacationTaskConstraints,
        getVacationTaskConstraints: getVacationTaskConstraintsQuery.start,
    });

    const bannedRangesTypes: VacationDateRangeType[] = getBannedRanges(permissions);

    const handleUserChange = (selectedUsers: ShortUserInfo[]) => {
        getVacationTaskConstraints({ for_user_id: selectedUsers[0]?.id ?? '' });
        onUserChanged(selectedUsers[0] ?? null);
    };

    const handleReset = () => {
        getVacationTaskConstraints({ for_user_id: currentUser?.id ?? '' });
        onUserChanged(null);
    };

    const handleEndDateChanged = (date: Date | null) => {
        changeVacationEndDate(
            date,
            startDate,
            onDueDateChanged,
            onStartDateChanged,
            permissions,
            selectedUserVacationTaskConstraints,
            bannedRangesTypes,
        );
    };

    const handleStartDateChanged = (date: Date | null) => {
        changeVacationStartDate(
            date,
            dueDate,
            onDueDateChanged,
            onStartDateChanged,
            permissions,
            selectedUserVacationTaskConstraints,
            bannedRangesTypes,
        );
    };

    const isFormValid = useMemo(
        () => selectedUser !== null && status !== null && startDate !== null && dueDate !== null,
        [selectedUser, status, startDate, dueDate],
    );

    const actualStatus = status ?? allowedStatuses[0];

    return (
        <>
            <p className={styles.vacationFormTitle}>{`${selectedUser?.tag ?? ''} - Vacation`}</p>
            <div className={styles.vacationFormInfoBlock}>
                <p
                    className={styles.vacationFormInfoItem}
                >{`Осталось дней в этом году: ${daysLeftThisYear}`}</p>
                <p
                    className={styles.vacationFormInfoItem}
                >{`Осталось дней в следующем году: ${daysLeftNextYear}`}</p>
            </div>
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
                        onChange={onStatusChange}
                        allowedStatuses={allowedStatuses}
                        className={styles.statusButton}
                    />
                )}
                <DatePickerInput
                    flex={0}
                    leftSection={<CalendarIcon />}
                    rightSection={
                        startDate !== null ? (
                            <ClearButton
                                onClick={() => {
                                    onStartDateChanged(null);
                                }}
                            >
                                <ClearIcon width={16} height={16} />
                            </ClearButton>
                        ) : (
                            <ClearButtonPlaceholder />
                        )
                    }
                    popoverProps={{ withinPortal: true }}
                    valueFormat="DD.MM.YYYY"
                    placeholder="Дата начала"
                    value={startDate}
                    onChange={handleStartDateChanged}
                    miw={204}
                    maw={204}
                    excludeDate={date =>
                        bannedRangesTypes.includes(getCurrentRangeType(date, ranges))
                    }
                />

                <DatePickerInput
                    flex={0}
                    leftSection={<CalendarIcon />}
                    rightSection={
                        dueDate !== null ? (
                            <ClearButton
                                onClick={() => {
                                    onDueDateChanged(null);
                                }}
                            >
                                <ClearIcon width={16} height={16} />
                            </ClearButton>
                        ) : (
                            <ClearButtonPlaceholder />
                        )
                    }
                    popoverProps={{ withinPortal: true }}
                    valueFormat="DD.MM.YYYY"
                    placeholder="Дата окончания"
                    allowDeselect
                    value={dueDate}
                    onChange={handleEndDateChanged}
                    miw={204}
                    maw={204}
                    excludeDate={date =>
                        bannedRangesTypes.includes(getCurrentRangeType(date, ranges))
                    }
                />

                <EnhancedPickUserCombobox
                    data={allowedUsers}
                    value={selectedUser === null ? [] : [selectedUser]}
                    onChange={handleUserChange}
                    singleChoice
                    disabled={
                        !permissions.includes(
                            VacationTaskConstraintPermission.CanCreateForOtherPeople,
                        )
                    }
                    loading={isUsersLoading}
                >
                    {({ toggleDropdown }) => (
                        <FilterButton
                            $active={allowedUsers.length > 0}
                            onClick={() => {
                                toggleDropdown();
                            }}
                            style={{
                                height: '36px',
                            }}
                        >
                            {selectedUser !== null ? (
                                <UserAvatarGroup
                                    users={[selectedUser]}
                                    max={1}
                                    onUserRemoved={handleReset}
                                />
                            ) : (
                                'Не выбрано'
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
