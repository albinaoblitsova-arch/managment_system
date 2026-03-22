import type { KeyboardEvent } from 'react';
import { forwardRef, useEffect, useState } from 'react';

import { styled } from 'styled-components';

export type TimeValue = {
    hours: number;
    minutes: number;
};

type TimeInputProps = {
    defaultValue?: TimeValue;
    onChange: (value: TimeValue | { error: string }) => void;
    onBlur?: () => void;
    onFocus?: () => void;
    onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
    className?: string;
    placeholder?: string;
};

const defaultInputValue = '';

export const TimeInput = forwardRef<HTMLInputElement, TimeInputProps>((props, ref) => {
    const {
        defaultValue,
        onChange,
        onBlur,
        onKeyDown,
        onFocus,
        className,
        placeholder = null,
    } = props;
    const [inputValue, setInputValue] = useState<string>(defaultInputValue);
    // const [, setError] = useState<string | undefined>(undefined);

    useEffect(() => {
        if (inputValue !== defaultInputValue) return;
        if (defaultValue === undefined) {
            setInputValue(defaultInputValue);
            return;
        }
        const { hours, minutes } = defaultValue;
        if (hours > 0 || minutes > 0) {
            setInputValue(`${hours}h ${minutes}m`);
        }
    }, [defaultValue, inputValue]);

    const parseTime = (input: string): TimeValue | null => {
        const trimmedValue = input.trim();

        // Проверка на ввод, начинающийся с нуля
        if (
            trimmedValue.startsWith('0') &&
            trimmedValue.length > 1 &&
            !trimmedValue.includes(':') &&
            !trimmedValue.includes('h')
        ) {
            return null;
        }

        const floatMatch = /^(\d+(?:\.\d+)?)$/.exec(trimmedValue);
        const timeMatch = /^(\d+)(?:[:h]\s*(\d+)?)?(?:m)?$/.exec(trimmedValue);
        const fullTimeMatch = /^(\d+)h\s*(\d+)m$/.exec(trimmedValue);
        const minutesOnlyMatch = /^(\d+)m$/.exec(trimmedValue);

        let hours = 0;
        let minutes = 0;

        if (floatMatch?.[1] !== undefined) {
            const floatValue = parseFloat(floatMatch[1]);
            hours = Math.floor(floatValue);
            minutes = Math.round((floatValue - hours) * 60);
        } else if (fullTimeMatch?.[1] !== undefined && fullTimeMatch[2] !== undefined) {
            hours = parseInt(fullTimeMatch[1], 10);
            minutes = parseInt(fullTimeMatch[2], 10);
        } else if (minutesOnlyMatch?.[1] !== undefined) {
            minutes = parseInt(minutesOnlyMatch[1], 10);
        } else if (timeMatch?.[1] !== undefined) {
            hours = parseInt(timeMatch[1], 10);
            minutes = timeMatch[2] !== undefined ? parseInt(timeMatch[2], 10) : 0;
        } else {
            return null;
        }

        // Проверка на нулевое значение
        if (hours === 0 && minutes === 0) {
            return null;
        }

        // Adjust hours and minutes if minutes exceed 60
        hours += Math.floor(minutes / 60);
        minutes = minutes % 60;

        return { hours, minutes };
    };

    const handleInputChange = (input: string) => {
        const value = input.replace('ь', 'm').replace('р', 'h').replace('ю', '.');
        setInputValue(value);
        // setError(undefined);

        if (!input.trim()) {
            onChange({ hours: 0, minutes: 0 });
            return;
        }

        const result = parseTime(value);
        if (result) {
            onChange(result);
        } else {
            // setError('Invalid input format');
            onChange({ error: 'Invalid input format' });
        }
    };

    const handleBlur = () => {
        if (!inputValue.trim()) {
            setInputValue('');
            onChange({ hours: 0, minutes: 0 });
        } else {
            const result = parseTime(inputValue);
            if (result) {
                const { hours, minutes } = result;
                setInputValue(`${hours}h ${minutes}m`);
                onChange({ hours, minutes });
                // setError(undefined);
            } else {
                // setError('Invalid input format');
                onChange({ error: 'Invalid input format' });
            }
        }
        if (onBlur) {
            onBlur();
        }
    };

    return (
        <StyledInput
            ref={ref}
            value={inputValue}
            onChange={({ currentTarget: { value } }) => {
                handleInputChange(value);
            }}
            onKeyDown={onKeyDown}
            onBlur={handleBlur}
            onFocus={onFocus}
            placeholder={placeholder ?? ''}
            className={className}
        />
    );
});

const StyledInput = styled.input`
    width: 100%;
    height: 36px;
    padding: 0 12px;
    border: 1px solid #ced4da;
    border-radius: 4px;
    background-color: #ffffff;
    font-size: 14px;
    color: #495057;
    line-height: 36px;
    text-align: left;

    &:focus {
        outline: none;
        border-color: #228be6;
    }
`;
