import type { FC, PropsWithChildren, ReactNode } from 'react';
import { useMemo, useState } from 'react';

import {
    ActionIcon,
    Button,
    Flex,
    Group,
    Loader as MantineLoader,
    Popover,
    ScrollArea,
    Stack,
    Table,
    Text,
    Tooltip,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';

import { useStoreMap, useUnit } from 'effector-react';

import * as A from 'fp-ts/Array';
import { constVoid, pipe } from 'fp-ts/function';
import * as NEA from 'fp-ts/NonEmptyArray';
import { reverse } from 'fp-ts/Ord';
import * as R from 'fp-ts/Record';

import { IconPencil, IconTrash } from '@tabler/icons-react';
import { parseISO } from 'date-fns';
import { css, styled } from 'styled-components';

import { taskDetailsModel } from '~/store/task-details';
import { $currentUser } from '~/store/user/model';
import { $taskId } from '~/store/view-specific/task';

import type { DeleteTimeRecordInput } from '~/api/time-tracking';
import type { ShortUserInfo } from '~/api/user/contracts';

import type { TimeRecorded } from '~/types/task/Task';
import { TimeRecordOrd } from '~/types/task/Task';
import type { TaskTimeSpent } from '~/types/task/TaskFull';

import { formatShortDate } from '~/utils/dateUtils';
import { ISODateIso } from '~/utils/opaque/iso-date';
import { formatRecordedTime, useCurrentUserRights } from '~/utils/projectUtils';

import { AvatarSwitcher } from '~/components/shared/AvatarSwitcher';
import { UserAvatar } from '~/components/UserAvatar';

import { AddTimeComponent } from './AddTimeComponent';

type DisclosureManyState = Record<string, boolean>;
const useDisclosureMany = (initialStates: DisclosureManyState) => {
    const [states, setStates] = useState(initialStates);

    const open = (id: string) => {
        setStates({ ...states, [id]: true });
    };
    const close = (id: string) => {
        setStates({ ...states, [id]: false });
    };
    const closeAll = () => {
        setStates(
            Object.keys(states).reduce<DisclosureManyState>((acc, key) => {
                acc[key] = false;
                return acc;
            }, {}),
        );
    };
    const toggle = (id: string) => {
        setStates({ ...states, [id]: !(states[id] ?? false) });
    };

    const isOpened = (id: string) => states[id] ?? false;

    const isOpenedAny = useMemo(() => Object.values(states).includes(true), [states]);

    return [isOpened, { open, close, closeAll, toggle, isOpenedAny }] as const;
};

const StyledTable = styled.div`
    padding-block: 0.5em;
`;

const StyledTitleCell = styled(Table.Th)`
    padding-inline: 1.5em;
    font-weight: 400;
    font-size: 12px;
    color: #868e96;
`;

const StyledHeadCell = styled(Table.Th)`
    &:first-of-type {
        padding-inline-start: 1.5em;
    }
`;

const StyledTimeCellContent = styled.div`
    white-space: nowrap;
    padding-inline: 0.5em 1em;
`;

const StyledDateCellContent = styled.div`
    white-space: nowrap;
    padding-inline-end: 1em;
`;

const StyledActionsCell = styled(Table.Td)`
    padding-inline-end: unset;
`;

type RowClick = (parameters: {
    date: Date;
    timeRecordId: string;
    timeRecordedInSeconds: number;
    user: ShortUserInfo;
}) => void;

type EditableTableProps = {
    records: TimeRecorded[];
    recordUser: ShortUserInfo;
    handleEditClick: RowClick;
    handleDeleteClick: RowClick;
    closePopup: (id: string) => void;
};

type SharedRowProps = {
    table: EditableTableProps;
    record: TimeRecorded;
};

const Row: FC<{
    record: Omit<TimeRecorded, 'date' | 'id'>;
    noAvatar?: boolean;
    prefix?: ReactNode;
    suffix?: ReactNode;
}> = ({ record: { user, formattedTime }, noAvatar = false, prefix, suffix }) => (
    <Table.Tr>
        {noAvatar ? null : (
            <StyledHeadCell>
                <UserAvatar name={user.name} src={user.avatarUrl} size={24} />
            </StyledHeadCell>
        )}
        {prefix}
        <Table.Td>
            <StyledTimeCellContent>{formattedTime}</StyledTimeCellContent>
        </Table.Td>
        {suffix}
    </Table.Tr>
);

const EditableRow: FC<SharedRowProps & { isCurrentUserData: boolean }> = ({
    table: { handleEditClick, handleDeleteClick, closePopup },
    record,
    record: { user, date, formattedTime, id, timeInSeconds },
    isCurrentUserData,
}) => {
    const formattedDate = formatShortDate(parseISO(date));
    const { canLogAtDate } = useCurrentUserRights();
    const recordDate = ISODateIso.from(date);
    const isUserCanLog = canLogAtDate(recordDate, isCurrentUserData);

    return (
        <Row
            {...{ record }}
            noAvatar={isCurrentUserData}
            suffix={
                <>
                    <Table.Td width="100%">
                        <StyledDateCellContent>{formattedDate}</StyledDateCellContent>
                    </Table.Td>
                    {isUserCanLog ? (
                        <StyledActionsCell>
                            <Flex>
                                <Tooltip.Group openDelay={700} closeDelay={100}>
                                    <Tooltip label="Изменить запись">
                                        <ActionIcon
                                            size="sm"
                                            variant="subtle"
                                            color="gray"
                                            onClick={() => {
                                                closePopup(user.id);
                                                handleEditClick({
                                                    date: recordDate,
                                                    timeRecordId: id,
                                                    timeRecordedInSeconds: timeInSeconds,
                                                    user,
                                                });
                                            }}
                                        >
                                            <IconPencil />
                                        </ActionIcon>
                                    </Tooltip>
                                    <Popover position="bottom-start" withArrow shadow="md">
                                        <Popover.Target>
                                            <Tooltip label="Удалить запись">
                                                <ActionIcon size="sm" variant="subtle" color="red">
                                                    <IconTrash />
                                                </ActionIcon>
                                            </Tooltip>
                                        </Popover.Target>
                                        <Popover.Dropdown>
                                            <Stack>
                                                <Text size="xs">
                                                    Удалить {formattedTime} за {formattedDate}?
                                                </Text>
                                                <Button
                                                    color="red"
                                                    size="compact-xs"
                                                    onClick={() => {
                                                        handleDeleteClick({
                                                            date: recordDate,
                                                            timeRecordId: id,
                                                            timeRecordedInSeconds: timeInSeconds,
                                                            user,
                                                        });
                                                    }}
                                                >
                                                    Удалить
                                                </Button>
                                            </Stack>
                                        </Popover.Dropdown>
                                    </Popover>
                                </Tooltip.Group>
                            </Flex>
                        </StyledActionsCell>
                    ) : null}
                </>
            }
        />
    );
};

const TimeTable: FC<PropsWithChildren<{ title?: ReactNode }>> = ({ title, children }) => (
    <StyledTable>
        <Table>
            {title !== null ? (
                <Table.Thead>
                    <Table.Tr>
                        <StyledTitleCell colSpan={3}>{title}</StyledTitleCell>
                    </Table.Tr>
                </Table.Thead>
            ) : null}
            <Table.Tbody>{children}</Table.Tbody>
        </Table>
    </StyledTable>
);

const EditableTimeTable: FC<EditableTableProps> = props => {
    const { records, recordUser, closePopup } = props;

    const { currentUser } = useUnit({ currentUser: $currentUser });

    const isCurrentUserData = recordUser.id === currentUser?.id;

    const sortedRecords = pipe(records, A.sort(reverse(TimeRecordOrd)));

    return (
        <TimeTable title={isCurrentUserData ? 'Мое время' : `Время: ${recordUser.name}`}>
            {sortedRecords.map(record => (
                <EditableRow
                    key={record.id}
                    table={props}
                    {...{ record, isCurrentUserData, closePopup }}
                />
            ))}
        </TimeTable>
    );
};

const isDeleteLoadingForUser = ({
    isLoading,
    originalArgs,
    user,
}: {
    isLoading: boolean;
    originalArgs: DeleteTimeRecordInput | null;
    user: ShortUserInfo;
}) => isLoading && originalArgs?.user.id === user.id;

const DeleteTimeLoadingIndicator: FC<{ active: boolean }> = ({ active }) => (
    <MantineLoader
        style={{
            // to prevent height jump
            visibility: active ? undefined : 'hidden',
        }}
        color="gray"
        size="xs"
        type="dots"
    />
);

type UserTimeSpent = {
    totalFormattedTime: string;
    totalTime: number;
    user: ShortUserInfo;
    history: TimeRecorded[];
};

const getUserTimeSpent = (user: ShortUserInfo, items: TaskTimeSpent[]): UserTimeSpent => {
    const totalTime = items.reduce((total, { time_in_seconds }) => total + time_in_seconds, 0);
    return {
        user,
        totalFormattedTime: formatRecordedTime(totalTime),
        totalTime,
        history: items.map<TimeRecorded>(({ time_in_seconds, ...rest }) => ({
            timeInSeconds: time_in_seconds,
            formattedTime: formatRecordedTime(time_in_seconds),
            ...rest,
        })),
    };
};

const useTaskTimeSpent = (): {
    currentUserTime: UserTimeSpent | null;
    otherUsersTime: UserTimeSpent[];
} => {
    const { currentUser } = useUnit({ currentUser: $currentUser });
    const timeRecordedByUsers = useStoreMap(
        taskDetailsModel.$currentTask,
        currentTask => currentTask?.time_recorded_by_users ?? null,
    );

    if (timeRecordedByUsers === null || currentUser === null)
        return { currentUserTime: null, otherUsersTime: [] };

    return pipe(
        timeRecordedByUsers,
        A.partition(({ user }) => user.id === currentUser.id),
        ({ left, right }) => ({
            currentUserTime: getUserTimeSpent(currentUser, right),
            otherUsersTime: pipe(
                left,
                NEA.groupBy(({ user: { id } }) => id),
                R.toArray,
                A.map(([_, items]) => getUserTimeSpent(items[0].user, items)),
                A.filter(({ totalTime }) => totalTime > 0),
            ),
        }),
    );
};

const timeTrackingModel = taskDetailsModel.actions.timeTracking;

const StyledPopoverDropdown = styled(Popover.Dropdown)`
    padding: unset;
`;

const StyledEverhourWidget = styled.div`
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
`;

const Main = styled.div`
    background-color: #f8f9fa;
    display: flex;
    align-items: center;
    gap: 24px 32px;
    justify-content: space-between;
    flex-wrap: wrap;
    padding: 12px 32px;
`;

const PersonalTime = styled.div`
    align-self: stretch;
    display: flex;
    align-items: center;
    gap: 10px;
    font-size: 14px;
    font-weight: 400;
    line-height: 1;
    justify-content: flex-start;
    margin: auto 0;
`;

const Content = styled.div`
    align-self: stretch;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    margin: auto 0;
    gap: 4px;
`;

const UserName = styled.div`
    color: #212529;
    font-weight: 500;
`;

const TimeSpent = styled.button<{ $muted?: boolean }>`
    color: #868e96;
    font-size: 0.9em;
    border: none;
    outline: none;
    background: transparent;
    width: fit-content;
    padding: 0;

    ${({ $muted }) =>
        $muted !== true &&
        css`
            &:hover {
                cursor: pointer;
                text-decoration: underline;
            }
        `}
`;

const WidgetControls = styled.div`
    align-self: stretch;
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 12px;
    font-weight: 500;
    text-align: center;
    line-height: 1;
    justify-content: flex-start;
    margin: auto 0;
`;

const StartButton = styled.button`
    align-self: stretch;
    border-radius: 4px;
    background-color: #12b886;
    color: #ffffff;
    margin: auto 0;
    padding: 5px 16px;
    border: 1px solid #80c95b;
    cursor: pointer;
`;

const Details = styled.div`
    display: flex;
    align-items: flex-start;
    gap: 24px;
    overflow: auto;
    max-height: 11.2em;
    font-size: 12px;
    font-weight: 400;
    line-height: 1;
    justify-content: flex-start;
    flex-wrap: wrap;
    padding: 12px 32px;

    @media (width <= 991px) {
        padding: 12px 20px;
        max-width: 100%;
    }
`;

const UserTime = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    justify-content: flex-start;
`;

const StyledAddTimeSection = styled(AddTimeComponent)`
    padding: 20px;
    max-width: 500px;
`;

const SmallAvatar = styled.div<{ index: number }>`
    margin-right: -10px;
    border-radius: 50%;
    border: 2px solid #f0f0ee;
    background-color: #ffffff;
    z-index: ${props => props.index};

    &:last-child {
        margin-right: 0;
    }
`;

const OverlappingAvatarRow = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
`;

const AdditionalUsersCount = styled.div`
    margin-left: 12px;
    font-size: 12px;
    font-weight: 500;
    color: #868e96;
`;

const OverlappingAvatarRowWrapper = styled.div`
    position: relative;
    display: inline-block;
`;

const UserTimeInfo = styled.div`
    display: flex;
    flex-direction: column;
    gap: 4px;
`;

const Divider = styled.div`
    height: 1px;
    background-color: #e9ecef;
    width: 100%;
`;

const otherUsersCount = 5;

export const EverhourWidget: FC = () => {
    const [otherUsersPopover, { close: closeOtherUsersPopover, open: openOtherUsersPopover }] =
        useDisclosure(false);
    const [
        isOpenedPopup,
        {
            close: closePopup,
            closeAll: closeAllPopups,
            open: openPopup,
            isOpenedAny: isOpenedAnyPopup,
        },
    ] = useDisclosureMany({});

    const {
        currentUser,
        currentTaskId,
        deleteTimeRecord,
        isDeleteLoading,
        deleteOriginalArgs,
        showAddTimeSection,
        setShowAddTimeSection,
        setEditMode,
    } = useUnit({
        currentUser: $currentUser,
        currentTaskId: $taskId,

        deleteTimeRecord: timeTrackingModel.deleteTimeRecordInitiated,
        isDeleteLoading: timeTrackingModel.$isTimeRecordDeleting,
        deleteOriginalArgs: timeTrackingModel.$deleteTimeRecordParams,

        showAddTimeSection: timeTrackingModel.addTimeSection.$isOpen,
        setShowAddTimeSection: timeTrackingModel.addTimeSection.set,
        editMode: timeTrackingModel.$editMode,
        setEditMode: timeTrackingModel.editModeChanged,
    });
    const { currentUserTime, otherUsersTime } = useTaskTimeSpent();

    const { canLogForOthers } = useCurrentUserRights();

    if (currentTaskId === null || currentUser === null) return null;

    const handleEditClick: RowClick = ({ date, timeRecordId, timeRecordedInSeconds, user }) => {
        setEditMode({
            userId: user.id,
            preselectedDate: date,
            timeRecordId,
            timeRecordedInSeconds,
        });

        setShowAddTimeSection(true);
    };

    const handleDeleteClick: RowClick = ({ timeRecordId, timeRecordedInSeconds, date, user }) => {
        deleteTimeRecord({
            id: timeRecordId,
            user,
            date: ISODateIso.to(date),
            task_id: currentTaskId,
            time_in_seconds: timeRecordedInSeconds,
        });
    };

    const handleShowUserTime = (userId: string) => {
        openPopup(userId);
    };

    return (
        <StyledEverhourWidget>
            <Main>
                <PersonalTime>
                    <AvatarSwitcher
                        avatar={currentUser.avatarUrl}
                        author={currentUser.name}
                        size={32}
                    />
                    <Content>
                        <UserName>{currentUser.name}</UserName>
                        {currentUserTime === null ? null : currentUserTime.history.length > 0 ? (
                            <Popover
                                position="bottom-start"
                                withArrow
                                shadow="md"
                                opened={isOpenedPopup(currentUser.id)}
                                onChange={() => {
                                    closePopup(currentUser.id);
                                }}
                            >
                                <Popover.Target>
                                    <Group>
                                        <TimeSpent
                                            onClick={() => {
                                                handleShowUserTime(currentUser.id);
                                            }}
                                        >
                                            {currentUserTime.totalFormattedTime}
                                        </TimeSpent>
                                        <DeleteTimeLoadingIndicator
                                            active={isDeleteLoadingForUser({
                                                isLoading: isDeleteLoading,
                                                originalArgs: deleteOriginalArgs,
                                                user: currentUser,
                                            })}
                                        />
                                    </Group>
                                </Popover.Target>
                                <StyledPopoverDropdown>
                                    <ScrollArea.Autosize
                                        mah={300}
                                        offsetScrollbars
                                        type="auto"
                                        scrollbars="y"
                                    >
                                        <EditableTimeTable
                                            records={currentUserTime.history}
                                            recordUser={currentUser}
                                            handleEditClick={handleEditClick}
                                            handleDeleteClick={handleDeleteClick}
                                            closePopup={closePopup}
                                        />
                                    </ScrollArea.Autosize>
                                </StyledPopoverDropdown>
                            </Popover>
                        ) : (
                            <TimeSpent $muted>{formatRecordedTime(0)}</TimeSpent>
                        )}
                    </Content>
                </PersonalTime>
                <WidgetControls>
                    <StartButton
                        onClick={() => {
                            setShowAddTimeSection(true);
                            setEditMode(null);
                        }}
                    >
                        Добавить время
                    </StartButton>
                </WidgetControls>
            </Main>
            {otherUsersTime.length > 0 ? (
                <>
                    <Details
                        ref={element => {
                            if (element === null) return constVoid;
                            const onScroll = () => {
                                if (isOpenedAnyPopup) closeAllPopups();
                            };
                            element.addEventListener('scroll', onScroll);
                            return () => {
                                element.removeEventListener('scroll', onScroll);
                            };
                        }}
                    >
                        {canLogForOthers || otherUsersTime.length <= 3 ? (
                            otherUsersTime.map(userTime => (
                                <UserTime key={userTime.user.id}>
                                    <AvatarSwitcher
                                        avatar={userTime.user.avatarUrl ?? null}
                                        author={userTime.user.name}
                                        size={32}
                                    />
                                    <UserTimeInfo>
                                        <UserName>{userTime.user.name}</UserName>
                                        <Popover
                                            position="bottom-start"
                                            withArrow
                                            shadow="md"
                                            opened={isOpenedPopup(userTime.user.id)}
                                            onChange={() => {
                                                closePopup(userTime.user.id);
                                            }}
                                        >
                                            <Popover.Target>
                                                <Group>
                                                    <TimeSpent
                                                        onClick={() => {
                                                            handleShowUserTime(userTime.user.id);
                                                        }}
                                                    >
                                                        {userTime.totalFormattedTime}
                                                    </TimeSpent>
                                                    <DeleteTimeLoadingIndicator
                                                        active={isDeleteLoadingForUser({
                                                            isLoading: isDeleteLoading,
                                                            originalArgs: deleteOriginalArgs,
                                                            user: userTime.user,
                                                        })}
                                                    />
                                                </Group>
                                            </Popover.Target>
                                            <StyledPopoverDropdown>
                                                <ScrollArea.Autosize
                                                    mah={300}
                                                    offsetScrollbars
                                                    type="auto"
                                                    scrollbars="y"
                                                >
                                                    <EditableTimeTable
                                                        records={userTime.history}
                                                        recordUser={userTime.user}
                                                        handleEditClick={handleEditClick}
                                                        handleDeleteClick={handleDeleteClick}
                                                        closePopup={closePopup}
                                                    />
                                                </ScrollArea.Autosize>
                                            </StyledPopoverDropdown>
                                        </Popover>
                                    </UserTimeInfo>
                                </UserTime>
                            ))
                        ) : (
                            <Popover
                                position="bottom"
                                withArrow
                                shadow="md"
                                opened={otherUsersPopover}
                            >
                                <Popover.Target>
                                    <OverlappingAvatarRowWrapper
                                        onMouseEnter={openOtherUsersPopover}
                                        onMouseLeave={closeOtherUsersPopover}
                                    >
                                        <OverlappingAvatarRow>
                                            {otherUsersTime
                                                .slice(0, otherUsersCount)
                                                .map((userTime, index) => (
                                                    <SmallAvatar
                                                        key={userTime.user.id}
                                                        index={index}
                                                    >
                                                        <AvatarSwitcher
                                                            avatar={userTime.user.avatarUrl}
                                                            author={userTime.user.name}
                                                            size={24}
                                                        />
                                                    </SmallAvatar>
                                                ))}
                                            {otherUsersTime.length > otherUsersCount && (
                                                <AdditionalUsersCount>
                                                    +{otherUsersTime.length - otherUsersCount}
                                                </AdditionalUsersCount>
                                            )}
                                        </OverlappingAvatarRow>
                                    </OverlappingAvatarRowWrapper>
                                </Popover.Target>
                                <StyledPopoverDropdown style={{ pointerEvents: 'none' }}>
                                    <TimeTable>
                                        {otherUsersTime.map(
                                            ({ totalFormattedTime, totalTime, user }) => (
                                                <Row
                                                    key={user.id}
                                                    record={{
                                                        user,
                                                        formattedTime: totalFormattedTime,
                                                        timeInSeconds: totalTime,
                                                    }}
                                                    prefix={<Table.Td>{user.name}</Table.Td>}
                                                />
                                            ),
                                        )}
                                    </TimeTable>
                                </StyledPopoverDropdown>
                            </Popover>
                        )}
                    </Details>
                    <Divider />
                </>
            ) : null}
            {showAddTimeSection ? <StyledAddTimeSection taskId={currentTaskId} /> : null}
        </StyledEverhourWidget>
    );
};
