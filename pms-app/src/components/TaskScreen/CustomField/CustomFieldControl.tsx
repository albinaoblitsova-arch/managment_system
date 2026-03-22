import type { FC } from 'react';

import { NumberInput, TextInput } from '@mantine/core';

import type { WebTarget } from 'styled-components';
import { css, styled } from 'styled-components';

import type { ShortUserInfo } from '~/api/user/contracts';

import { CustomFieldType, type CustomFieldViewModel } from '~/types/task/CustomField';

import { isInitialEstimateCustomFieldOrViewModel } from '~/utils/taskUtils';

import { EnhancedPickUserCombobox } from '~/components/EnhancedPickUserCombobox';
import { UserAvatarGroup } from '~/components/UserAvatarGroup';

import { EnhancedCustomFieldDropdown } from './CustomFieldDropdown';
import { getEnhancedCustomFieldLabel } from './utils';

type EnhancedCustomFieldControlProps = {
    field: CustomFieldViewModel;
    onChange: (fieldName: string, value: string) => void;
    onBlur?: (fieldName: string, value: string) => void;
};

export const EnhancedCustomFieldControl: FC<EnhancedCustomFieldControlProps> = ({
    field,
    onChange,
    onBlur,
}) => {
    switch (field.type) {
        case CustomFieldType.Dropdown:
            return (
                <EnhancedCustomFieldDropdown
                    field={field}
                    value={field.value as string}
                    onChange={value => {
                        onChange(field.name, value);
                        onBlur?.(field.name, value);
                    }}
                    placeholder={`Поиск в "${getEnhancedCustomFieldLabel(field)}"`}
                >
                    {({ toggleDropdown }) => (
                        <ValueContainer onClick={toggleDropdown}>{field.label}</ValueContainer>
                    )}
                </EnhancedCustomFieldDropdown>
            );
        case CustomFieldType.People:
            return (
                <EnhancedPickUserCombobox
                    data={field.options as ShortUserInfo[]}
                    value={field.value as ShortUserInfo[]}
                    onChange={users => {
                        const userIds = users.map(user => user.id.toString());
                        onChange(field.name, JSON.stringify(userIds));
                    }}
                    onDismiss={users => {
                        const userIds = users.map(user => user.id.toString());
                        onBlur?.(field.name, JSON.stringify(userIds));
                    }}
                >
                    {({ toggleDropdown }) => (
                        <FilterButton
                            $active={(field.value as ShortUserInfo[]).length > 0}
                            onClick={() => {
                                toggleDropdown();
                            }}
                        >
                            {(field.value as ShortUserInfo[]).length > 0 ? (
                                <UserAvatarGroup
                                    users={field.value as ShortUserInfo[]}
                                    max={3}
                                    onUserRemoved={users => {
                                        const userIds = users.map(user => user.id.toString());
                                        const json = JSON.stringify(userIds);
                                        onChange(field.name, json);
                                        onBlur?.(field.name, json);
                                    }}
                                />
                            ) : (
                                'Не выбрано'
                            )}
                        </FilterButton>
                    )}
                </EnhancedPickUserCombobox>
            );
        case CustomFieldType.Money:
        case CustomFieldType.Number:
            return (
                <ValueNumberInput
                    value={field.value as string}
                    onChange={value => {
                        onChange(field.name, value.toString());
                    }}
                    onBlur={e => onBlur?.(field.name, e.target.value.replace(',', '.'))}
                    decimalSeparator=","
                    variant="unstyled"
                    hideControls
                    allowDecimal={!isInitialEstimateCustomFieldOrViewModel(field)}
                    allowNegative={!isInitialEstimateCustomFieldOrViewModel(field)}
                />
            );
        case CustomFieldType.Email:
        case CustomFieldType.ShortText:
        case CustomFieldType.Url:
        case CustomFieldType.Phone:
        default:
            return (
                <ValueInput
                    value={field.value as string}
                    onChange={e => {
                        onChange(field.name, e.target.value);
                    }}
                    onBlur={e => onBlur?.(field.name, e.target.value)}
                    variant="unstyled"
                />
            );
    }
};

const ValueContainer = styled.div`
    width: 100%;
    height: 40px;
    display: flex;
    padding: 0 12px;
    align-items: center;
    cursor: pointer;
`;

const ValueInputFabric = <ComponentType extends WebTarget>(
    component: ComponentType,
): ComponentType => styled(component)`
    padding: 12px;

    input {
        --input-height: 16px;
        --input-font-size: 14px;
        --input-line-height: 1;

        height: var(--input-height);
        font-size: var(--input-font-size);
        line-height: var(--input-line-height);
    }
`;
const ValueInput = ValueInputFabric(TextInput);
const ValueNumberInput = ValueInputFabric(NumberInput);

type FilterButtonProps = {
    $active?: boolean;
};

const FilterButton = styled.div<FilterButtonProps>`
    display: flex;
    align-items: center;
    padding: 12px;
    height: 40px; /* 16px (content) + 24px (padding) */
    width: 100%;
    font-size: 14px;
    line-height: 1;
    background-color: transparent;
    color: #495057;
    cursor: pointer;
    white-space: nowrap;

    &:disabled {
        opacity: 0.5;
        cursor: not-allowed;
    }

    &:not(:disabled) {
        &:hover {
            color: rgb(76 110 245 / 80%);
        }

        ${({ $active }) =>
            $active === true &&
            css`
                color: rgb(76 110 245 / 100%);
            `}
    }
`;
