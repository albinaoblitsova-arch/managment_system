import type { ChangeEvent, FC } from 'react';
import { useEffect, useRef, useState } from 'react';

import type { ButtonProps } from '@mantine/core';
import { Button, TextInput } from '@mantine/core';

import { useUnit } from 'effector-react';

import { styled } from 'styled-components';

import { $projectInfo } from '~/store/project/info';
import { inlineCreationModel } from '~/store/project/tasks';
import { $isTaskModalInitialEstimateToggled } from '~/store/settings/model';
import { dropdownsModel } from '~/store/shared/dropdown-states';

import type { ShortUserInfo } from '~/api/user/contracts';

import type { TaskStatusNew } from '~/types/task/TaskStatus';

import { getColorByDate, getDateRangeString } from '~/utils/dateUtils';
import { composeHotKeys, enter, escape } from '~/utils/keyboard';
import { NullableISODateIso } from '~/utils/opaque/iso-date';

import { EnchantedDatePicker } from '~/components/EnchantedDatepicker/EnchantedDatePicker';
import { EnhancedPickUserCombobox } from '~/components/EnhancedPickUserCombobox';
import { ExpandableInitialEstimateInput } from '~/components/shared/ExpandapleInitialEstimateInput';
import { TaskIcon } from '~/components/TaskIcon';

import { media } from '~/styles/media';

import CalendarIcon from '~/assets/icons/calendar.svg?react';
import EnterIcon from '~/assets/icons/enter.svg?react';
import UsersIcon from '~/assets/icons/user-group.svg?react';

import { UserAvatarGroup } from '../UserAvatarGroup';

type CreateTaskRowProps = {
    projectId: string;
    userList: ShortUserInfo[];
    defaultStatus: TaskStatusNew;
    onClose: () => void;
    onBlur: () => void;
    isInputAtTop: boolean;
};

export const CreateTaskRow: FC<CreateTaskRowProps> = ({
    projectId,
    userList,
    defaultStatus,
    isInputAtTop,
    onClose,
    onBlur,
}) => {
    const {
        onTaskCreate,
        hasOpenDropdowns,
        isUserComboboxOpen,
        isDatePickerOpen,
        onUserComboboxDisclosureChanged,
        onDatePickerDisclosureChanged,
        onResetAllDropdowns,
        isInitialEstimateToggled,
    } = useUnit({
        projectInfo: $projectInfo,
        onTaskCreate: inlineCreationModel.taskCreationStarted,
        hasOpenDropdowns: dropdownsModel.$hasOpenedDropdowns,
        isUserComboboxOpen: dropdownsModel.userComboboxDisclosure.$isOpen,
        isDatePickerOpen: dropdownsModel.datePickerDisclosure.$isOpen,
        onUserComboboxDisclosureChanged: dropdownsModel.userComboboxDisclosure.set,
        onDatePickerDisclosureChanged: dropdownsModel.datePickerDisclosure.set,
        onResetAllDropdowns: dropdownsModel.resetAll,
        isInitialEstimateToggled: $isTaskModalInitialEstimateToggled,
    });

    const [name, setName] = useState('');
    const [initialEstimate, setInitialEstimate] = useState<number | null>(null);
    const [assignees, setAssignees] = useState<ShortUserInfo[]>([]);
    const [dueDate, setDueDate] = useState<Date | null>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                // Используем состояние из store вместо хрупких DOM селекторов
                if (!hasOpenDropdowns) {
                    onBlur();
                }
                // Если есть открытые dropdown - игнорируем клик, они закроются сами
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [onBlur, hasOpenDropdowns]);

    const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
        setName(event.target.value);
    };

    const handleCreate = () => {
        if (name.trim()) {
            onTaskCreate({
                position: isInputAtTop ? 'top' : 'bottom',
                name: name.trim(),
                project_id: projectId,
                due_date: NullableISODateIso.to(dueDate),
                start_date: null,
                status: defaultStatus,
                description: null,
                estimate: null,
                cf_number_initial_estimate:
                    initialEstimate !== null ? initialEstimate.toString() : null,
                parent_id: null,
                assignees,
            });
        }
        onResetAllDropdowns();
        onClose();
    };

    const handleCancel = () => {
        onResetAllDropdowns();
        onClose();
    };

    const handleInputKeyDown = composeHotKeys(escape(handleCancel), enter(handleCreate));

    return (
        <InputWrapper ref={wrapperRef}>
            <TaskIcon size={24} color="#B7B9BD" />
            <StyledTextInput
                ref={inputRef}
                value={name}
                onChange={handleInputChange}
                onKeyDown={handleInputKeyDown}
                placeholder="Введите название задачи"
            />
            <ControlGroup>
                <ActionGroup>
                    <EnhancedPickUserCombobox
                        position="bottom"
                        data={userList}
                        value={assignees}
                        onChange={setAssignees}
                        open={isUserComboboxOpen}
                        onOpenChange={onUserComboboxDisclosureChanged}
                        onDismiss={() => {
                            // Возвращаем фокус на input после закрытия dropdown
                            setTimeout(() => {
                                inputRef.current?.focus();
                            }, 0);
                        }}
                    >
                        {({ toggleDropdown }) => (
                            <WidgetButton
                                variant="outline"
                                leftSection={<UsersIcon />}
                                onClick={(e: MouseEvent) => {
                                    e.stopPropagation();
                                    toggleDropdown();
                                }}
                            >
                                {assignees.length > 0 ? (
                                    <UserAvatarGroup
                                        users={assignees}
                                        size="xs"
                                        onUserRemoved={setAssignees}
                                    />
                                ) : (
                                    'Исполнители'
                                )}
                            </WidgetButton>
                        )}
                    </EnhancedPickUserCombobox>

                    {isInitialEstimateToggled && (
                        <ExpandableInitialEstimateInput
                            initialEstimate={initialEstimate}
                            onChange={setInitialEstimate}
                        />
                    )}

                    <WidgetButton variant="outline" $onlyIcon>
                        <EnchantedDatePicker
                            initialDateFrom={null}
                            initialDateTo={dueDate}
                            onDateRangeSelected={range => {
                                setDueDate(range[1]);
                            }}
                            open={isDatePickerOpen}
                            onOpenChange={opened => {
                                onDatePickerDisclosureChanged(opened);
                                if (!opened) {
                                    // Возвращаем фокус на input после закрытия datepicker
                                    setTimeout(() => {
                                        inputRef.current?.focus();
                                    }, 0);
                                }
                            }}
                        >
                            {dueDate === null ? (
                                <CalendarIcon />
                            ) : (
                                <DatesText color={getColorByDate(dueDate)}>
                                    {getDateRangeString(null, dueDate)}
                                </DatesText>
                            )}
                        </EnchantedDatePicker>
                    </WidgetButton>
                </ActionGroup>
                <ActionGroup>
                    <SmallButton variant="outline" onClick={handleCancel}>
                        Отменить
                    </SmallButton>
                    <SmallButton rightSection={<EnterIcon />} onClick={handleCreate}>
                        Сохранить
                    </SmallButton>
                </ActionGroup>
            </ControlGroup>
        </InputWrapper>
    );
};

