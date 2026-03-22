import type { FC, MouseEvent, ReactNode } from 'react';
import { useMemo, useRef, useState } from 'react';

import { Button, Checkbox, Group, Popover, Select, Stack, Text } from '@mantine/core';
import { Calendar } from '@mantine/dates';

import { addDays, addWeeks, isAfter, isBefore, isSameDay, nextSaturday } from 'date-fns';
import { styled } from 'styled-components';

import { useNow } from '~/store/shared/current-date/model';

import { formatShortDayMonth } from '~/utils/dateUtils';
import { enter } from '~/utils/keyboard';
import { ISODateIso } from '~/utils/opaque/iso-date';

import { media } from '~/styles/media';
import { StyledPopoverDropdown } from '~/styles/StyledPopoverDropdown';

import { useDatesRangeWithDrafts } from './dates-range-with-drafts';

import CalendarIcon from '~/assets/icons/calendar.svg?react';
import ClearIcon from '~/assets/icons/clear.svg?react';

import { DateInput } from '../shared/DateInput';

type ButtonConfig = {
    label: string;
    info: string;
    setDate: () => Date;
};

const makeButtonConfig = ({
    label,
    getDate,
    renderInfo,
}: {
    label: string;
    getDate: () => Date;
    renderInfo: (date: Date) => string;
}): ButtonConfig => {
    const date = getDate();
    return {
        label,
        info: renderInfo(date),
        setDate: () => date,
    };
};

const getButtonsConfig = (now: Date): ButtonConfig[] => [
    makeButtonConfig({
        label: 'Сегодня',
        getDate: () => now,
        renderInfo: date => date.toLocaleString('ru', { weekday: 'short' }),
    }),
    makeButtonConfig({
        label: 'Завтра',
        getDate: () => addDays(now, 1),
        renderInfo: date => date.toLocaleString('ru', { weekday: 'short' }),
    }),
    makeButtonConfig({
        label: 'Выходные',
        getDate: () => nextSaturday(now),
        renderInfo: date => date.toLocaleString('ru', { weekday: 'short' }),
    }),
    makeButtonConfig({
        label: 'Следующая неделя',
        getDate: () => addWeeks(now, 1),
        renderInfo: date => date.toLocaleString('ru', { weekday: 'short' }),
    }),
    makeButtonConfig({
        label: 'Следующие выходные',
        getDate: () => addWeeks(nextSaturday(now), 1),
        renderInfo: formatShortDayMonth,
    }),
    makeButtonConfig({
        label: '2 недели',
        getDate: () => addWeeks(now, 2),
        renderInfo: formatShortDayMonth,
    }),
    makeButtonConfig({
        label: '4 недели',
        getDate: () => addWeeks(now, 4),
        renderInfo: formatShortDayMonth,
    }),
];

const atFold = (styles: string) => `
    @media (max-width: 35em) {
        ${styles}
    }
`;

const Container = styled.div`
    display: flex;
    flex-direction: column;
`;

const InputWrapper = styled.div`
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 12px 16px;
    gap: 16px;

    & > div {
        flex: 1;
    }

    ${media.touch('--input-fz: 1rem')}

    ${atFold('flex-flow: column')}
`;

const ControlWrapper = styled.div`
    display: flex;
    flex-direction: column;
    width: 240px;
    background: #f8f9fa;
    flex: 1;

    ${atFold(`
        width: unset;
        max-height: 8.5em;
        overflow: auto;
    `)}
`;

const ButtonWrapper = styled.div`
    padding: 10px 8px 0;

    ${atFold(`padding-block: 0.5em`)}
`;

const WorkArea = styled.div`
    display: flex;

    ${atFold('flex-flow: column-reverse')}
`;

const ButtonInfo = styled.span`
    color: #868e96;
    font-size: 12px;
    text-transform: capitalize;
    white-space: nowrap;
`;

const RecurrenceButtonWrapper = styled.div`
    border-top: 1px solid #e9ecef;
`;

export const ClearButton = styled.button`
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
`;

