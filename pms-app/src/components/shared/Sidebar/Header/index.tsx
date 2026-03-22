import { Group } from '@mantine/core';

import styles from './sidebar-header.module.scss';

import { SnowToggle } from '../../SnowToggle/SnowToggle';
import { SidebarUser } from '../User';

export const SidebarHeader = () => (
    <Group component="header" wrap="nowrap">
        <SidebarUser />
        <SnowToggle className={styles.snowToggle} />
    </Group>
);
