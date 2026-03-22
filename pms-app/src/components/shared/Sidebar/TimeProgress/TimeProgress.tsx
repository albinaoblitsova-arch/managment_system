import type { FC } from 'react';
import { useEffect, useRef, useState } from 'react';

import { Badge, Loader, Popover, Tooltip } from '@mantine/core';

import { useUnit } from 'effector-react/effector-react.mjs';

import { constVoid } from 'fp-ts/function';
import { randomInt } from 'fp-ts/Random';

import { IconClock } from '@tabler/icons-react';
import { clsx } from 'clsx';

import { $isSidebarCollapsed } from '~/store/settings/model';
import {
    $userTimeDisplay,
    fetchCurrentUserTimeRecordsQueryFx,
    getCurrentUserTimeRecordsQuery,
} from '~/store/user-time';

import { durationToMilliseconds } from '~/utils/dateUtils';

import styles from './TimeProgress.module.scss';

import { TimeProgressTable } from '../TimeProgressTable/TimeProgressTable';

const randomWithBias = (bias: number): number => 1 - Math.pow(1 - Math.random(), bias);

export const TimeProgress: FC = () => {
    const { userTimeDisplay, isSidebarCollapsed, pending, refresh } = useUnit({
        userTimeDisplay: $userTimeDisplay,
        isSidebarCollapsed: $isSidebarCollapsed,
        pending: getCurrentUserTimeRecordsQuery.$pending,
        refresh: fetchCurrentUserTimeRecordsQueryFx,
    });

    const emojiContainerRef = useRef<HTMLDivElement>(null);
    const [emojiInterval, setEmojiInterval] = useState<NodeJS.Timeout | null>(null);

    const [popoverOpened, setPopoverOpened] = useState(false);

    useEffect(() => {
        if (userTimeDisplay === null) return constVoid;
        let interval: NodeJS.Timeout;
        const clears: Array<() => void> = [];
        if (userTimeDisplay.isDailyMinimumReached) {
            if (!emojiContainerRef.current) throw new TypeError(`Emoji container is not defined`);
            const container = emojiContainerRef.current;
            const containerWidth = container.clientWidth;
            interval = setInterval(
                () => {
                    const element = document.createElement('span');
                    element.className = styles.emoji ?? '';
                    element.textContent = '✨';
                    element.style.left = `${randomWithBias(1.85) * containerWidth}px`;
                    element.style.top = `${randomInt(-2, 2).toString()}px`;
                    const onAnimationEnd = () => {
                        element.remove();
                    };
                    // eslint-disable-next-line @eslint-react/web-api/no-leaked-event-listener -- clears[]
                    element.addEventListener('animationend', onAnimationEnd);
                    clears.push(() => {
                        element.removeEventListener('animationend', onAnimationEnd);
                    });
                    container.append(element);
                },
                durationToMilliseconds({ seconds: 0.5 }),
            );
            setEmojiInterval(interval);
        } else {
            if (emojiInterval !== null) {
                clearInterval(emojiInterval);
                setEmojiInterval(null);
            }
            if (emojiContainerRef.current !== null && styles.emoji !== undefined)
                emojiContainerRef.current.querySelectorAll(styles.emoji).forEach(element => {
                    element.remove();
                });
        }

        return () => {
            if (emojiInterval !== null) clearInterval(emojiInterval);
            clearInterval(interval);
            clears.forEach(clear => {
                clear();
            });
        };
        // eslint-disable-next-line react-compiler/react-compiler -- Warning: Maximum update depth exceeded
        // eslint-disable-next-line react-hooks/exhaustive-deps -- Warning: Maximum update depth exceeded
    }, [userTimeDisplay]);

    const isLoading = userTimeDisplay === null || pending;

    const onLinkClick = () => {
        setPopoverOpened(false);
    };

    return (
        <Popover
            opened={popoverOpened}
            onChange={setPopoverOpened}
            position="bottom-start"
            withArrow
            arrowPosition="center"
            shadow="md"
            width="30em"
            middlewares={{
                flip: { fallbackPlacements: ['bottom'] },
                size: {
                    padding: 8,
                },
            }}
        >
            <Popover.Target>
                <Tooltip
                    disabled={popoverOpened}
                    label={
                        <>
                            Моё время сегодня
                            {isSidebarCollapsed && userTimeDisplay !== null && (
                                <Badge color="dark" radius="sm">
                                    {userTimeDisplay.totalTimeProgressDisplay}
                                </Badge>
                            )}
                        </>
                    }
                    position="bottom"
                    middlewares={{ flip: { fallbackAxisSideDirection: 'end' } }}
                >
                    <button
                        type="button"
                        className={clsx(
                            styles.container,
                            isSidebarCollapsed && styles.isSidebarCollapsed,
                        )}
                        onClick={() => {
                            if (popoverOpened) {
                                void refresh();
                                return;
                            }
                            setPopoverOpened(opened => !opened);
                        }}
                    >
                        <div
                            className={clsx(
                                styles.info,
                                !isLoading &&
                                    userTimeDisplay.isDailyMinimumReached &&
                                    styles.complete,
                            )}
                        >
                            {isLoading ? (
                                <Loader
                                    className={styles.loader}
                                    color="gray"
                                    size="xs"
                                    type="dots"
                                />
                            ) : (
                                <IconClock className={styles.clockIcon} />
                            )}
                            {userTimeDisplay !== null && (
                                <span className={styles.text}>
                                    {userTimeDisplay.totalTimeProgressDisplay}
                                </span>
                            )}
                        </div>
                        {!isLoading && (
                            <div
                                className={clsx(
                                    styles.progressFill,
                                    userTimeDisplay.isDailyMinimumReached && styles.complete,
                                )}
                                style={{ width: `${userTimeDisplay.progress}%` }}
                            />
                        )}
                        {!isLoading && userTimeDisplay.isDailyMinimumReached && (
                            <div className={styles.emojiContainer} ref={emojiContainerRef} />
                        )}
                    </button>
                </Tooltip>
            </Popover.Target>
            <Popover.Dropdown styles={{ dropdown: { display: 'flex' } }}>
                <TimeProgressTable onLinkClick={onLinkClick} />
            </Popover.Dropdown>
        </Popover>
    );
};