export const WidgetButton = styled(Button)<
    ButtonProps & { $onlyIcon?: boolean; onClick?: (e: MouseEvent) => void }
>`
    height: 24px;
    font-size: 12px;
    font-weight: 500;
    border-color: #b7b9bd;
    color: #495057;
    padding: ${({ $onlyIcon = false }) => ($onlyIcon ? '4px' : '4px 8px')};

    .mantine-Button-section {
        &[data-position='left'] {
            margin-right: 4px;
        }

        &[data-position='right'] {
            margin-left: 4px;
        }
    }
`;

type SmallButtonProps = {
    onClick?: () => void;
} & ButtonProps;

const SmallButton = styled(Button)<SmallButtonProps>`
    height: 24px;
    font-size: 12px;
    font-weight: 500;
    padding: 5px 16px;
    background-color: #4c6ef5;

    &[data-variant='outline'] {
        border-color: #b7b9bd;
        background-color: transparent;
        color: #495057;
    }

    .mantine-Button-section {
        &[data-position='left'] {
            margin-right: 4px;
        }

        &[data-position='right'] {
            margin-left: 4px;
        }
    }
`;

const ControlGroup = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
`;

const ActionGroup = styled.div`
    display: flex;
    align-items: center;
    gap: 6px;
`;

const InputWrapper = styled.div`
    padding: 0 4px 0 18px;
    width: 100%;
    display: flex;
    gap: 10px;
    align-items: center;
    box-sizing: border-box;
    color: #b7b9bd;
`;

const StyledTextInput = styled(TextInput)`
    flex: 1;

    .mantine-TextInput-wrapper {
        width: 100%;
    }

    .mantine-TextInput-input {
        box-sizing: border-box;
        padding: 0;
        width: 100%;
        height: 48px;
        color: #212529;
        ${media.noTouchFontSize('14px')}
        font-weight: 400;
        border: none;
        border-radius: 0;
        background-color: transparent;
        font-family: Inter, sans-serif;

        &::placeholder {
            color: #adb5bd;
        }

        &:focus {
            outline: none;
            box-shadow: none;
        }
    }
`;

const DatesText = styled.div<{ color?: string }>`
    color: ${props => props.color ?? 'var(--Text-dimmed, #868e96)'};
    font:
        400 14px Inter,
        sans-serif;
`;
