import type { FC } from 'react';

import { Combobox, InputBase, useCombobox } from '@mantine/core';

import { useUnit } from 'effector-react';

import type { TimelineZoom } from '~/store/project/views/timeline';
import {
    $timelineZoom,
    setZoom,
    timelineZoomComboboxItems,
    timelineZoomMap,
} from '~/store/project/views/timeline';

import styles from './timeline-zoom-select.module.scss';

export const ZoomSelect: FC = () => {
    const { zoom, onZoomSet } = useUnit({
        zoom: $timelineZoom,
        onZoomSet: setZoom,
    });
    const combobox = useCombobox({
        onDropdownClose: () => {
            combobox.resetSelectedOption();
        },
    });

    const onChange = (value: string | null) => {
        if (value === null) return;

        onZoomSet(value as TimelineZoom);
        combobox.closeDropdown();
    };

    return (
        <Combobox store={combobox} onOptionSubmit={onChange}>
            <Combobox.Target>
                <InputBase
                    pointer
                    classNames={{ input: styles.input }}
                    component="button"
                    onClick={() => {
                        combobox.toggleDropdown();
                    }}
                >
                    Отображение: {timelineZoomMap[zoom]}
                </InputBase>
            </Combobox.Target>
            <Combobox.Dropdown className={styles.dropdown}>
                <Combobox.Options>
                    {timelineZoomComboboxItems.map(item => (
                        <Combobox.Option
                            key={item.value}
                            className={styles.option}
                            value={item.value}
                        >
                            {item.label}
                        </Combobox.Option>
                    ))}
                </Combobox.Options>
            </Combobox.Dropdown>
        </Combobox>
    );
};
