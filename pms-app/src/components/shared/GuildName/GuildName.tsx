import type { FC } from 'react';

import { Text } from '@mantine/core';

import type { GuildBaseDTO, User } from '~/api/user/contracts';

import { parseGuildName } from '~/utils/guild';

import { GuildEmoji } from './GuildEmoji';
import { type GuildClassName, guildPaintClassNameByGuildName } from './lib';

const getGuildNamePaintClassName = (guild: GuildBaseDTO): GuildClassName => {
    const parsed = parseGuildName(guild);
    return parsed === null ? null : guildPaintClassNameByGuildName[parsed];
};

export const GuildName: FC<{ user: User; paint?: boolean }> = ({
    user: { guild },
    paint = false,
}) => {
    if (guild === null) return <>Нет гильдии</>;
    const className = getGuildNamePaintClassName(guild);
    const { name } = guild;
    const emoji = <GuildEmoji {...{ guild }} />;
    if (!paint) return name;

    return className === null ? (
        <>
            {name} {emoji}
        </>
    ) : (
        <>
            <Text component="span" className={className}>
                {name}
            </Text>
            {emoji}
        </>
    );
};
