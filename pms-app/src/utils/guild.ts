import { z } from 'zod';

import type { GuildBaseDTO } from '~/api/user/contracts';

const guildNames = [
    'Analysts',
    'Android Developers',
    'Business Development Managers',
    'Content Marketers',
    'Data Scientists',
    'Designers',
    'DevOps Engineers',
    'Digital Marketers',
    'Digital Project Managers',
    'Frontend Developers',
    'Graphic Designers',
    'iOS Developers',
    'Java Developers',
    'PHP Developers',
    'Project Managers',
    'Quality Engineers',
    'Support Managers',
    'System Administrators',
    'Top Managers',
] as const;

const guildNameSchema = z.enum(guildNames);

export type TGuildName = z.infer<typeof guildNameSchema>;

export const parseGuildName = ({ name }: GuildBaseDTO) => {
    const parse = guildNameSchema.safeParse(name);
    return parse.data ?? null;
};
