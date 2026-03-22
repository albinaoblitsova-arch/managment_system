import type { FC } from 'react';
import { useMemo, useState } from 'react';

import { Collapse, UnstyledButton } from '@mantine/core';

import { useStoreMap, useUnit } from 'effector-react';

import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { clsx } from 'clsx';

import { getGroupSettings } from '~/store/home/lib/grouping';
import type { UserHomeModel } from '~/store/home/model/factory';
import { $isAirEnabled } from '~/store/settings/model';

import type { HomeTask } from '~/types/task/Task';
import type { TaskStatus } from '~/types/task/TaskStatus';
import { TaskStatusOrder, TaskStatusView } from '~/types/task/TaskStatus';

import { ISODateIso } from '~/utils/opaque/iso-date';

import { HomeTaskItem } from './HomeTaskItem';
import { SortControls } from './SortControls';

import styles from './TaskGroup.module.scss';

import CollapseIcon from '~/assets/icons/chevron-down.svg?react';
import todayEmptyStickerVideo from '../../../sticker.webm';

type HomeTaskGroupProps = {
    title: string;
    tasks: HomeTask[];
    groupIndex: number;
    collapsed: boolean;
    onToggleCollapse: () => void;
    isOverGroup: boolean;
    sectionId: string;
    home: UserHomeModel;
};

export const HomeTaskGroup: FC<HomeTaskGroupProps> = ({
    title,
    tasks,
    collapsed,
    onToggleCollapse,
    isOverGroup,
    sectionId,
    home,
}) => {
    const [isComboboxOpen, setIsComboboxOpen] = useState(false);

    const { setNodeRef, active } = useDroppable({
        id: title,
        data: {
            type: 'group',
            accepts: ['task'],
            groupId: title,
            isCollapsed: collapsed,
        },
    });
    const count = tasks.length;
    const settings = useStoreMap({
        store: home.$tasksOrder,
        fn: orderMap => getGroupSettings(orderMap.groupSettings, sectionId, title),
        keys: [sectionId, title],
    });

    const isAirEnabled = useUnit($isAirEnabled);
    const isTodayGroup = title === 'Сегодня';
    const showTodayEmptyVideo = isTodayGroup && count === 0;

    const isFromAnotherGroup = active !== null && !tasks.some(task => task.id === active.id);

    const getStatusIndex = (statusName: string): number => {
        const enumStatus = Object.entries(TaskStatusView).find(
            ([_, view]) => view.toUpperCase() === statusName.toUpperCase(),
        )?.[0] as TaskStatus | undefined;

        return enumStatus !== undefined ? TaskStatusOrder.indexOf(enumStatus) : -1;
    };

    const sortedTasks = useMemo(() => {
        switch (settings.displayMode) {
            case 'manual':
                return tasks;
            case 'status':
                return [...tasks].sort((a, b) => {
                    const indexA = getStatusIndex(a.status.name);
                    const indexB = getStatusIndex(b.status.name);

                    if (indexA === -1) return settings.direction === 'asc' ? 1 : -1;
                    if (indexB === -1) return settings.direction === 'asc' ? -1 : 1;

                    const result = indexA - indexB;
                    return settings.direction === 'asc' ? result : -result;
                });
            case 'estimate':
                return [...tasks].sort((a, b) => {
                    if (a.estimate === null) return settings.direction === 'asc' ? -1 : 1;
                    if (b.estimate === null) return settings.direction === 'asc' ? 1 : -1;
                    const result = a.estimate - b.estimate;
                    return settings.direction === 'asc' ? result : -result;
                });
            case 'spent':
                return [...tasks].sort((a, b) => {
                    if (a.totalTime === null) return settings.direction === 'asc' ? -1 : 1;
                    if (b.totalTime === null) return settings.direction === 'asc' ? 1 : -1;
                    const result = a.totalTime - b.totalTime;
                    return settings.direction === 'asc' ? result : -result;
                });
            case 'time':
            default:
                return [...tasks].sort((a, b) => {
                    if (!a.dueDate) return settings.direction === 'asc' ? 1 : -1;
                    if (!b.dueDate) return settings.direction === 'asc' ? -1 : 1;
                    const result =
                        ISODateIso.from(a.dueDate).getTime() - ISODateIso.from(b.dueDate).getTime();
                    return settings.direction === 'asc' ? result : -result;
                });
        }
    }, [tasks, settings]);

    const dropZoneStyles = {
        transition: 'all 200ms cubic-bezier(0.2, 0, 0, 1)',
        background:
            isOverGroup && isFromAnotherGroup ? 'var(--mantine-color-gray-0)' : 'transparent',
    };

    return (
        <div
            className={styles.groupWrapper}
            data-air-enabled={isAirEnabled}
            data-over={isOverGroup}
            style={dropZoneStyles}
        >
            <div ref={collapsed ? setNodeRef : undefined} className={styles.headerContainer}>
                <div className={styles.groupHeader}>
                    <UnstyledButton className={styles.headerLeft} onClick={onToggleCollapse}>
                        <CollapseIcon
                            className={clsx(styles.collapseIcon, collapsed && styles.collapsed)}
                        />
                        <div className={styles.groupInfo}>
                            <h2 className={styles.groupTitle}>{title}</h2>
                            <span className={styles.taskCount}>{count}</span>
                        </div>
                    </UnstyledButton>
                    <div className={styles.groupActions} data-expanded={isComboboxOpen}>
                        <SortControls
                            sectionId={sectionId}
                            groupTitle={title}
                            onComboboxStateChange={setIsComboboxOpen}
                            home={home}
                        />
                    </div>
                </div>
            </div>
            <Collapse in={!collapsed}>
                <div ref={!collapsed ? setNodeRef : undefined} className={styles.taskListWrapper}>
                    <SortableContext
                        items={sortedTasks.map(task => task.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        <ul className={styles.taskList}>
                            {sortedTasks.length > 0 ? (
                                <>
                                    {sortedTasks.map(task => (
                                        <HomeTaskItem key={task.id} task={task} home={home} />
                                    ))}
                                </>
                            ) : (
                                <li
                                    className={styles.emptyState}
                                    data-today-empty-video={showTodayEmptyVideo}
                                >
                                    {!showTodayEmptyVideo ? (
                                        <span className={styles.emptyStateText}>Нет задач</span>
                                    ) : null}
                                    {showTodayEmptyVideo ? (
                                        <video
                                            className={styles.emptyStateVideo}
                                            autoPlay
                                            loop
                                            muted
                                            playsInline
                                            aria-hidden="true"
                                        >
                                            <source
                                                src={todayEmptyStickerVideo}
                                                type="video/webm"
                                            />
                                        </video>
                                    ) : null}
                                </li>
                            )}
                        </ul>
                    </SortableContext>
                </div>
            </Collapse>
        </div>
    );
};
