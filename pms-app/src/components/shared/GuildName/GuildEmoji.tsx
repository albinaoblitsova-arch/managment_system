import type { FC } from 'react';

import type { GuildBaseDTO } from '~/api/user/contracts';

import { parseGuildName } from '~/utils/guild';

import { guildEmojiByGuildTag } from '~/components/shared/GuildName/lib';

export const GuildEmoji: FC<{ guild: GuildBaseDTO }> = ({ guild }) => {
    const parsed = parseGuildName(guild);
    return parsed === null ? null : guildEmojiByGuildTag[parsed];
};
