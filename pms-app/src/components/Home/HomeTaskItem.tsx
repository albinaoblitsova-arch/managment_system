import type { CSSProperties, FC, MouseEvent } from 'react';
import { useEffect, useRef, useState } from 'react';

import { ActionIcon, Text, Tooltip } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';

import { useUnit } from 'effector-react';

import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { IconGripVertical } from '@tabler/icons-react';
import { Link } from 'react-router-dom';
import { styled } from 'styled-components';

import type { UserHomeModel } from '~/store/home/model/factory';
import { $isAirEnabled } from '~/store/settings/model';

import type { HomeTask } from '~/types/task/Task';
import { TaskSpecialActionPermission } from '~/types/task/TaskSpecialActionPermission';
import type { TaskStatusNew } from '~/types/task/TaskStatus';
import { TaskStatus } from '~/types/task/TaskStatus';
import { TaskType } from '~/types/task/TaskType';

import { formatRelativeDate, getColorByDate } from '~/utils/dateUtils';
import { ISODateIso, NullableISODateIso } from '~/utils/opaque/iso-date';
import { getStringStatusText } from '~/utils/taskStatusUtils';
import { formatTaskTimeEstimate } from '~/utils/taskUtils';

import { useTaskNavigation } from '~/hooks/useTaskNavigation';

import {
    EnchantedDatePicker,
    type EnchantedDatePickerProps,
} from '~/components/EnchantedDatepicker/EnchantedDatePicker';
import { VacationEnchantedDatePicker } from '~/components/EnchantedDatepicker/VacationEnchantedDatePicker';

import { media } from '~/styles/media';

import Deadline from '~/assets/icons/date-plus.svg?react';

import { DeadlineButton } from '../shared/DeadlineButton';
import { StatusCombobox } from '../StatusCombobox';
import { TaskIconNew } from '../TaskIcon';

type HomeTaskItemProps = {
    task: HomeTask;
    home: UserHomeModel;
};

type DueDateProps = {
    color: string;
    $isActive?: boolean;
};

const Due: FC<Pick<HomeTaskItemProps['task'], 'dueDate'> & { isOpen: boolean }> = ({
    dueDate,
    isOpen,
}) => {
    if (dueDate === null)
        return (
            <DeadlineButton isActive={isOpen}>
                <Deadline />
            </DeadlineButton>
        );
    const date = ISODateIso.from(dueDate);
    return (
        <DueDate color={getColorByDate(date)} $isActive={isOpen}>
            {formatRelativeDate(date)}
        </DueDate>
    );
};

