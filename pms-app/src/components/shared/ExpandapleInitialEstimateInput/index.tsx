import type { ChangeEvent, FC } from 'react';
import { useEffect, useState } from 'react';

import { FocusTrap, Popover, UnstyledButton } from '@mantine/core';

import { IconClock } from '@tabler/icons-react';

import { composeHotKeys, enter, escape } from '~/utils/keyboard';
import { ISONumericString } from '~/utils/stringUtils';

import { WidgetButton } from '~/components/shared/CreateTaskRow';

import styles from './expandable-initial-estimate-input.module.scss';

const DURATION = 200;

type ExpandableInitialEstimateInputProps = {
    className?: string;
    initialEstimate: number | null;
    onChange: (value: number | null) => void;
    stateful?: boolean;
    variant?: 'unstyled' | 'button';
    disabled?: boolean;
};

export const ExpandableInitialEstimateInput: FC<ExpandableInitialEstimateInputProps> = props => {
    const {
        initialEstimate,
        onChange,
        className,
        stateful = false,
        variant = 'button',
        disabled = false,
    } = props;

    const propsValue = ISONumericString.to(initialEstimate);
    const [localValue, setLocalValue] = useState(propsValue);
    const [opened, setOpened] = useState(false);

    const emitUpdate = (value: string): void => {
        if (value === propsValue) return;

        const numericValue = ISONumericString.from(value);
        onChange(numericValue !== null && numericValue > 0 ? numericValue : null);
    };

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        const inputValue = e.target.value.replace(/[^0-9]/g, '');

        if (!stateful) {
            emitUpdate(inputValue);
        } else {
            setLocalValue(inputValue);
        }
    };

    const handlePopoverState = (active: boolean) => {
        setOpened(active);

        if (active || !stateful) return;

        emitUpdate(localValue);
    };

    const togglePopover = () => {
        setOpened(o => !o);
    };

    const closePopover = () => {
        handlePopoverState(false);
    };

    useEffect(() => {
        setLocalValue(ISONumericString.to(initialEstimate));
    }, [initialEstimate]);

    return (
        <Popover
            transitionProps={{ transition: 'fade', duration: DURATION }}
            position="bottom"
            offset={2}
            opened={opened}
            onChange={handlePopoverState}
        >
            <Popover.Target>
                {variant === 'button' ? (
                    <WidgetButton
                        variant="outline"
                        className={className}
                        leftSection={<IconClock className={styles.buttonTimeIcon} />}
                        onClick={togglePopover}
                    >
                        {initialEstimate !== null ? (
                            <span>
                                {'Initial: '}
                                <span className={styles.initialEstimate}>{initialEstimate}h</span>
                            </span>
                        ) : (
                            'Initial'
                        )}
                    </WidgetButton>
                ) : (
                    <UnstyledButton style={{ width: '60px' }} onClick={togglePopover}>
                        {initialEstimate !== null ? `${initialEstimate}h` : '—'}
                    </UnstyledButton>
                )}
            </Popover.Target>
            <Popover.Dropdown style={{ padding: '8px' }} className={styles.dropdown}>
                <FocusTrap>
                    <div className={styles.dropdownInner}>
                        <IconClock className={styles.inputTimeIcon} />
                        <input
                            type="text"
                            value={localValue}
                            placeholder="Initial Estimate"
                            className={styles.initialEstimateInput}
                            onChange={handleChange}
                            onKeyDown={composeHotKeys(enter(closePopover), escape(closePopover))}
                            disabled={disabled}
                        />
                    </div>
                </FocusTrap>
            </Popover.Dropdown>
        </Popover>
    );
};
