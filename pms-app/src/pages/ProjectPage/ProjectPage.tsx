import type { FC } from 'react';
import { useState } from 'react';

import { Tabs } from '@mantine/core';

import { useGate, useUnit } from 'effector-react';

import { IconListCheck } from '@tabler/icons-react';
import { useParams } from 'react-router-dom';
import { styled } from 'styled-components';

import { $isProjectLoading } from '~/store/project';
import { $hasLoadedTasks, $projectListType } from '~/store/project/info';
import { moveToOtherListModel, updateStatusModel } from '~/store/project/tasks';
import { ProjectPageSafeGate } from '~/store/view-specific/project';

import { ListType } from '~/types/project/ListType';

import { ProjectDescription } from '~/components/Project/Description/ProjectDescription';
import { Header } from '~/components/Project/Header';
import { FilterBar } from '~/components/Project/List/FilterBar';
import { ProjectListView } from '~/components/Project/List/List';
import { TaskGroupSkeleton } from '~/components/Project/List/TaskGroupSkeleton';
import { Timeline } from '~/components/Project/Timeline/Timeline';
import { TaskMoveModal } from '~/components/TaskMoveModal';
import { UpdateTaskStatusToClosedModal } from '~/components/UpdateTaskStatusToClosedModal';

import styles from './ProjectPage.module.scss';

import Gantt from '~/assets/icons/16px/gantt.svg?react';

export const ProjectPage: FC = () => {
    const { projectId } = useParams<{ projectId: string }>();
    const [tab, setTab] = useState<string | null>('timeline');

    const { isProjectLoading, hasLoadedTasks, projectListType } = useUnit({
        isProjectLoading: $isProjectLoading,
        hasLoadedTasks: $hasLoadedTasks,
        projectListType: $projectListType,
    });

    useGate(ProjectPageSafeGate.gate, {
        projectId,
        type: projectListType,
    });

    if (isProjectLoading && !hasLoadedTasks) {
        return (
            <div className={styles.root}>
                <Header />
                <FilterBar />
                <div className={styles.groupContainer}>
                    <TaskGroupSkeleton />
                    <TaskGroupSkeleton />
                    <TaskGroupSkeleton />
                    <TaskGroupSkeleton />
                </div>
            </div>
        );
    }

    const shouldDisplayVacations = projectListType === ListType.Vacation;

    return (
        <div className={styles.root}>
            <Header className={styles.header} />

            <section className={styles.description}>
                <ProjectDescription />
            </section>

            {shouldDisplayVacations ? (
                <Tabs
                    defaultValue={tab}
                    onChange={setTab}
                    color="dark"
                    classNames={{ root: styles.tabs, tab: styles.tab, panel: styles.panel }}
                >
                    <Tabs.List>
                        <Tabs.Tab value="list" leftSection={<IconListCheck size={16} />}>
                            Список
                        </Tabs.Tab>
                        <Tabs.Tab value="timeline" leftSection={<IconGantt />}>
                            Таймлайн
                        </Tabs.Tab>
                    </Tabs.List>
                    <Tabs.Panel value="timeline">
                        <Timeline />
                    </Tabs.Panel>
                    <Tabs.Panel value="list">
                        <ProjectListView />
                    </Tabs.Panel>
                </Tabs>
            ) : (
                <ProjectListView />
            )}

            <UpdateTaskStatusToClosedModal model={updateStatusModel} />
            <TaskMoveModal model={moveToOtherListModel} />
        </div>
    );
};

const IconGantt = styled(Gantt)`
    width: 16px;
    height: 16px;
`;
