import { forwardRef } from 'react';

import type { AvatarProps } from '@mantine/core';
import { Avatar } from '@mantine/core';

import { styled } from 'styled-components';

type UserAvatarProps = Pick<AvatarProps, 'size' | 'name' | 'src' | 'color'> & {
    active?: boolean;
};

// TODO: use ShortUserData instead of name and src
export const UserAvatar = forwardRef<HTMLDivElement, UserAvatarProps>(
    ({ name, src, active, size = 'sm', color = 'initials' }, ref) => (
        <div ref={ref}>
            <StyledAvatar $active={active} size={size} name={name} src={src} color={color} />
        </div>
    ),
);

const StyledAvatar = styled(Avatar)<AvatarProps & { $active?: boolean }>`
    ${({ $active = false }) => $active && `outline: 1px solid #228be6;`}
    outline-offset: 3px;
`;