export const ClearButtonPlaceholder = styled.div`
    width: 34px;
`;

const RecurrenceWrapper = styled.div`
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 10px 16px;
`;

const StyledCalendar = styled(Calendar)`
    ${atFold('padding-block-start: unset !important;')}
`;

const PresetButtons: FC<{ onDateSelect: (date: Date) => void }> = ({ onDateSelect }) => {
    const { currentTime } = useNow();

    const buttonsConfig = getButtonsConfig(currentTime);

    return (
        <Button.Group orientation="vertical">
            {buttonsConfig.map(({ info, label, setDate }) => (
                <Button
                    key={label}
                    justify="space-between"
                    variant="datepicker"
                    fullWidth
                    rightSection={<ButtonInfo>{info}</ButtonInfo>}
                    onClick={() => {
                        onDateSelect(setDate());
                    }}
                >
                    {label}
                </Button>
            ))}
        </Button.Group>
    );
};

type Flow = 'buttons' | 'recurrence';

export type EnchantedDatePickerProps = {
    children: ReactNode | ((props: { isOpen: boolean }) => ReactNode);
    initialDateFrom: Date | null;
    initialDateTo: Date | null;
    onDateRangeSelected: (dateRange: [Date | null, Date | null]) => void;
    className?: string;
    open?: boolean;
    onOpenChange?: (value: boolean) => void;
    startDateDisabled?: boolean;
    dueDateDisabled?: boolean;
    excludeDate?: (date: Date) => boolean;
    onDatesChange?: (date: Date | null, model: ReturnType<typeof useDatesRangeWithDrafts>) => void;
    needDatesUpdate?: boolean;
    setNeedDatesUpdate?: (data: boolean) => void;
};

