import { z } from 'zod';

import { GuildPermissions } from '~/types/guild/GuildPermissions';

const GuildBaseDTOContract = z.object({
    id: z.string(),
    name: z.string(),
});

const GuildDTOContract = GuildBaseDTOContract.extend({
    permissions: z.array(z.nativeEnum(GuildPermissions)),
});

export const UserBaseDTOContract = z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    avatar_url: z.string().nullable(),
    deactivated_at: z.string().nullable(),
});

/** @public */
export const UserDTOContract = UserBaseDTOContract.extend({
    guild: GuildBaseDTOContract.nullable(),
});

export const CurrentUserDTOContract = UserBaseDTOContract.extend({
    guild: GuildDTOContract.nullable(),
    personal_access_token: z.string().nullable(),
});

/** @public */
export type GuildBaseDTO = z.infer<typeof GuildBaseDTOContract>;
export type UserBaseDTO = z.infer<typeof UserBaseDTOContract>;

/** @public */
export type GuildDTO = z.infer<typeof GuildDTOContract>;
export type UserDTO = z.infer<typeof UserDTOContract>;
export type CurrentUserDTO = z.infer<typeof CurrentUserDTOContract>;

export type ShortUserInfo = Pick<UserBaseDTO, 'id' | 'name'> & {
    avatarUrl: string | null;
    deactivatedAt: string | null;
    tag: string | null;
};

export type User = Omit<UserDTO, 'avatar_url' | 'deactivated_at' | 'email'> & {
    avatarUrl: string | null;
    deactivatedAt: string | null;
    tag: string | null;
};

export type CurrentUser = Omit<
    CurrentUserDTO,
    'avatar_url' | 'deactivated_at' | 'email' | 'personal_access_token'
> & {
    avatarUrl: string | null;
    deactivatedAt: string | null;
    tag: string | null;
    personalAccessToken: string | null;
};

export const GetUsersResponseContract = z.object({
    users: z.object({
        data: z.array(UserDTOContract).nonempty(),
    }),
});

export const FindUsersResponseContract = z.object({
    users: z.object({
        data: z.array(UserDTOContract),
    }),
});

export const GetCurrentUserResponseContract = z.object({
    currentUser: CurrentUserDTOContract,
});

const timeRecordSchema = z.object({
    task: z.object({ id: z.string(), name: z.string() }),
    time_record: z.object({ time_in_seconds: z.number() }),
});

export type TimeRecordSchema = z.infer<typeof timeRecordSchema>;

const userDailyTimeRecordsSchema = z.array(
    z.object({
        project: z.object({ name: z.string() }),
        time_records: z.array(timeRecordSchema),
    }),
);

export type UserDailyTimeRecordsSchema = z.infer<typeof userDailyTimeRecordsSchema>;

export const GetCurrentUserTimeRecordsContract = z.object({
    userDailyTimeRecords: userDailyTimeRecordsSchema,
});

export const GetUsersForProjectResponseContract = z.object({
    projects: z.object({
        data: z.array(z.object({ members: z.array(UserBaseDTOContract) })).nonempty(),
    }),
});
