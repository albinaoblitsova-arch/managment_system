import type { FC } from 'react';

import { Group, Loader, Text } from '@mantine/core';

import { useGate, useUnit } from 'effector-react';

import { home } from '~/store/home/model';
import { HomePageGate } from '~/store/view-specific/home';

import { AddTaskButtonShort } from '~/components/AddTaskButtonShort';
import { AirModeToggle } from '~/components/AirMode';
import { Home } from '~/components/Home/Home';
import { Header } from '~/components/shared/Header';

import styles from './HomePage.module.scss';

const StyledAddTaskButton = AddTaskButtonShort;

export const HomePage: FC = () => {
    useGate(HomePageGate);
    const isRefreshing = useUnit(home.$isRefreshing);

    return (
        <section className={styles.root}>
            <Group justify="space-between" component="header" className={styles.header}>
                <Group gap="sm">
                    <Header title="Мои задачи" />
                    {isRefreshing ? (
                        <Group gap="xs">
                            <Text size="sm">Синхронизация задач</Text>
                            <Loader size="xs" />
                        </Group>
                    ) : null}
                </Group>
                <Group gap="sm" className={styles.headerRight}>
                    <StyledAddTaskButton isHome />
                    <AirModeToggle />
                </Group>
            </Group>
            <Home className={styles.content} sectionId="home" home={home} />
        </section>
    );
};
