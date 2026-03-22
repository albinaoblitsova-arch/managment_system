import type { FC } from 'react';
import { useCallback, useEffect, useMemo, useRef } from 'react';

import { alpha, Tooltip } from '@mantine/core';
import { usePrevious } from '@mantine/hooks';

import { useUnit } from 'effector-react';

import {
    addDays,
    differenceInDays,
    eachDayOfInterval,
    eachMonthOfInterval,
    eachWeekOfInterval,
    endOfMonth,
    endOfWeek,
    format,
    getDaysInMonth,
    isBefore,
    isWeekend,
    startOfWeek,
} from 'date-fns';
import { styled } from 'styled-components';
import { match } from 'ts-pattern';

import {
    $timelineTasksRows,
    $timelineZoom,
    type TimelineBounds,
    timelineBounds,
    type TimelineZoom,
} from '~/store/project/views/timeline';
import { useNow } from '~/store/shared/current-date/model';
import { $userVacationTaskConstraints } from '~/store/vacations/constraints';

import { VacationDateRangeType } from '~/api/vacations/contracts';

import { getNow } from '~/utils/dateUtils';
import type { ISODate } from '~/utils/opaque/iso-date';
import { ISODateIso } from '~/utils/opaque/iso-date';
import { getCurrentRangeType } from '~/utils/vacations/ranges';

import { useTaskNavigation } from '~/hooks/useTaskNavigation';

import { UserAvatarGroup } from '~/components/UserAvatarGroup';

import { TimelineFilterBar } from './FilterBar';

const periodItemsFormat: Record<
    Exclude<TimelineZoom, 'month'>,
    (date: Date, bounds: TimelineBounds) => string
> = {
    day: date => format(date, 'd'),
    week: (date, { startDate, endDate }) => {
        if (isBefore(startOfWeek(date), startDate)) {
            return `${format(startDate, 'd')} - ${format(endOfWeek(date), 'd')}`;
        }
        if (isBefore(endDate, endOfWeek(date))) {
            return `${format(startOfWeek(date), 'd')} - ${format(endDate, 'd')}`;
        }
        return `${format(startOfWeek(date), 'd')} - ${format(endOfWeek(date), 'd')}`;
    },
};

const daysInPeriod: Record<TimelineZoom, (date: Date, bounds: TimelineBounds) => number> = {
    day: () => 1,
    week: (date, { startDate, endDate }) => {
        if (isBefore(startOfWeek(date), startDate)) {
            return differenceInDays(endOfWeek(date), startDate) + 1;
        }
        if (isBefore(endDate, endOfWeek(date))) {
            return differenceInDays(endDate, startOfWeek(date)) + 1;
        }
        return 7;
    },
    month: date => getDaysInMonth(date),
};

const cellWidth = 70;
const weekDayCellWidth = 50;
const monthDayCellWidth = 20;

const cellWidthByZoom: Record<TimelineZoom, number> = {
    day: cellWidth,
    week: weekDayCellWidth,
    month: monthDayCellWidth,
};

const getDatePosition = (taskDate: ISODate, startDate: Date, zoom: TimelineZoom) =>
    differenceInDays(ISODateIso.from(taskDate), startDate) * cellWidthByZoom[zoom] + 4;

const getDateWidth = (
    startDate: ISODate | null,
    endDate: ISODate | null,
    dateToOrder: ISODate,
    zoom: TimelineZoom,
) => {
    const start = startDate ? ISODateIso.from(startDate) : ISODateIso.from(dateToOrder);
    const end = endDate ? ISODateIso.from(endDate) : ISODateIso.from(dateToOrder);

    return differenceInDays(addDays(end, 1), start) * cellWidthByZoom[zoom] - 8;
};

const TimelineWrapper = styled.div`
    overflow: auto;
    flex: 1;
    width: 100%;
    display: flex;
    align-items: flex-start;
    height: 100%;
`;

const TimelineContainer = styled.div<{ $daysCount: number; $zoom: TimelineZoom }>`
    flex: 1;
    min-width: 100%;
    width: max-content;
    display: grid;
    grid-template-columns: repeat(
        ${props => props.$daysCount},
        ${props => cellWidthByZoom[props.$zoom]}px
    );
    align-content: start;
    position: relative;
    padding-bottom: 16px;
    min-height: 100%;
`;

const foldZoom = (zoom: TimelineZoom): number => (zoom === 'month' ? 35 : 70);

const mapRangeTypeToColor: Record<VacationDateRangeType, string> = {
    [VacationDateRangeType.Allowed]: 'var(--mantine-color-body)',
    [VacationDateRangeType.AllowedWithWarning]: 'var(--mantine-color-yellow-0)',
    [VacationDateRangeType.BannedGuildConflictsRed]: 'var(--mantine-color-red-1)',
    [VacationDateRangeType.BannedOtherReasonsGrey]: 'var(--mantine-color-gray-3)',
};

