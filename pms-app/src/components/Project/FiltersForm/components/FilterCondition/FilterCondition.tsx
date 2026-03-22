import type { FC } from 'react';

import type { Condition } from '~/types/project/ProjectFilters';
import { ConditionTypeOptions } from '~/types/project/ProjectFilters';

import { ConditionRow } from './components/ConditionRow/ConditionRow';
import { NestedFilterButton } from './components/NestedFilterButton';

import styles from './FilterCondition.module.scss';

type FilterConditionProps = {
    conditions: Condition[];
    onAdd: () => void;
    onRemove: (id: string) => void;
    onChange: (condition: Condition) => void;
};

const AvailableConditionCount = ConditionTypeOptions.length;

export const FilterCondition: FC<FilterConditionProps> = ({
    conditions,
    onChange,
    onAdd,
    onRemove,
}) => {
    const selectedConditions = conditions
        .filter(condition => condition.type !== null)
        .map(condition => condition.type);

    return (
        <section className={styles.root}>
            {conditions.map((condition, index) => (
                <ConditionRow
                    key={condition.id}
                    isFirst={index === 0}
                    selectedConditions={selectedConditions}
                    data={condition}
                    onRemove={onRemove}
                    onChange={onChange}
                />
            ))}
            {conditions.length < AvailableConditionCount && <NestedFilterButton onClick={onAdd} />}
        </section>
    );
};
