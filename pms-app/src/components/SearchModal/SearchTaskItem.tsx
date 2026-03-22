import type { FC, MouseEvent } from 'react';

import { Tooltip } from '@mantine/core';

import { useUnit } from 'effector-react';

import { styled } from 'styled-components';

import { searchModalClosed } from '~/store/search/model';

import type { HomeTask } from '~/types/task/Task';

import { formatRelativeDate, getColorByDate } from '~/utils/dateUtils';
import { ISODateIso } from '~/utils/opaque/iso-date';
import { getStringStatusText } from '~/utils/taskStatusUtils';
import { formatTaskTimeEstimate } from '~/utils/taskUtils';

import { useTaskNavigation } from '~/hooks/useTaskNavigation';

import { TaskIconNew } from '../TaskIcon';

type SearchTaskItemProps = {
    task: HomeTask;
};

const Due: FC<Pick<SearchTaskItemProps['task'], 'dueDate'>> = ({ dueDate }) => {
    if (dueDate === null) return null;
    const due = ISODateIso.from(dueDate);
    return <DueDate color={getColorByDate(due)}>{formatRelativeDate(due)}</DueDate>;
};

export const SearchTaskItem: FC<SearchTaskItemProps> = ({
    task: { id, name, isMilestone, status, totalTime, estimate, dueDate },
}) => {
    const { navigateToTask } = useTaskNavigation();
    const onModalClose = useUnit(searchModalClosed);

    const handleClick = (e: MouseEvent) => {
        e.preventDefault();
        navigateToTask(id);
        onModalClose();
        (e.target as HTMLElement).blur();
    };

    return (
        <TaskWrapper onClick={handleClick}>
            <TaskInfo>
                <Tooltip
                    label={getStringStatusText(status.name)}
                    withArrow
                    transitionProps={{ transition: 'fade', duration: 200 }}
                    position="top"
                >
                    <TaskIconWrapper>
                        <TaskIconNew status={status} isMilestone={isMilestone} />
                    </TaskIconWrapper>
                </Tooltip>
                <TaskDetails>
                    <TaskName>{name}</TaskName>
                    <TaskTime>
                        {formatTaskTimeEstimate(
                            totalTime !== null ? Math.floor(totalTime / 60) : null,
                            estimate,
                        )}
                    </TaskTime>
                </TaskDetails>
            </TaskInfo>
            <Due {...{ dueDate }} />
        </TaskWrapper>
    );
};

const TaskWrapper = styled.div`
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 12px 0;
    cursor: pointer;
    border-bottom: 1px solid #e9ecef;

    &:hover {
        background-color: #f8f9fa;
    }
`;

const TaskInfo = styled.div`
    display: flex;
    align-items: center;
`;

const TaskIconWrapper = styled.div`
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;
`;

const TaskDetails = styled.div`
    display: flex;
    flex-direction: row;
    gap: 8px;
    align-items: center;
    margin-left: 8px;
`;

const TaskName = styled.span`
    color: #212529;
    font:
        400 14px/1 Inter,
        sans-serif;
`;

const TaskTime = styled.span`
    color: #868e96;
    font:
        400 14px/1 Inter,
        sans-serif;
`;

const DueDate = styled.span<{ color: string }>`
    font:
        400 14px/1 Inter,
        sans-serif;
    color: ${({ color }) => color};
`;
