import type { FC } from 'react';
import { useCallback } from 'react';

import { useStoreMap, useUnit } from 'effector-react';

import { flow } from 'fp-ts/function';
import * as RA from 'fp-ts/ReadonlyArray';

import { isBefore } from 'date-fns';
import { css, styled } from 'styled-components';

import { useNow } from '~/store/shared/current-date/model';
import { hideNearlyExceededWarningModel, taskDetailsModel } from '~/store/task-details';

import { getEstimateStatus } from '~/types/task/Estimate';
import { TaskSpecialActionPermission } from '~/types/task/TaskSpecialActionPermission';
import { TaskType } from '~/types/task/TaskType';

import { formatRelativeDate } from '~/utils/dateUtils';
import { isProjectsList } from '~/utils/projectUtils';
import { emptyTaskStatus } from '~/utils/taskStatusUtils';
import { getNullableTaskFields } from '~/utils/taskUtils';

import { useTaskInputScroll } from '~/pages/TaskPage/use-inputs-scroll';

import type { EnchantedDatePickerProps } from '~/components/EnchantedDatepicker/EnchantedDatePicker';
import { EnchantedDatePicker } from '~/components/EnchantedDatepicker/EnchantedDatePicker';
import { VacationEnchantedDatePicker } from '~/components/EnchantedDatepicker/VacationEnchantedDatePicker';
import { EstimateInfo } from '~/components/TaskScreen/Estimate/EstimateInfo/EstimateInfo';
import { EstimateSelector } from '~/components/TaskScreen/Estimate/EstimateSelector/EstimateSelector';

import ClearIcon from '~/assets/icons/clear.svg?react';

import { EnhancedPickUserCombobox } from '../EnhancedPickUserCombobox';
import { NewTaskStatusButton } from '../TaskCreationModal/NewTaskStatusButton';
import { UserAvatarGroup } from '../UserAvatarGroup';

const assigneesModel = taskDetailsModel.actions.updateAssignees.task;
const statusModel = taskDetailsModel.actions.updateStatus.task;
const rangeModel = taskDetailsModel.actions.updateRange.task;
const estimateModel = taskDetailsModel.actions.updateEstimate;

const StyledTaskProperties = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 16px;
    font-weight: 400;
    justify-content: flex-start;
    flex-wrap: wrap;
    container-type: inline-size;

    @container (width < 30em) {
        flex-flow: column;
    }
`;

const Column = styled.div`
    flex: 1;
    display: grid;
    grid-gap: 16px;
    grid-template-columns: auto 1fr;
    align-items: center;
`;

const Label = styled.label`
    color: #868e96;
    font-size: 14px;
    line-height: 1;
`;

const DeadlineButton = styled.button<{ $isOverdue: boolean }>`
    background: none;
    border: none;
    cursor: pointer;
    font-size: 14px;
    border-radius: 4px;
    transition: background-color 0.3s;
    color: ${props => (props.$isOverdue ? '#dc3545' : '#212529')};
    padding: 4px 30px 4px 8px;
    width: 100%;
    text-align: left;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;

    &:hover {
        background-color: #f1f3f5;
    }
`;

const FilterButton = styled.div<{ $active: boolean }>`
    display: flex;
    min-height: 24px;
    align-items: center;
    white-space: nowrap;
    font: inherit;
    cursor: pointer;
    color: #495057;
    background-color: transparent;
    height: 32px;
    width: fit-content;
    font-size: 14px;
    font-weight: 400;

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    &:not(:disabled) {
        &:hover {
            color: rgb(76 110 245 / 80%);
        }

        ${({ $active }) =>
            $active &&
            css`
                color: rgb(76 110 245 / 100%);
            `}
    }
`;

const ClearButton = styled.button`
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
`;

const DatepickerArea = styled.div`
    display: flex;
    align-items: center;
