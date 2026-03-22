import { type FC } from 'react';

import { Skeleton } from '@mantine/core';

import { styled } from 'styled-components';

import type { TaskItemProps } from '~/components/shared/TaskItem/TaskItem';
import { TaskItem } from '~/components/shared/TaskItem/TaskItem';

import { useIsTaskOpen } from '~/providers/ProjectPageProvider';

type TaskItemOrSkeletonProps = TaskItemProps & {
    visible: boolean;
};

export const TaskItemOrSkeleton: FC<TaskItemOrSkeletonProps> = props => {
    const { visible, task, ...rest } = props;

    const [showChildren] = useIsTaskOpen(task.id);

    if (visible) return <TaskItem task={task} {...rest} />;

    return (
        <>
            <SkeletonTaskWrapper>
                <Skeleton w="100%" h={16} animate={false} />
            </SkeletonTaskWrapper>
            {showChildren && task.children !== undefined && (
                <>
                    {task.children.map(item => (
                        <SkeletonTaskWrapper key={item.id}>
                            <Skeleton w="100%" h={16} animate={false} />
                        </SkeletonTaskWrapper>
                    ))}
                </>
            )}
        </>
    );
};

const SkeletonTaskWrapper = styled.div`
    height: 52px;
    padding: 8px 36px;
    display: flex;
    align-items: center;

    .mantine-Skeleton-root::after {
        background-color: #f5f6f7;
    }
`;
