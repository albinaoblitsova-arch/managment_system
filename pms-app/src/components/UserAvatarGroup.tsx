import type { FC, ReactNode } from 'react';
import { Fragment } from 'react';

import type { AvatarProps } from '@mantine/core';
import { Avatar, Tooltip } from '@mantine/core';

import { styled } from 'styled-components';

import type { ShortUserInfo } from '~/api/user/contracts';

import { UserAvatar } from '~/components/UserAvatar';

import Remove from '~/assets/icons/clear.svg?react';

export const UserAvatarGroup: FC<{
    users: ShortUserInfo[];
    max?: number;
    size?: AvatarProps['size'];
    onUserRemoved?: (updatedUsers: ShortUserInfo[]) => void;
}> = ({ users, max = 3, size = 'sm', onUserRemoved = null }) => (
    <Tooltip.Group openDelay={300} closeDelay={100}>
        <Avatar.Group spacing="sm">
            {users.slice(0, max).map(user => (
                <AvatarContainer key={user.id}>
                    <Tooltip label={user.name} withArrow position="top">
                        <div>
                            <UserAvatar src={user.avatarUrl} name={user.name} size={size} />
                        </div>
                    </Tooltip>
                    {onUserRemoved ? (
                        <RemoveIcon
                            className="remove-icon"
                            onClick={e => {
                                onUserRemoved(users.filter(u => u.id !== user.id));
                                e.stopPropagation();
                            }}
                        />
                    ) : null}
                </AvatarContainer>
            ))}
            {users.length > max && (
                <Tooltip
                    withArrow
                    label={
                        <div style={{ textAlign: 'center' }}>
                            {users.slice(max).reduce<ReactNode[]>((acc, user, index, array) => {
                                acc.push(
                                    <Fragment key={user.id}>
                                        {index > 0 && index % 2 === 0 && <br />}
                                        {user.name}
                                        {index < array.length - 1 && ', '}
                                    </Fragment>,
                                );
                                return acc;
                            }, [])}
                        </div>
                    }
                >
                    <Avatar radius="xl" size={size}>
                        +{users.length - max}
                    </Avatar>
                </Tooltip>
            )}
        </Avatar.Group>
    </Tooltip.Group>
);

const RemoveIcon = styled(Remove)`
    position: absolute;
    top: -2px;
    right: -2px;
    background: rgb(128 128 128 / 70%);
    border: 1px solid rgb(255 255 255 / 100%);
    border-radius: 50%;
    cursor: pointer;
    display: none;
    align-items: center;
    justify-content: center;
    width: 15px;
    height: 15px;
    box-sizing: border-box;
    color: white;
    padding: 1px;
`;

const AvatarContainer = styled.div`
    position: relative;

    &:hover {
        z-index: 1; /* Увеличиваем zIndex при наведении */

        ${RemoveIcon} {
            display: flex; /* Показываем иконку при наведении */
        }
    }
`;