`;

const CustomInput: FC = () => {
    const { range } = useUnit({ range: rangeModel.$range });

    const { currentTime } = useNow();

    const isDateOverdue = useCallback(
        (startDate: Date | null, endDate: Date | null) => {
            const today = currentTime;
            today.setHours(0, 0, 0, 0);

            if (endDate) {
                return isBefore(endDate, today);
            } else if (startDate) {
                return isBefore(startDate, today);
            }

            return false;
        },
        [currentTime],
    );

    return (
        <DeadlineButton
            $isOverdue={isDateOverdue(range.startDate, range.dueDate)}
            style={{
                padding: '4px 8px 4px 0px',
                borderRadius: '4px',
                cursor: 'pointer',
                fontSize: '14px',
                width: '100%',
                textAlign: 'left',
            }}
        >
            {range.dueDate
                ? range.startDate
                    ? `${formatRelativeDate(range.startDate)} - ${formatRelativeDate(range.dueDate)}`
                    : formatRelativeDate(range.dueDate)
                : range.startDate
                  ? formatRelativeDate(range.startDate)
                  : 'Выберите дату'}
        </DeadlineButton>
    );
};

export const TaskProperties: FC = () => {
    const {
        assignableUsers,
        range,
        rangeDropdownOpen,
        onRangeDropdownOpenChange,
        onAssigneesUpdate,
        onStatusChange,
        onDateRangeChange,

        isEstimateEditing,
        onEstimateChange,
        onEstimateEditStart,
        onEstimateEditEnd,

        isNearlyExceededWarningHidden,
        hideNearlyExceededWarning,
    } = useUnit({
        assignableUsers: taskDetailsModel.$assignableUsers,
        range: rangeModel.$range,
        rangeDropdownOpen: rangeModel.taskRangeDropdown.$isOpen,
        onRangeDropdownOpenChange: rangeModel.taskRangeDropdown.set,

        onAssigneesUpdate: assigneesModel.updateInitiated,
        onStatusChange: statusModel.updateInitiated,
        onDateRangeChange: rangeModel.updateInitiated,

        isEstimateEditing: estimateModel.$isEditing,
        onEstimateChange: estimateModel.updateInitiated,
        onEstimateEditStart: estimateModel.editStarted,
        onEstimateEditEnd: estimateModel.editEnded,

        isNearlyExceededWarningHidden:
            hideNearlyExceededWarningModel.$isNearlyExceededWarningHidden,

        hideNearlyExceededWarning: hideNearlyExceededWarningModel.hideNearlyExceededWarning,
    });

    const {
        allowedTaskStatuses,
        status,
        assignee,
        estimate,
        type,
        subtasks,
        timeSpent,
        project,
        specialActionPermissions: { startDateDisabled, dueDateDisabled, statusDisabled },
    } = useStoreMap(
        taskDetailsModel.$currentTask,
        flow(
            getNullableTaskFields([
                'allowedTaskStatuses',
                'status',
                'assignee',
                'estimate',
                'type',
                'children',
                'timeSpent',
                'project',
                'specialActionPermissions',
            ]),
            task => ({
                allowedTaskStatuses: task?.allowedTaskStatuses ?? [],
                assignee: task?.assignee ?? [],
                status: task?.status ?? emptyTaskStatus,
                estimate: task?.estimate ?? null,
                type: task?.type ?? TaskType.Regular,
                subtasks: task?.children ?? [],
                timeSpent: task?.timeSpent ?? 0,
                project: task?.project ?? null,
                specialActionPermissions: {
                    startDateDisabled: !(task?.specialActionPermissions ?? []).includes(
                        TaskSpecialActionPermission.CanChangeStartDate,
                    ),
                    dueDateDisabled: !(task?.specialActionPermissions ?? []).includes(
                        TaskSpecialActionPermission.CanChangeDueDate,
                    ),
                    statusDisabled: !(task?.specialActionPermissions ?? []).includes(
                        TaskSpecialActionPermission.CanChangeStatus,
                    ),
                },
            }),
        ),
    );

    const estimateStatus = getEstimateStatus(estimate, timeSpent);
    const isWarningHidden = estimateStatus === 'nearly-exceeded' && isNearlyExceededWarningHidden;
    const isInfoShown = RA.isEmpty(subtasks) && isProjectsList(project?.space) && !isWarningHidden;

    const estimateInputScroll = useTaskInputScroll('estimate');

    const handleDateRangeChange = (newDateRange: [Date | null, Date | null]) => {
        const [newStartDate, newEndDate] = newDateRange;

        onDateRangeChange({
            startDate: newStartDate,
            dueDate: newEndDate,
        });
    };

    const getDeadlineLabel = () => {
        if (range.startDate && range.dueDate) {
            return 'Даты';
        } else if (range.startDate) {
            return 'Дата начала';
        } else if (range.dueDate) {
            return 'Дата окончания';
        }
        return 'Даты';
    };

    const handleClearDateRange = () => {
        handleDateRangeChange([null, null]);
    };

    const showClearButton: boolean = range.startDate !== null || range.dueDate !== null;

    const datePickerProps: Omit<EnchantedDatePickerProps, 'children'> = {
        initialDateFrom: range.startDate,
        initialDateTo: range.dueDate,
        onDateRangeSelected: handleDateRangeChange,
        open: rangeDropdownOpen,
        onOpenChange: onRangeDropdownOpenChange,
        startDateDisabled,
        dueDateDisabled,
    };

    return (
        <StyledTaskProperties>
            <Column>
                <Label>Статус</Label>
                <NewTaskStatusButton
                    status={status}
                    allowedStatuses={allowedTaskStatuses}
                    onChange={onStatusChange}
                    disabled={statusDisabled}
                />
                <Label>{getDeadlineLabel()}</Label>
                <DatepickerArea>
                    {type === TaskType.Vacation ? (
                        <VacationEnchantedDatePicker {...datePickerProps}>
                            <CustomInput />
                        </VacationEnchantedDatePicker>
                    ) : (
                        <EnchantedDatePicker {...datePickerProps}>
                            <CustomInput />
                        </EnchantedDatePicker>
                    )}
                    {showClearButton ? (
                        <ClearButton onClick={handleClearDateRange}>
                            <ClearIcon width={16} height={16} />
                        </ClearButton>
                    ) : null}
                </DatepickerArea>
            </Column>
            <Column>
                <Label>Исполнитель</Label>
                <EnhancedPickUserCombobox
                    data={assignableUsers}
                    value={assignee}
                    onChange={onAssigneesUpdate}
                    disabled={type === TaskType.Vacation}
                >
                    {({ toggleDropdown }) => (
                        <FilterButton
                            $active={assignee.length > 0}
                            onClick={() => {
                                toggleDropdown();
                            }}
                        >
                            {assignee.length > 0 ? (
                                <UserAvatarGroup
                                    users={assignee}
                                    max={3}
                                    onUserRemoved={onAssigneesUpdate}
                                />
                            ) : (
                                'Не выбрано'
                            )}
                        </FilterButton>
                    )}
                </EnhancedPickUserCombobox>

                <EstimateSelector
                    ref={estimateInputScroll?.targetRef}
                    value={estimate}
                    onChange={onEstimateChange}
                    isEditing={isEstimateEditing}
                    onEditStart={onEstimateEditStart}
                    onEditEnd={onEstimateEditEnd}
                    onFocus={estimateInputScroll?.scrollIntoView}
                    status={estimateStatus}
                    disabled={type === TaskType.Vacation}
                />
                {isInfoShown && (
                    <EstimateInfo
                        timeSpent={timeSpent}
                        estimate={estimate}
                        status={estimateStatus}
                        onCloseClick={hideNearlyExceededWarning}
                    />
                )}
            </Column>
        </StyledTaskProperties>
    );
};