const mapRangeTypeToWeekendColor: Record<VacationDateRangeType, string> = {
    [VacationDateRangeType.Allowed]: 'var(--mantine-color-gray-0)',
    [VacationDateRangeType.AllowedWithWarning]: 'var(--mantine-color-yellow-1)',
    [VacationDateRangeType.BannedGuildConflictsRed]: 'var(--mantine-color-red-2)',
    [VacationDateRangeType.BannedOtherReasonsGrey]: 'var(--mantine-color-gray-4)',
};

const PeriodColumn = styled.div<{
    $index: number;
    $isWeekend: boolean;
    $zoom: TimelineZoom;
    $daysInPeriod: number;
    $daysInPreviousPeriods: number;
    $rangeType: VacationDateRangeType;
}>`
    width: ${props => props.$daysInPeriod * cellWidthByZoom[props.$zoom]}px;
    top: ${props => foldZoom(props.$zoom)}px;
    min-height: calc(100% - ${props => foldZoom(props.$zoom)}px);
    position: absolute;
    background-color: ${props =>
        props.$zoom === 'day'
            ? props.$isWeekend
                ? mapRangeTypeToWeekendColor[props.$rangeType]
                : mapRangeTypeToColor[props.$rangeType]
            : 'var(--mantine-color-body)'};
    border-right: 1px solid var(--mantine-color-gray-1);
    left: ${props => props.$daysInPreviousPeriods * cellWidthByZoom[props.$zoom]}px;
`;

const TodayIndicatorDiv = styled.div<{ $daysFromStartDate: number; $zoom: TimelineZoom }>`
    position: absolute;
    left: ${props => {
        if (props.$zoom === 'day') {
            return (
                props.$daysFromStartDate * cellWidthByZoom[props.$zoom] +
                cellWidthByZoom[props.$zoom] / 2
            );
        }
        return props.$daysFromStartDate * cellWidthByZoom[props.$zoom];
    }}px;
    width: 1px;
    top: ${props => foldZoom(props.$zoom)}px;
    min-height: calc(100% - ${props => foldZoom(props.$zoom)}px);
    background-color: red;
`;

const TodayIndicator: FC<{ startDate: Date }> = ({ startDate }) => {
    const { zoom } = useUnit({ zoom: $timelineZoom });
    const { currentTime } = useNow();
    return (
        <TodayIndicatorDiv
            $daysFromStartDate={differenceInDays(currentTime, startDate)}
            $zoom={zoom}
        />
    );
};

const Cell = styled.div`
    text-align: center;
    font-size: 12px;
    padding: 8px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    background-color: var(--mantine-color-gray-0);
    color: var(--mantine-color-gray-5);
    height: 35px;
    position: sticky;
    top: 0;
    left: 0;
    z-index: 3;
`;

const MonthCell = styled(Cell)<{ $daysInMonth: number }>`
    border-left: 1px solid var(--mantine-color-gray-1);
    grid-column: span ${props => props.$daysInMonth};
    display: flex;
    text-transform: capitalize;
`;

const PeriodCell = styled(Cell)<{
    $isWeekend: boolean;
    $zoom: TimelineZoom;
    $daysInPeriod: number;
    $rangeType: VacationDateRangeType;
}>`
    border-right: 1px solid var(--mantine-color-gray-1);
    border-top: 1px solid var(--mantine-color-gray-1);
    background-color: ${props =>
        props.$zoom === 'day'
            ? props.$isWeekend
                ? mapRangeTypeToWeekendColor[props.$rangeType]
                : mapRangeTypeToColor[props.$rangeType]
            : 'var(--mantine-color-body)'};
    margin-bottom: 16px;
    grid-column: span ${props => props.$daysInPeriod};
    top: 35px;

    &:last-child {
        border-right: none;
    }
`;

const TasksRow = styled.div`
    position: relative;
    height: 50px;
    grid-column: 1 / -1;
`;

const TaskBar = styled.div<{
    $statusColor: string;
    $zoom: TimelineZoom;
    $datePosition: number;
    $dateWidth: number;
}>`
    position: absolute;
    height: 40px;
    top: 5px;
    background-color: ${props => alpha(props.$statusColor, 0.12)};
    border: 1px solid ${props => props.$statusColor};
    color: var(--mantine-color-text);
    font-size: 12px;
    border-radius: 8px;
    overflow: hidden;
    cursor: pointer;
    padding: 0 4px 0 ${props => (props.$zoom === 'month' ? 4 : 16)}px;
    left: ${props => props.$datePosition}px;
    width: ${props => props.$dateWidth}px;
    display: flex;
    align-items: center;

    &::before {
        position: absolute;
        left: 0;
        background-color: ${props => props.$statusColor};
        width: ${props => (props.$zoom === 'month' ? 4 : 8)}px;
        height: 100%;
        content: '';
    }
`;

const TaskName = styled.span`
    margin-left: 4px;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
`;

