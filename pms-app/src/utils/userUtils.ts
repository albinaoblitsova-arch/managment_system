import type { UserBaseDTO } from '~/api/user/contracts';

export const getUserTag = <T extends UserBaseDTO>(user: T): string | null =>
    user.email.split('@')[0] ?? null;
