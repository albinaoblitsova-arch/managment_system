import type { FC, ReactNode } from 'react';
import { useEffect, useRef, useState } from 'react';

import { useUnit } from 'effector-react';

import { constVoid } from 'fp-ts/function';

import { IconArrowDown, IconArrowUp } from '@tabler/icons-react';
import { css, styled } from 'styled-components';

import { $projectListType } from '~/store/project/info';

import { ListType } from '~/types/project/ListType';
import { SortType } from '~/types/SortType';

import { pluralizeRu } from '~/utils/stringUtils';
import { formatTaskTimeEstimate } from '~/utils/taskUtils';

import { CollapseButton } from '~/components/shared/CollapseButton';
import { AddTaskButton, ColumnHeader, TableHeader } from '~/components/TaskList/Tables';

import { vwSmallUp } from '~/styles/lib';

import Plus from '~/assets/icons/plus.svg';

type TaskGroupHeaderProps = {
    isCollapsed: boolean;
    onCollapse: () => void;
    widget: ReactNode;
    taskCount: number;
    timeInfo: { timeSpent: number; estimate: number } | null;
    dueDateSort: SortType | null;
    onDueDateSortChange: () => void;
    onAddTask: () => void;
    showLastComment: boolean;
    showInitial: boolean;
};

export const TaskGroupHeader: FC<TaskGroupHeaderProps> = ({
    dueDateSort,
    onDueDateSortChange,
    isCollapsed,
    onCollapse,
    widget,
    taskCount,
    timeInfo,
    onAddTask,
    showLastComment,
    showInitial,
}) => {
    const projectListType = useUnit($projectListType);

    const headerRef = useRef<HTMLDivElement>(null);
    const [isHeaderPinned, setIsHeaderPinned] = useState(false);

    useEffect(() => {
        if (!headerRef.current) return constVoid;

        const ref = headerRef.current;
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry !== undefined) setIsHeaderPinned(entry.intersectionRatio < 1);
            },
            {
                threshold: [1],
            },
        );

        observer.observe(ref);

        return () => {
            observer.unobserve(ref);
        };
    }, [headerRef]);

    return (
        <GroupHeader ref={headerRef} $sticky={isHeaderPinned}>
            <div
                style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: 8,
                    alignItems: 'center',
                }}
            >
                <CollapseButton onClick={onCollapse} isCollapsed={isCollapsed} />
                <GroupInfo>
                    {widget}
                    <TaskCount>{pluralizeRu(taskCount, ['задача', 'задачи', 'задач'])}</TaskCount>
                    {timeInfo ? (
                        <TotalTime>
                            {formatTaskTimeEstimate(
                                Math.floor(timeInfo.timeSpent / 60),
                                timeInfo.estimate,
                            )}
                        </TotalTime>
                    ) : null}
                </GroupInfo>
                {projectListType !== ListType.Vacation && (
                    <AddTaskButton onClick={onAddTask}>
                        <img src={Plus} alt="Add task" />
                        <span>Добавить задачу</span>
                    </AddTaskButton>
                )}
            </div>
            <Separator />
            {taskCount > 0 && !isCollapsed && (
                <>
                    <TableHeader>
                        <ColumnHeader style={{ flex: 1 }}>Название</ColumnHeader>
                        <ColumnHeader style={{ width: '96px' }}>Исполнитель</ColumnHeader>
                        {showInitial && (
                            <ColumnHeader style={{ width: '60px' }}>Initial</ColumnHeader>
                        )}
                        <ColumnHeader
                            style={{
                                width: showLastComment ? '78px' : '96px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                            }}
                            onClick={onDueDateSortChange}
                        >
                            Дедлайн
                            <SortIconContainer>
                                {dueDateSort === SortType.ASC ? (
                                    <IconArrowUp size={14} />
                                ) : dueDateSort === SortType.DESC ? (
                                    <IconArrowDown size={14} />
                                ) : null}
                            </SortIconContainer>
                        </ColumnHeader>
                        {showLastComment ? (
                            <ColumnHeader style={{ width: '250px' }}>Комментарий</ColumnHeader>
                        ) : null}
                        <OptionsHeader>{/* <AddTaskButtonShort isHome={false} /> */}</OptionsHeader>
                    </TableHeader>
                    <Separator $disabled={isHeaderPinned} />
                </>
            )}
        </GroupHeader>
    );
};

const Separator = styled.div<{ $disabled?: boolean }>`
    height: 1px;
    width: 100%;
    transition: background-color 0.1s;
    background-color: ${({ $disabled }) => ($disabled === true ? 'transparent' : '#e9ecef')};
`;

const GroupHeader = styled.header<{ $sticky?: boolean }>`
    display: flex;
    align-items: center;
    justify-content: flex-start;
    flex-wrap: wrap;
    position: sticky;
    top: -1px;
    background: white;
    z-index: 1;
    padding: 0 24px;
    box-shadow: none;
    transition: box-shadow 0.2s ease-in-out;

    ${vwSmallUp} {
        margin-top: 20px;
    }

    ${({ $sticky }) =>
        $sticky === true &&
        css`
            box-shadow: 0 2px 4px rgb(0 0 0 / 10%);
        `}
`;

const GroupInfo = styled.div`
    align-self: stretch;
    display: flex;
    align-items: center;
    gap: 12px;
    color: var(--Text-dimmed, #868e96);
    justify-content: flex-start;
    margin: auto 0;
    padding: 12px 12px 12px 0;
    font:
        400 14px/1 Inter,
        sans-serif;
`;

const TaskCount = styled.span`
    align-self: stretch;
    margin: auto 0;
`;

const TotalTime = styled.span`
    align-self: stretch;
    margin: auto 0;
`;

const OptionsHeader = styled.div`
    width: 24px;
    display: flex;
    justify-content: center;
    align-items: center;
`;

const SortIconContainer = styled.span`
    display: inline-flex;
    width: 14px;
    height: 14px;
    margin-left: 5px;
    align-items: center;
    justify-content: center;
`;
