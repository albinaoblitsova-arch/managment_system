import type { ReactElement, ReactNode } from 'react';

import type { User } from '~/api/user/contracts';

import { parseGuildName, type TGuildName } from '~/utils/guild';

import styles from './GuildName.module.css';

export type GuildClassName = (string | undefined) | null;

export const guildPaintClassNameByGuildName: Record<TGuildName, GuildClassName> = {
    'Analysts': styles.analysts,
    'Android Developers': styles.androidDevelopers,
    'Business Development Managers': null,
    'Content Marketers': null,
    'Data Scientists': null,
    'Designers': styles.designers,
    'DevOps Engineers': null,
    'Digital Marketers': null,
    'Digital Project Managers': null,
    'Frontend Developers': styles.frontendDevelopers,
    'Graphic Designers': styles.designers,
    'iOS Developers': styles.iOSDevelopers,
    'Java Developers': null,
    'PHP Developers': styles.phpDevelopers,
    'Project Managers': null,
    'Quality Engineers': null,
    'Support Managers': styles.supportManagers,
    'System Administrators': null,
    'Top Managers': null,
};

const designersEmoji: ReactNode = <>🎨✨</>;

export const guildEmojiByGuildTag: Record<TGuildName, ReactElement | null> = {
    'Analysts': <>🧠💫</>,
    'Android Developers': <>🤖</>,
    'Business Development Managers': null,
    'Content Marketers': null,
    'Data Scientists': null,
    'Designers': designersEmoji,
    'DevOps Engineers': null,
    'Digital Marketers': null,
    'Digital Project Managers': null,
    'Frontend Developers': <>🧚</>,
    'Graphic Designers': designersEmoji,
    'iOS Developers': <>🍎</>,
    'Java Developers': null,
    'PHP Developers': <>🪄🤖</>,
    'Project Managers': null,
    'Quality Engineers': null,
    'Support Managers': <>🪷</>,
    'System Administrators': null,
    'Top Managers': null,
};

export const userHasGuildPaint = ({ guild }: User): boolean => {
    if (guild === null) return false;
    const parsed = parseGuildName(guild);
    const emoji = parsed === null ? null : guildEmojiByGuildTag[parsed];
    const className = parsed === null ? null : guildPaintClassNameByGuildName[parsed];
    return className !== null || emoji !== null;
};
