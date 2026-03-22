import { flow } from 'fp-ts/function';
import * as O from 'fp-ts/Option';

import { getUserTag } from '~/utils/userUtils';

import type { ShortUserInfo, User, UserBaseDTO, UserDTO } from './contracts';

export const userDTOToUser = (user: UserDTO): User => ({
    id: user.id,
    name: user.name,
    avatarUrl: user.avatar_url,
    guild: user.guild,
    deactivatedAt: user.deactivated_at,
    tag: getUserTag(user),
});

export const userBaseDTOToShortUserInfo = (user: UserBaseDTO): ShortUserInfo => ({
    id: user.id,
    name: user.name,
    avatarUrl: user.avatar_url,
    deactivatedAt: user.deactivated_at,
    tag: getUserTag(user),
});

export const nullableUserBaseDTOToShortUserInfo = flow(
    O.fromNullable<UserBaseDTO | null>,
    O.map(userBaseDTOToShortUserInfo),
    O.toNullable,
);