export const HomeTaskItem: FC<HomeTaskItemProps> = ({
    task,
    task: {
        id,
        status,
        allowedTaskStatuses,
        isMilestone,
        name,
        totalTime,
        estimate,
        startDate,
        dueDate,
        specialActionPermissions,
        type,
    },
    home,
}) => {
    const [localStatus, setLocalStatus] = useState<TaskStatusNew>(status);
    const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const isTouchDevice = useMediaQuery(media.touchQuery) ?? false;

    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id,
        data: {
            type: 'task',
            task,
        },
    });

    const { getTaskRoute } = useTaskNavigation();
    const { onStatusUpdate, onRangeUpdate } = useUnit({
        onStatusUpdate: home.statusUpdateInitiated,
        onRangeUpdate: home.rangeUpdateInitiated,
    });

    const isAirEnabled = useUnit($isAirEnabled);

    const updateTaskStatus = (newStatus: TaskStatusNew) => {
        onStatusUpdate({ id, status: newStatus.name });
    };

    const handleStatusChange = (value: TaskStatusNew[]) => {
        const [newStatus] = value;
        if (newStatus === undefined) return;
        setLocalStatus(newStatus);

        if (closeTimeoutRef.current !== null) {
            clearTimeout(closeTimeoutRef.current);
            closeTimeoutRef.current = null;
        }

        const isClosingTask =
            // eslint-disable-next-line @typescript-eslint/no-unsafe-enum-comparison -- its ok
            localStatus.name !== TaskStatus.CLOSED && newStatus.name === TaskStatus.CLOSED;

        if (!isClosingTask) {
            updateTaskStatus(newStatus);
            return;
        }

        closeTimeoutRef.current = setTimeout(() => {
            updateTaskStatus(newStatus);
        }, 5000);
    };

    const handleDateRangeChange = ([start, end]: [Date | null, Date | null]) => {
        onRangeUpdate({
            id: task.id,
            start_date: NullableISODateIso.to(start),
            due_date: NullableISODateIso.to(end),
        });
    };

    const handleLinkClick = (e: MouseEvent) => {
        // Если было перетаскивание, предотвращаем переход
        if (isDragging) {
            e.preventDefault();
            e.stopPropagation();
        }
    };

    const style: CSSProperties = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.5 : 1,
        cursor: type === TaskType.Vacation ? 'pointer' : 'grab',
    };

    const dragHandlerProps = {
        ...attributes,
        ...listeners,
    };

    const datePickerProps: Omit<EnchantedDatePickerProps, 'children'> = {
        initialDateFrom: startDate ? ISODateIso.from(startDate) : null,
        initialDateTo: dueDate ? ISODateIso.from(dueDate) : null,
        onDateRangeSelected: dateRange => {
            handleDateRangeChange(dateRange);
        },
        startDateDisabled: !specialActionPermissions.includes(
            TaskSpecialActionPermission.CanChangeStartDate,
        ),
        dueDateDisabled: !specialActionPermissions.includes(
            TaskSpecialActionPermission.CanChangeDueDate,
        ),
    };

    useEffect(() => {
        setLocalStatus(status);
    }, [status]);

    return (
        <TaskWrapper
            ref={setNodeRef}
            {...(!isTouchDevice && type !== TaskType.Vacation ? dragHandlerProps : {})}
            style={style}
        >
            <TaskContainer $isAirEnabled={isAirEnabled}>
                <StatusCombobox
                    allowedStatuses={allowedTaskStatuses}
                    value={[localStatus]}
                    onChange={handleStatusChange}
                    disabled={
                        !specialActionPermissions.includes(
                            TaskSpecialActionPermission.CanChangeStatus,
                        )
                    }
                >
                    {({ toggleDropdown }) => (
                        <Tooltip
                            label={getStringStatusText(localStatus.name)}
                            withArrow
                            transitionProps={{ transition: 'fade', duration: 200 }}
                            position="top"
                            offset={0}
                        >
                            <ActionIcon
                                variant="transparent"
                                size="md"
                                onClick={toggleDropdown}
                                style={{ height: '100%' }}
                            >
                                <TaskIconNew status={localStatus} isMilestone={isMilestone} />
                            </ActionIcon>
                        </Tooltip>
                    )}
                </StatusCombobox>
                <TaskLink to={getTaskRoute(id)} onClick={handleLinkClick}>
                    <TaskInfo>
                        <TaskDetails>
                            <Text size="sm" lineClamp={1}>
                                {name}
                            </Text>
                            <TaskTime>
                                {formatTaskTimeEstimate(
                                    totalTime !== null ? Math.floor(totalTime / 60) : null,
                                    estimate,
                                )}
                            </TaskTime>
                        </TaskDetails>
                    </TaskInfo>
                </TaskLink>
                {type === TaskType.Vacation ? (
                    <VacationEnchantedDatePicker {...datePickerProps}>
                        {({ isOpen }) => <Due {...{ dueDate, isOpen }} />}
                    </VacationEnchantedDatePicker>
                ) : (
                    <EnchantedDatePicker {...datePickerProps}>
                        {({ isOpen }) => <Due {...{ dueDate, isOpen }} />}
                    </EnchantedDatePicker>
                )}
                {isTouchDevice ? (
                    <ActionIcon
                        variant="light"
                        size="sm"
                        color="gray"
                        style={{ touchAction: 'none' }}
                        {...dragHandlerProps}
                    >
                        <IconGripVertical />
                    </ActionIcon>
                ) : null}
            </TaskContainer>
        </TaskWrapper>
    );
};

const TaskWrapper = styled.li`
    display: flex;
    align-items: stretch;
    border-bottom: 1px solid var(--mantine-color-gray-2);
    transition: background-color 0.2s ease;

    &:hover {
        ${media.noTouch('background-color: var(--mantine-color-gray-0);')}
    }

    &:last-child {
        border-bottom: none;
    }
`;

const TaskContainer = styled.div<{ $isAirEnabled: boolean }>`
    flex-grow: 1;
    position: relative;
    align-items: center;
    display: flex;
    gap: 8px;
    height: ${props => (props.$isAirEnabled ? '48px' : '40px')};
    transition: height 0.2s ease;
`;

const TaskLink = styled(Link)`
    flex-grow: 1;
    display: flex;
    justify-content: space-between;
    align-items: center;
    text-decoration: none;
    color: inherit;
    cursor: pointer;
    outline: none;
    height: 100%;

    &:focus {
        box-shadow: 0 0 0 2px rgb(0 123 255 / 25%);
    }

    &:focus:not(:focus-visible) {
        outline: none;
        box-shadow: none;
    }
`;

const TaskInfo = styled.div`
    display: flex;
    align-items: center;
    height: 100%;
`;

const TaskDetails = styled.div`
    display: flex;
    flex-direction: row;
    gap: 8px;
    align-items: center;
    height: 100%;
`;

const TaskTime = styled.span`
    color: var(--mantine-color-gray-6);
    font:
        400 var(--mantine-font-size-sm) / 1 Inter,
        sans-serif;
`;

const DueDate = styled.span<DueDateProps>`
    font:
        400 var(--mantine-font-size-sm) / 1 Inter,
        sans-serif;
    color: ${({ color }) => color};
    transition: opacity 0.2s ease;
    height: 100%;
    display: flex;
    align-items: center;
    opacity: ${props => (props.$isActive === true ? 0.5 : 1)};

    &:hover {
        opacity: 0.5;
    }
`;
