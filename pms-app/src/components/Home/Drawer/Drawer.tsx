import { ActionIcon, Drawer } from '@mantine/core';

import { useUnit } from 'effector-react';

import { constVoid } from 'fp-ts/function';

import { IconX } from '@tabler/icons-react';

import { model as userModel } from '~/store/other-user';

import { User } from './User/User';

import styles from './home-drawer.module.scss';

import { Home } from '../Home';

export const HomeDrawer = () => {
    const { selectedUser, handleClose } = useUnit({
        selectedUser: userModel.$selectedUser,
        handleClose: userModel.selectedUserId.reinit,
    });

    return (
        <Drawer
            opened={selectedUser !== null}
            onClose={constVoid}
            position="right"
            withCloseButton={false}
            withOverlay={false}
            classNames={{ content: styles.content, body: styles.body }}
            size="lg"
        >
            <ActionIcon className={styles.close} variant="white" color="gray" onClick={handleClose}>
                <IconX />
            </ActionIcon>
            <User className={styles.user} />
            <Home sectionId="other-user-home" className={styles.home} home={userModel.home} />
        </Drawer>
    );
};
