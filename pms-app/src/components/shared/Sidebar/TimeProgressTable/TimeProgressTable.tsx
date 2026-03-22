import type { FC } from 'react';
import { useMemo } from 'react';

import {
    Badge,
    Group,
    Loader,
    Stack,
    Text,
    TypographyStylesProvider,
    UnstyledButton,
} from '@mantine/core';

import { sample } from 'effector';
import { createGate, useGate } from 'effector-react';
import { useUnit } from 'effector-react/effector-react.mjs';

import { clsx } from 'clsx';

import { $isSidebarCollapsed } from '~/store/settings/model';
import { $currentUser } from '~/store/user/model';
import {
    $userTime,
    $userTimeDisplay,
    fetchCurrentUserTimeRecordsQueryFx,
    getCurrentUserTimeRecordsQuery,
} from '~/store/user-time';

import { durationToSeconds } from '~/utils/dateUtils';
import { makeMyWeekWorkLink } from '~/utils/metabase';
import { formatRecordedTime, reduceTimeRecords } from '~/utils/projectUtils';

import { useTaskNavigation } from '~/hooks/useTaskNavigation';

import styles from './TimeProgressTable.module.scss';

const Gate = createGate();

sample({
    clock: Gate.open,
    target: fetchCurrentUserTimeRecordsQueryFx,
});

type TimeProgressTableProps = {
    onLinkClick: VoidFunction;
};

export const TimeProgressTable: FC<TimeProgressTableProps> = ({ onLinkClick }) => {
    const { navigateToTask } = useTaskNavigation();
    const { userTime, userTimeDisplay, pending, isSidebarCollapsed, currentUser } = useUnit({
        userTime: $userTime,
        userTimeDisplay: $userTimeDisplay,
        pending: getCurrentUserTimeRecordsQuery.$pending,
        isSidebarCollapsed: $isSidebarCollapsed,
        currentUser: $currentUser,
    });

    useGate(Gate);

    const foldedUserTime = useMemo(() => {
        if (userTime === null) return [];
        return userTime.map(({ project: { name: projectName }, time_records }, index) => ({
            projectId: `${projectName}-${index}`,
            projectName,
            projectTotalTime: formatRecordedTime(
                durationToSeconds({
                    seconds: reduceTimeRecords(time_records),
                }),
            ),
            tasks: Object.values(
                time_records.reduce(
                    (
                        acc: Record<
                            string,
                            { taskId: string; taskName: string; timeInSeconds: number }
                        >,
                        { task: { id: taskId, name: taskName }, time_record },
                    ) => ({
                        ...acc,
                        [taskId]: {
                            taskId,
                            taskName,
                            timeInSeconds: acc[taskId]
                                ? acc[taskId].timeInSeconds + time_record.time_in_seconds
                                : time_record.time_in_seconds,
                        },
                    }),
                    {},
                ),
            ).map(({ taskId, taskName, timeInSeconds }) => ({
                taskId,
                taskName,
                timeDisplay: formatRecordedTime(durationToSeconds({ seconds: timeInSeconds })),
            })),
        }));
    }, [userTime]);

    if (userTime === null || userTimeDisplay === null) {
        return <Loader size="sm" type="bars" color="gray" />;
    }

    const { totalTimeProgressDisplay } = userTimeDisplay;
    return (
        <Stack
            gap="xs"
            className={clsx(styles.root, isSidebarCollapsed && styles.isSidebarCollapsed)}
        >
            <h4 className={styles.title}>
                Моё время сегодня
                <Loader className={clsx(styles.loader, pending && styles.isVisible)} />
            </h4>
            <Group className={styles.total}>
                <Badge radius="sm" size="sm">
                    {totalTimeProgressDisplay}
                </Badge>
                {currentUser !== null && (
                    <TypographyStylesProvider>
                        <a href={makeMyWeekWorkLink(currentUser.name)} target="_blank">
                            Metabase
                        </a>
                    </TypographyStylesProvider>
                )}
            </Group>
            {foldedUserTime.length === 0 ? (
                <Text>—</Text>
            ) : (
                <ul className={clsx(styles.projectList, styles.recordWrapper)}>
                    {foldedUserTime.map(({ projectId, projectName, projectTotalTime, tasks }) => (
                        <li key={projectId} className={styles.projectItem}>
                            <strong>{projectTotalTime}</strong>
                            <strong>{projectName}</strong>
                            <ul className={styles.taskList}>
                                {tasks.map(({ taskId, taskName, timeDisplay }) => (
                                    <li key={taskId} className={styles.taskItem}>
                                        <span>{timeDisplay}</span>
                                        <UnstyledButton
                                            className={styles.taskLink}
                                            onClick={() => {
                                                navigateToTask(taskId);
                                                onLinkClick();
                                            }}
                                        >
                                            {taskName}
                                        </UnstyledButton>
                                    </li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ul>
            )}
        </Stack>
    );
};
