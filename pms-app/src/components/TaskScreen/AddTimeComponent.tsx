import type { FC, KeyboardEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

import { Button, Group, Text, TextInput } from '@mantine/core';
import { DateInput } from '@mantine/dates';

import { useUnit } from 'effector-react';

import { constVoid } from 'fp-ts/function';

import { isSameYear } from 'date-fns';
import { styled } from 'styled-components';

import { $users } from '~/store/private/model';
import { useNow } from '~/store/shared/current-date/model';
import { taskDetailsModel } from '~/store/task-details';
import type { EditMode } from '~/store/task-details/actions/time-tracking';
import { $currentUser } from '~/store/user/model';

import type { ShortUserInfo } from '~/api/user/contracts';

import { ISODateIso } from '~/utils/opaque/iso-date';
import { useCurrentUserRights } from '~/utils/projectUtils';

import { EnhancedPickUserCombobox } from '~/components/EnhancedPickUserCombobox';

import { media } from '~/styles/media';

import type { TimeValue } from '../TimeInput';
import { TimeInput } from '../TimeInput';

type AddTimeComponentProps = {
    className?: string;
    taskId: string;
};

const timeTrackingModel = taskDetailsModel.actions.timeTracking;

const defaultTimeValue = null;

const StyledAddTimeComponent = styled.div`
    font-size: 14px;
    color: #868e96;
    font-weight: 400;
    line-height: 1;
`;

const Title = styled(Text)`
    font-weight: 500;
    font-size: 16px;
    margin-bottom: 16px;
    color: #333333;
`;

const ContentWrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
`;

const InputGroup = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 24px;

    @container (width < 30em) {
        flex-flow: column;
    }
`;

const Label = styled.label`
    width: 100px;
    font-weight: 500;
    color: #333333;
    padding-top: 9px;
`;

const InputsWrapper = styled.div`
    display: flex;
    gap: 16px;
    flex: 1;

    @container (width < 30em) {
        flex-flow: column;
    }
`;

const StyledTimeInput = styled(TimeInput)`
    flex: 1;
    height: 36px;
    border: 1px solid #ced4da;
    border-radius: 4px;
    padding: 0 12px;
    ${media.noTouchFontSize('14px')}
    color: #495057;
    background-color: #ffffff;

    &:focus {
        border-color: #228be6;
    }
`;

const StyledDateInput = styled(DateInput)`
    flex: 1;

    ${media.touch('--input-fz: 1rem')}
`;

const StyledTextInput = styled(TextInput)`
    flex: 1;
    cursor: pointer;

    input {
        border: 1px solid #ced4da;
        border-radius: 4px;
        background-color: #ffffff;
        padding: 0 12px;
        height: 36px;
        color: #495057;
        font-size: 14px;

        &:focus {
            border-color: #228be6;
        }
    }
`;

const ButtonGroup = styled(Group)`
    justify-content: space-between;
    margin-top: 24px;
`;

export const AddTimeComponent: FC<AddTimeComponentProps> = ({ className, taskId }) => {
    const { currentTime, currentTime: defaultDate } = useNow();
    const {
        editMode,
        onClose,

        currentUser,
        users: assignees,

        createTimeRecord,
        updateTimeRecord,

        isCreating,
        isUpdating,
    } = useUnit({
        currentUser: $currentUser,
        users: $users,

        editMode: timeTrackingModel.$editMode,
        onClose: timeTrackingModel.timeSectionClosed,

        createTimeRecord: timeTrackingModel.createTimeRecordInitiated,
        updateTimeRecord: timeTrackingModel.updateTimeRecordInitiated,

        isCreating: timeTrackingModel.$isTimeRecordCreating,
        isUpdating: timeTrackingModel.$isTimeRecordUpdating,
    });

    const isLoading = isCreating || isUpdating;

    const timeInputRef = useRef<HTMLInputElement>(null);

    const [timeValue, setTimeValue] = useState<TimeValue | null>(defaultTimeValue);

    const { canLogForOthers, canLogAtDate } = useCurrentUserRights();

    const [date, setDate] = useState<Date | null>(() => defaultDate);

    const [selectedAssignees, setSelectedAssignees] = useState<ShortUserInfo[]>([]);
    const [selectedUser, setSelectedUser] = useState<ShortUserInfo | null>(
        assignees.find(({ id }) => id === editMode?.userId) ?? null,
    );

    const [editingRef, setEditingRef] = useState<EditMode | null>(editMode);

    useEffect(() => {
        setEditingRef(editMode);
        if (editMode === null) {
            setTimeValue(defaultTimeValue);
            setDate(defaultDate);
        } else {
            const { preselectedDate, timeRecordedInSeconds } = editMode;
            setDate(preselectedDate);
            setTimeValue({
                hours: Math.floor(timeRecordedInSeconds / 3600),
                minutes: Math.floor((timeRecordedInSeconds % 3600) / 60),
            });
        }
    }, [editMode, defaultDate]);

    useEffect(() => {
        const inputRef = timeInputRef.current;
        if (!inputRef) return;
        queueMicrotask(() => {
            inputRef.focus();
        });
    }, []);

    const handleTimeChange = (value: { hours: number; minutes: number } | { error: string }) => {
        if ('error' in value) {
            setTimeValue(null);
        } else {
            setTimeValue(value);
        }
    };

    const handleDateChange = (value: Date | null) => {
        setDate(value);
    };

    const handleSave = () => {
        const userToLog = canLogForOthers && selectedUser ? selectedUser : currentUser;

        if (!date || !userToLog) {
            return;
        }

        const timeInSeconds =
            timeValue === null ? 0 : timeValue.hours * 3600 + timeValue.minutes * 60;

        if (editingRef) {
            updateTimeRecord({
                id: editingRef.timeRecordId,
                task_id: taskId,
                date: ISODateIso.to(date),
                time_in_seconds: timeInSeconds,
                user: userToLog,
            });
        } else {
            createTimeRecord({
                task_id: taskId,
                time_in_seconds: timeInSeconds,
                date: ISODateIso.to(date),
                user: userToLog,
            });
        }

        setEditingRef(null);
    };

    const handleKeyPress = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.key === 'Enter' && timeValue && date && !isLoading) {
            handleSave();
        }
    };

    const onAssigneesChange = (newAssignees: ShortUserInfo[]) => {
        setEditingRef(null);

        setSelectedAssignees(newAssignees);
        setSelectedUser(
            newAssignees.length > 0 && newAssignees[0] !== undefined ? newAssignees[0] : null,
        );
    };

    const isEditMode = editMode !== null;
    const isEditUser = isEditMode && currentUser !== null;
    const isEditCurrentUser = isEditUser && currentUser.id === editMode.userId;
    const isEditAnotherUser = isEditUser && currentUser.id !== editMode.userId;

    return (
        <StyledAddTimeComponent className={className}>
            <Title>{isEditMode ? 'Редактировать запись' : 'Добавить время'}</Title>
            <ContentWrapper>
                {canLogForOthers && (!isEditCurrentUser || isEditAnotherUser) ? (
                    <InputGroup>
                        <Label>Пользователь</Label>
                        <InputsWrapper>
                            <EnhancedPickUserCombobox
                                disabled={isEditMode}
                                data={assignees}
                                value={selectedAssignees}
                                onChange={onAssigneesChange}
                                singleChoice
                            >
                                {({ toggleDropdown }) => (
                                    <StyledTextInput
                                        placeholder="Выберите пользователя"
                                        value={
                                            selectedUser !== null
                                                ? selectedUser.name
                                                : (currentUser?.name ?? '')
                                        }
                                        onClick={toggleDropdown}
                                        readOnly
                                    />
                                )}
                            </EnhancedPickUserCombobox>
                        </InputsWrapper>
                    </InputGroup>
                ) : null}
                <InputGroup>
                    <Label>Время</Label>
                    <InputsWrapper>
                        <StyledTimeInput
                            ref={timeInputRef}
                            onChange={handleTimeChange}
                            placeholder="2h 30m, 2.5, 2:30"
                            onBlur={constVoid}
                            onKeyDown={handleKeyPress}
                            defaultValue={timeValue ?? undefined}
                        />
                        <StyledDateInput
                            value={date}
                            valueFormat={
                                date === null
                                    ? undefined
                                    : isSameYear(currentTime, date)
                                      ? 'D MMM'
                                      : 'D MMM YYYY'
                            }
                            onChange={handleDateChange}
                            excludeDate={day =>
                                !canLogAtDate(
                                    day,
                                    selectedUser?.id === currentUser?.id || selectedUser === null,
                                )
                            }
                        />
                    </InputsWrapper>
                </InputGroup>
            </ContentWrapper>
            <ButtonGroup>
                <Button variant="outline" onClick={onClose} disabled={isLoading}>
                    Отменить
                </Button>
                <Button
                    color="green"
                    disabled={(editMode === null && timeValue === null) || !date || isLoading}
                    onClick={handleSave}
                    loading={isLoading}
                >
                    Сохранить
                </Button>
            </ButtonGroup>
        </StyledAddTimeComponent>
    );
};
