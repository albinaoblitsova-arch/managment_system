import type { FC } from 'react';

import { Group, Loader, Text } from '@mantine/core';

import { useUnit } from 'effector-react';

import { clsx } from 'clsx';

import { $projectInfo, getProjectInfoQuery } from '~/store/project/info';
import { $projectTasksRefreshing } from '~/store/project/tasks';

import styles from './project-header.module.scss';

import Slash from '~/assets/icons/slash.svg?react';

type HeaderProps = {
    className?: string;
};

export const Header: FC<HeaderProps> = ({ className }) => {
    const { projectInfo, showSkeleton, isRefreshing } = useUnit({
        projectInfo: $projectInfo,
        showSkeleton: getProjectInfoQuery.$pending,
        isRefreshing: $projectTasksRefreshing,
    });

    return (
        <header className={clsx(styles.root, className)}>
            <nav className={styles.breadcrumbs}>
                {showSkeleton ? (
                    <>
                        <span
                            className={styles.skeleton}
                            style={{ width: '120px', height: '14px' }}
                        />
                        <Slash />
                        <span
                            className={styles.skeleton}
                            style={{ width: '80px', height: '14px' }}
                        />
                    </>
                ) : (
                    <>
                        <span className={styles.breadcrumb}>{projectInfo.space?.name ?? ''}</span>
                        {projectInfo.folder !== null && (
                            <>
                                <Slash />
                                <span className={styles.breadcrumb}>{projectInfo.folder.name}</span>
                            </>
                        )}
                    </>
                )}
            </nav>

            <section className={styles.heading}>
                {showSkeleton ? (
                    <span
                        className={clsx(styles.title, styles.skeleton)}
                        style={{ width: '180px', height: '24px' }}
                    />
                ) : (
                    <h1 className={styles.title}>{projectInfo.name}</h1>
                )}
                {isRefreshing ? (
                    <Group gap="xs">
                        <Text size="sm">Синхронизация задач</Text>
                        <Loader size="xs" />
                    </Group>
                ) : null}
            </section>
        </header>
    );
};
