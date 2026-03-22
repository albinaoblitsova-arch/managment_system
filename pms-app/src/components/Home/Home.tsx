import type { FC } from 'react';
import { useState } from 'react';

import { useUnit } from 'effector-react';

import type { DragEndEvent, DragOverEvent, DragStartEvent } from '@dnd-kit/core';
import {
    closestCorners,
    DndContext,
    DragOverlay,
    PointerSensor,
    useSensor,
    useSensors,
} from '@dnd-kit/core';
import { enqueueSnackbar } from 'notistack';
import { styled } from 'styled-components';

import type { TaskGroup } from '~/store/home/lib/shared';
import type { UserHomeModel } from '~/store/home/model/factory';
import { closeSnackbarAction } from '~/store/shared/notistack/lib';

import type { HomeTask } from '~/types/task/Task';

import { HomeTaskGroup } from './HomeTaskGroup';
import { HomeTaskItem } from './HomeTaskItem';
import { SkeletonTaskGroup } from './SkeletonTaskGroup';

type HomeProps = {
    sectionId: string;
    className?: string;
    home: UserHomeModel;
};

export const Home: FC<HomeProps> = ({ sectionId, className, home }) => {
    const { isLoading, groupedTasks, orderMap, moveTask, toggleCollapse } = useUnit({
        groupedTasks: home.$groupedTasks,
        isLoading: home.$isLoading,

        moveTask: home.taskMoveInitiated,
        toggleCollapse: home.taskCollapsedToggled,
        orderMap: home.$tasksOrder,
    });

    const sensors = useSensors(
        useSensor(PointerSensor, {
            activationConstraint: {
                distance: 8,
            },
        }),
    );

    const [activeTask, setActiveTask] = useState<HomeTask | null>(null);
    const [overTaskId, setOverTaskId] = useState<string | null>(null);
    const [overGroupTitle, setOverGroupTitle] = useState<string | null>(null);

    const handleDragStart = (event: DragStartEvent) => {
        const { active } = event;
        setActiveTask(
            groupedTasks.flatMap(group => group.tasks).find(({ id }) => id === active.id) ?? null,
        );
    };

    const handleDragOver = (event: DragOverEvent) => {
        const { over } = event;

        if (!over) {
            if (overTaskId !== null || overGroupTitle !== null) {
                setOverTaskId(null);
                setOverGroupTitle(null);
            }
            return;
        }

        const overGroup = groupedTasks.find(group => group.title === over.id);

        if (overGroup) {
            if (overGroupTitle !== overGroup.title || overTaskId !== null) {
                setOverGroupTitle(overGroup.title);
                setOverTaskId(null);
            }
        } else {
            const overTask = groupedTasks
                .flatMap(group => group.tasks)
                .find(task => task.id === over.id);
            if (overTask) {
                const parentGroup = groupedTasks.find(group =>
                    group.tasks.some(task => task.id === over.id),
                );
                if (overTaskId !== over.id || overGroupTitle !== parentGroup?.title) {
                    setOverGroupTitle(parentGroup?.title ?? null);
                    setOverTaskId(over.id as string);
                }
            } else if (overTaskId !== null || overGroupTitle !== null) {
                setOverTaskId(null);
                setOverGroupTitle(null);
            }
        }
    };

    const handleDragEnd = (event: DragEndEvent) => {
        setActiveTask(null);
        setOverTaskId(null);
        setOverGroupTitle(null);

        const { active, over } = event;
        if (!over) return;

        const activeTaskId = active.id as string;
        const overId = over.id as string;

        const activeGroup = groupedTasks.find(group =>
            group.tasks.some(task => task.id === activeTaskId),
        );
        const targetGroup = groupedTasks.find(
            group => group.title === overId || group.tasks.some(task => task.id === overId),
        );

        if (!activeGroup || !targetGroup) return;

        if (activeGroup.title === targetGroup.title) {
            const task = activeGroup.tasks.find(({ id }) => id === activeTaskId);
            const overTask = targetGroup.tasks.find(({ id }) => id === overId);

            if (!checkSortingAndNotify(task, overTask, targetGroup)) {
                return;
            }
        }

        const targetTasks = targetGroup.tasks;

        if (overId === targetGroup.title) {
            const lastTaskId =
                targetTasks.length > 0 ? targetTasks[targetTasks.length - 1]?.id : undefined;

            moveTask({
                taskId: activeTaskId,
                fromGroup: activeGroup.title,
                toGroup: targetGroup.title,
                prevTaskId: lastTaskId,
                nextTaskId: undefined,
            });
        } else {
            const overIndex = targetTasks.findIndex(task => task.id === overId);
            const isBeforeTarget = event.delta.y < 0;

            let prevTaskId: string | undefined;
            let nextTaskId: string | undefined;

            if (isBeforeTarget) {
                prevTaskId = overIndex > 0 ? targetTasks[overIndex - 1]?.id : undefined;
                nextTaskId = overId;
            } else {
                prevTaskId = overId;
                nextTaskId =
                    overIndex < targetTasks.length - 1 ? targetTasks[overIndex + 1]?.id : undefined;
            }

            moveTask({
                taskId: activeTaskId,
                fromGroup: activeGroup.title,
                toGroup: targetGroup.title,
                prevTaskId,
                nextTaskId,
            });
        }
    };

    const handleDragCancel = () => {
        setActiveTask(null);
        setOverTaskId(null);
        setOverGroupTitle(null);
    };

    const checkSortingAndNotify = (
        task: HomeTask | undefined,
        overTask: HomeTask | undefined,
        targetGroup: TaskGroup,
    ) => {
        if (!task || !overTask) return true;

        // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
        const sortSettings = orderMap?.groupSettings?.[sectionId]?.[targetGroup.title] ?? {
            displayMode: 'time',
            direction: 'asc',
        };

        if (sortSettings.displayMode === 'manual') return true;

        let canReorder = false;

        switch (sortSettings.displayMode) {
            case 'time':
                canReorder = task.dueDate === overTask.dueDate;
                break;
            case 'status':
                canReorder = task.status.name === overTask.status.name;
                break;
            case 'estimate':
                canReorder = task.estimate === overTask.estimate;
                break;
            case 'spent':
                canReorder = task.totalTime === overTask.totalTime;
                break;
        }

        if (!canReorder) {
            const getSortLabel = () => {
                switch (sortSettings.displayMode) {
                    case 'time':
                        return {
                            param: 'дью дейту',
                            example: 'датой',
                            adjective: 'одинаковой',
                        };
                    case 'status':
                        return {
                            param: 'статусу',
                            example: 'статусом',
                            adjective: 'одинаковым',
                        };
                    case 'estimate':
                        return {
                            param: 'эстимейту',
                            example: 'эстимейтом',
                            adjective: 'одинаковым',
                        };
                    case 'spent':
                        return {
                            param: 'факт. времени',
                            example: 'временем',
                            adjective: 'одинаковым',
                        };
                    default:
                        return {
                            param: '',
                            example: '',
                            adjective: '',
                        };
                }
            };

            const { param, example, adjective } = getSortLabel();

            const NotificationMessage = styled.div`
                white-space: pre-line;
            `;

            enqueueSnackbar(
                <NotificationMessage>
                    {`Список отсортирован по ${param}.\nПоменять местами можно только задачи\nс ${adjective} ${example}`}
                </NotificationMessage>,
                {
                    variant: 'info',
                    autoHideDuration: 6000,
                    action: closeSnackbarAction,
                },
            );
        }

        return canReorder;
    };

    return (
        <TaskListWrapper className={className}>
            {isLoading ? (
                <>
                    <SkeletonTaskGroup />
                    <SkeletonTaskGroup />
                    <SkeletonTaskGroup />
                    <SkeletonTaskGroup />
                </>
            ) : (
                <DndContext
                    onDragStart={handleDragStart}
                    onDragOver={handleDragOver}
                    onDragEnd={handleDragEnd}
                    onDragCancel={handleDragCancel}
                    collisionDetection={closestCorners}
                    sensors={sensors}
                >
                    {groupedTasks.map((group, index) => (
                        <HomeTaskGroup
                            key={group.title}
                            title={group.title}
                            tasks={group.tasks}
                            groupIndex={index}
                            collapsed={group.collapsed}
                            onToggleCollapse={() => {
                                toggleCollapse(group.title);
                            }}
                            isOverGroup={overGroupTitle === group.title}
                            sectionId={sectionId}
                            home={home}
                        />
                    ))}
                    <DragOverlay
                        dropAnimation={{
                            duration: 150,
                            easing: 'cubic-bezier(0.2, 0, 0, 1)',
                            keyframes: () => {
                                const targetGroup = groupedTasks.find(
                                    group => group.title === overGroupTitle,
                                );
                                if (targetGroup?.collapsed === true) {
                                    return [
                                        { transform: 'scale(1) rotate(0deg)', opacity: 1 },
                                        {
                                            transform: 'scale(0.98) rotate(-1deg)',
                                            opacity: 0.8,
                                        },
                                        { transform: 'scale(1) rotate(0deg)', opacity: 1 },
                                    ] as Keyframe[];
                                }
                                return [{ transform: 'scale(1)', opacity: 1 }] as Keyframe[];
                            },
                        }}
                        modifiers={[
                            args => ({
                                x: args.transform.x,
                                y: args.transform.y,
                                scaleX: 0.96,
                                scaleY: 1,
                            }),
                        ]}
                    >
                        {activeTask ? <HomeTaskItem task={activeTask} home={home} /> : null}
                    </DragOverlay>
                </DndContext>
            )}
        </TaskListWrapper>
    );
};

const TaskListWrapper = styled.div`
    background-color: #ffffff;
`;