export const EnchantedDatePicker: FC<EnchantedDatePickerProps> = ({
    children,
    initialDateFrom,
    initialDateTo,
    onDateRangeSelected,
    className,
    open,
    onOpenChange,
    startDateDisabled = false,
    dueDateDisabled = false,
    excludeDate,
    onDatesChange,
    needDatesUpdate = true,
    setNeedDatesUpdate,
}) => {
    const [isOpenInternal, setIsOpenInternal] = useState(false);

    const isOpen = open ?? isOpenInternal;
    const setIsOpen = onOpenChange ?? setIsOpenInternal;

    const dateToInputRef = useRef<HTMLInputElement>(null);
    const dateFromInputRef = useRef<HTMLInputElement>(null);
    const { activeField, setActiveField, ...range } = useDatesRangeWithDrafts();

    const [flow, setFlow] = useState<Flow>('buttons');

    const [createNewTask, setCreateNewTask] = useState(false);
    const [repeatAlways, setRepeatAlways] = useState(false);
    const [updateStatus, setUpdateStatus] = useState(false);

    const handleQuickSelect = (newDate: Date) => {
        range.setParsedStartDate(null);
        range.setParsedDueDate(newDate);
    };

    const handleClearDateFrom = () => {
        range.setParsedStartDate(null);
    };
    const handleClearDateTo = () => {
        range.setParsedDueDate(null);
    };

    const editMode = useMemo(() => {
        if (
            (activeField === 'start' && range.parsedDueDate !== null) ||
            (activeField === 'due' && range.parsedStartDate !== null)
        ) {
            return 'range';
        }
        return 'default';
    }, [activeField, range.parsedStartDate, range.parsedDueDate]);

    const handlePopoverClose = () => {
        setIsOpen(false);
        if (needDatesUpdate) {
            onDateRangeSelected(range.submit());
            setNeedDatesUpdate?.(false);
        }
    };

    const handlePopoverOpen = (e: MouseEvent) => {
        e.stopPropagation();
        // Reset dates to initial values when opening
        range.setParsedStartDate(initialDateFrom);
        range.setParsedDueDate(initialDateTo);
        setIsOpen(true);
        // Focus the date input on next render
        setTimeout(() => dateToInputRef.current?.focus(), 0);
    };

    const onInputEnterPress = enter(handlePopoverClose);

    const onDatePickerChange = (date: Date) => {
        if (editMode === 'range') {
            if (activeField === 'start') {
                if (
                    date !== null &&
                    range.parsedDueDate !== null &&
                    isAfter(date, range.parsedDueDate)
                ) {
                    range.setParsedDueDate(null);
                    queueMicrotask(() => dateToInputRef.current?.focus());
                } else {
                    range.setParsedStartDate(date);
                }
            } else {
                if (
                    date !== null &&
                    range.parsedStartDate !== null &&
                    isBefore(date, range.parsedStartDate)
                ) {
                    range.setParsedStartDate(null);
                    range.setParsedDueDate(date);
                } else {
                    range.setParsedDueDate(date);
                }
            }
        } else {
            if (activeField === 'start') {
                range.setParsedStartDate(date);
                queueMicrotask(() => dateToInputRef.current?.focus());
            } else {
                range.setParsedDueDate(date);
            }
        }
    };

    return (
        <Popover
            position="bottom-start"
            middlewares={{ flip: { mainAxis: false }, shift: { crossAxis: true } }}
            opened={isOpen}
            onChange={setIsOpen}
            onClose={handlePopoverClose}
        >
            <Popover.Target>
                {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events,jsx-a11y/no-static-element-interactions */}
                <div onClick={handlePopoverOpen} className={className}>
                    {typeof children === 'function' ? children({ isOpen }) : children}
                </div>
            </Popover.Target>
            <StyledPopoverDropdown
                $padding="0"
                onClick={e => {
                    e.stopPropagation();
                }}
            >
                <Container>
                    <InputWrapper>
                        <DateInput
                            ref={dateFromInputRef}
                            onFocus={() => {
                                setActiveField('start');
                            }}
                            onBlur={() => {
                                range.startDateDraftSubmit();
                                setActiveField('due');
                            }}
                            data-focused={activeField === 'start'}
                            onKeyDown={onInputEnterPress}
                            leftSection={<CalendarIcon />}
                            rightSection={
                                range.parsedStartDate !== null ? (
                                    <ClearButton onClick={handleClearDateFrom}>
                                        <ClearIcon width={16} height={16} />
                                    </ClearButton>
                                ) : (
                                    <ClearButtonPlaceholder />
                                )
                            }
                            placeholder="Дата начала"
                            value={
                                range.startDateDraft === null
                                    ? ''
                                    : ISODateIso.to(range.startDateDraft)
                            }
                            onInput={({ currentTarget: { valueAsDate } }) => {
                                range.setStartDateDraft(valueAsDate);
                            }}
                            styles={{
                                input: {
                                    [`@media ${media.touchQuery}`]: {
                                        '--input-fz': '1rem',
                                    },
                                },
                            }}
                            disabled={startDateDisabled}
                        />
                        <DateInput
                            ref={dateToInputRef}
                            onFocus={() => {
                                setActiveField('due');
                            }}
                            onBlur={range.dueDateDraftSubmit}
                            data-focused={activeField === 'due'}
                            onKeyDown={onInputEnterPress}
                            leftSection={<CalendarIcon />}
                            rightSection={
                                range.parsedDueDate !== null ? (
                                    <ClearButton onClick={handleClearDateTo}>
                                        <ClearIcon width={16} height={16} />
                                    </ClearButton>
                                ) : (
                                    <ClearButtonPlaceholder />
                                )
                            }
                            placeholder="Дата окончания"
                            value={
                                range.dueDateDraft === null ? '' : ISODateIso.to(range.dueDateDraft)
                            }
                            onInput={({ currentTarget: { valueAsDate } }) => {
                                range.setDueDateDraft(valueAsDate);
                            }}
                            disabled={dueDateDisabled}
                        />
                    </InputWrapper>
                    <WorkArea>
                        <ControlWrapper>
                            {flow === 'buttons' && (
                                <>
                                    <ButtonWrapper>
                                        <PresetButtons onDateSelect={handleQuickSelect} />
                                    </ButtonWrapper>
                                    <RecurrenceButtonWrapper />
                                </>
                            )}
                            {flow === 'recurrence' && (
                                <RecurrenceWrapper>
                                    <Text size="xs" fw={700}>
                                        Рекуррентность
                                    </Text>
                                    <Stack gap={6}>
                                        <Select
                                            placeholder="Выберите период"
                                            data={[
                                                { value: 'day', label: 'День' },
                                                { value: 'week', label: 'Неделя' },
                                                { value: 'month', label: 'Месяц' },
                                                { value: 'year', label: 'Год' },
                                            ]}
                                        />
                                        <Select
                                            placeholder="Выберите условие"
                                            data={[
                                                { value: 'never', label: 'Никогда' },
                                                { value: 'after', label: 'После' },
                                                { value: 'on_date', label: 'В дату' },
                                            ]}
                                        />
                                    </Stack>
                                    <Stack gap={12}>
                                        <Checkbox
                                            size="xs"
                                            label="Создавать новую задачу"
                                            checked={createNewTask}
                                            onChange={event => {
                                                setCreateNewTask(event.currentTarget.checked);
                                            }}
                                        />
                                        <Checkbox
                                            size="xs"
                                            label="Повторять всегда"
                                            checked={repeatAlways}
                                            onChange={event => {
                                                setRepeatAlways(event.currentTarget.checked);
                                            }}
                                        />
                                        <Checkbox
                                            size="xs"
                                            label="Обновлять статус:"
                                            checked={updateStatus}
                                            onChange={event => {
                                                setUpdateStatus(event.currentTarget.checked);
                                            }}
                                        />
                                    </Stack>
                                    <Group gap={8} justify="flex-end" color="gray">
                                        <Button
                                            size="xs"
                                            variant="transparent"
                                            onClick={() => {
                                                setFlow('buttons');
                                            }}
                                        >
                                            Отменить
                                        </Button>
                                        <Button size="xs">Сохранить</Button>
                                    </Group>
                                </RecurrenceWrapper>
                            )}
                        </ControlWrapper>
                        <StyledCalendar
                            p="md"
                            withCellSpacing={false}
                            onMouseDown={e => {
                                e.preventDefault();
                            }}
                            excludeDate={excludeDate}
                            getDayProps={date => {
                                const selected =
                                    (range.parsedDueDate !== null &&
                                        isSameDay(date, range.parsedDueDate)) ||
                                    (range.parsedStartDate !== null &&
                                        isSameDay(date, range.parsedStartDate));
                                const isAfterStartDate =
                                    range.parsedStartDate !== null &&
                                    isAfter(date, range.parsedStartDate);
                                const isBeforeDueDate =
                                    range.parsedDueDate !== null &&
                                    isBefore(date, range.parsedDueDate);
                                const inRange = selected || (isAfterStartDate && isBeforeDueDate);
                                const firstInRange =
                                    (range.parsedStartDate !== null &&
                                        isSameDay(date, range.parsedStartDate)) ||
                                    (range.parsedStartDate === null &&
                                        range.parsedDueDate !== null &&
                                        isSameDay(date, range.parsedDueDate));
                                const lastInRange =
                                    (range.parsedDueDate !== null &&
                                        isSameDay(date, range.parsedDueDate)) ||
                                    (range.parsedDueDate === null &&
                                        range.parsedStartDate !== null &&
                                        isSameDay(date, range.parsedStartDate));

                                return {
                                    selected,
                                    inRange,
                                    firstInRange,
                                    lastInRange,
                                    onClick: () => {
                                        if (onDatesChange !== undefined) {
                                            onDatesChange(date, {
                                                activeField,
                                                setActiveField,
                                                ...range,
                                            });
                                        } else {
                                            onDatePickerChange(date);
                                        }
                                    },
                                };
                            }}
                            highlightToday
                        />
                    </WorkArea>
                </Container>
            </StyledPopoverDropdown>
        </Popover>
    );
};