export const Timeline: FC = () => {
    const timelineWrapperRef = useRef<HTMLDivElement>(null);

    const {
        zoom,
        tasksRows,
        selectedUserVacationTaskConstraints: { ranges },
    } = useUnit({
        zoom: $timelineZoom,
        tasksRows: $timelineTasksRows,
        selectedUserVacationTaskConstraints: $userVacationTaskConstraints,
    });
    const previousZoom = usePrevious(zoom);
    const { navigateToTask } = useTaskNavigation();
    const initialZoomRef = useRef(zoom);

    const bounds = timelineBounds;
    const { startDate, endDate } = bounds;

    const daysCount = useMemo(() => differenceInDays(endDate, startDate) + 1, [startDate, endDate]);

    const periods = match(zoom)
        .with('day', () => eachDayOfInterval({ start: startDate, end: endDate }))
        .with('week', () => eachWeekOfInterval({ start: startDate, end: endDate }))
        .with('month', () => eachMonthOfInterval({ start: startDate, end: endDate }))
        .exhaustive();

    const scrollToToday = (behavior: ScrollBehavior, currentZoom: TimelineZoom, start: Date) => {
        if (timelineWrapperRef.current) {
            const todayPosition = differenceInDays(getNow(), start) * cellWidthByZoom[currentZoom];
            const containerWidth = timelineWrapperRef.current.clientWidth;

            timelineWrapperRef.current.scrollTo({
                behavior,
                left: todayPosition - containerWidth / 16,
            });
        }
    };

    const scrollToTodayWithCurrentZoom = useCallback(() => {
        scrollToToday('smooth', zoom, startDate);
    }, [startDate, zoom]);

    useEffect(() => {
        scrollToToday('instant', initialZoomRef.current, startDate);
    }, [startDate]);

    useEffect(() => {
        if (timelineWrapperRef.current) {
            if (previousZoom !== undefined) {
                const position = timelineWrapperRef.current.scrollLeft;
                const newPosition =
                    (position / cellWidthByZoom[previousZoom]) * cellWidthByZoom[zoom];
                timelineWrapperRef.current.scrollTo({ left: newPosition, behavior: 'instant' });
            }
        }
    }, [previousZoom, zoom]);

    return (
        <>
            <TimelineFilterBar onTodayClick={scrollToTodayWithCurrentZoom} />
            <TimelineWrapper ref={timelineWrapperRef}>
                <TimelineContainer $daysCount={daysCount} $zoom={zoom}>
                    {periods.map((period, index) => (
                        <PeriodColumn
                            key={`day-${period.toISOString()}-column`}
                            $zoom={zoom}
                            $index={index}
                            $isWeekend={isWeekend(period)}
                            $daysInPeriod={daysInPeriod[zoom](period, bounds)}
                            $daysInPreviousPeriods={periods.reduce(
                                (acc, currentPeriod, currentIndex) => {
                                    if (currentIndex < index) {
                                        return acc + daysInPeriod[zoom](currentPeriod, bounds);
                                    }
                                    return acc;
                                },
                                0,
                            )}
                            $rangeType={getCurrentRangeType(period, ranges)}
                        />
                    ))}
                    <TodayIndicator {...{ startDate }} />
                    {eachMonthOfInterval({ start: startDate, end: endDate }).map(monthStart => {
                        const monthEnd = endOfMonth(monthStart);
                        const monthStartDay = monthStart < startDate ? startDate : monthStart;
                        const monthEndDay = monthEnd > endDate ? endDate : monthEnd;
                        const daysInMonth = differenceInDays(monthEndDay, monthStartDay) + 1;
                        return (
                            <MonthCell
                                key={`month-${monthStart.toISOString()}`}
                                $daysInMonth={daysInMonth}
                            >
                                {format(monthStart, 'LLLL yyy')}
                            </MonthCell>
                        );
                    })}
                    {zoom !== 'month' &&
                        periods.map(period => (
                            <PeriodCell
                                key={`period-${period.toISOString()}`}
                                $isWeekend={isWeekend(period)}
                                $zoom={zoom}
                                $daysInPeriod={daysInPeriod[zoom](period, bounds)}
                                $rangeType={getCurrentRangeType(period, ranges)}
                            >
                                {periodItemsFormat[zoom](period, bounds)}
                            </PeriodCell>
                        ))}
                    {tasksRows.map(tasksRow => (
                        <TasksRow key={tasksRow[0]?.id}>
                            {tasksRow.map(task => (
                                <Tooltip.Floating
                                    label={task.name}
                                    position="top-start"
                                    key={task.id}
                                >
                                    <TaskBar
                                        onClick={() => {
                                            navigateToTask(task.id);
                                        }}
                                        $datePosition={getDatePosition(
                                            task.dateToOrder,
                                            startDate,
                                            zoom,
                                        )}
                                        $dateWidth={getDateWidth(
                                            task.startDate,
                                            task.dueDate,
                                            task.dateToOrder,
                                            zoom,
                                        )}
                                        $statusColor={task.status.color}
                                        $zoom={zoom}
                                    >
                                        {task.assignee.length > 0 && (
                                            <UserAvatarGroup
                                                users={task.assignee}
                                                max={3}
                                                size={32}
                                            />
                                        )}
                                        <TaskName>{task.name}</TaskName>
                                    </TaskBar>
                                </Tooltip.Floating>
                            ))}
                        </TasksRow>
                    ))}
                </TimelineContainer>
            </TimelineWrapper>
        </>
    );
};
