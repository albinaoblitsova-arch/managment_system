import type { KeyboardEvent } from 'react';
import { forwardRef, useEffect, useRef } from 'react';

import { Button, NumberInput, Popover } from '@mantine/core';

import {
    estimatePresets,
    type EstimateStatus,
    formatEstimate,
    mapEstimateStatusToEmoji,
} from '~/types/task/Estimate';

import styles from './EstimateSelector.module.scss';

type EstimateSelectorProps = {
    value: number | null;
    status: EstimateStatus;
    onChange: (value: number | null) => void;
    isEditing: boolean;
    onEditStart: () => void;
    onEditEnd: () => void;
    onFocus?: () => void;
    disabled?: boolean;
};

export const EstimateSelector = forwardRef<HTMLDivElement, EstimateSelectorProps>(
    (
        { value, onChange, isEditing, onEditStart, onEditEnd, onFocus, status, disabled = false },
        ref,
    ) => {
        const inputRef = useRef<HTMLInputElement>(null);

        useEffect(() => {
            if (isEditing && inputRef.current) {
                inputRef.current.focus();
            }
        }, [isEditing]);

        const handleInputChange = (newValue: number | string) => {
            const numericValue = typeof newValue === 'string' ? parseInt(newValue, 10) : newValue;
            if (!isNaN(numericValue)) {
                onChange(numericValue * 60);
            }
        };

        const handleDismiss = () => {
            onEditEnd();
        };

        const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
            if (event.key === 'Enter') {
                onEditEnd();
            }
        };

        const handlePresetClick = (minutes: number) => () => {
            onChange((value ?? 0) + minutes);
            onEditEnd();
        };

        return (
            <>
                <span className={styles.label}>Эстимейт{mapEstimateStatusToEmoji[status]}</span>
                <div className={styles.wrapper} ref={ref}>
                    {isEditing ? (
                        <Popover
                            position="bottom-start"
                            opened={isEditing}
                            onDismiss={handleDismiss}
                        >
                            <Popover.Target>
                                <NumberInput
                                    defaultValue={
                                        value !== null && value > 0
                                            ? Math.floor(value / 60)
                                            : undefined
                                    }
                                    ref={inputRef}
                                    onChange={handleInputChange}
                                    onKeyDown={handleKeyDown}
                                    onFocus={() => onFocus?.()}
                                    variant="unstyled"
                                    className={styles.timeInput}
                                    allowDecimal={false}
                                    allowNegative={false}
                                    valueIsNumericString
                                    hideControls
                                />
                            </Popover.Target>
                            <Popover.Dropdown className={styles.presetsRoot}>
                                <div className={styles.presets}>
                                    {estimatePresets.map(({ label, minutes }) => (
                                        <Button
                                            variant="light"
                                            size="compact-xs"
                                            key={label}
                                            onClick={handlePresetClick(minutes)}
                                            className={styles.preset}
                                        >
                                            {label}
                                        </Button>
                                    ))}
                                </div>
                            </Popover.Dropdown>
                        </Popover>
                    ) : (
                        <button
                            type="button"
                            className={styles.display}
                            data-status={status}
                            onClick={onEditStart}
                            disabled={disabled}
                        >
                            {formatEstimate(value)}
                        </button>
                    )}
                </div>
            </>
        );
    },
);
