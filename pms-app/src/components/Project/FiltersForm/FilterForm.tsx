import type { FC } from 'react';
import { useState } from 'react';

import { useStoreMap, useUnit } from 'effector-react';

import { nanoid } from 'nanoid';

import { projectFiltersKV } from '~/store/project/filters';
import { defaultFilters } from '~/store/project/filters/kv/lib';
import { $projectInfo } from '~/store/project/info';
import { getValueFromRecordKVWithDefault } from '~/store/shared/kv/record';

import type { Condition, ConditionBlock } from '~/types/project/ProjectFilters';

import { ApplyFiltersButton } from '~/components/Project/FiltersForm/components/ApplyFiltersButton';

import { AddFilterButton } from './components/AddFilterButton';
import { FilterCondition } from './components/FilterCondition/FilterCondition';
import { FilterHeader } from './components/FilterHeader';
import { defaultConditionBlockStateConst, defaultConditionStateConst } from './utils';

import styles from './FilterForm.module.scss';

type ConditionApi = {
    onAdd: () => void;
    onRemove: (id: string) => void;
    onChange: (condition: Condition) => void;
};

export const FilterForm: FC = () => {
    const { setFilterConditions } = useUnit({
        setFilterConditions: projectFiltersKV.setFilterConditions,
    });

    const projectId = useStoreMap($projectInfo, ({ id }) => id);

    const conditionList = useStoreMap({
        store: projectFiltersKV.$kv,
        fn: projects =>
            getValueFromRecordKVWithDefault({
                kv: projects,
                key: projectId,
                defaultValue: defaultFilters,
            }).conditions,
        keys: [projectId],
    });

    const [blocks, setBlocks] = useState<ConditionBlock[]>(
        defaultConditionBlockStateConst(conditionList),
    );
    const [hasChanges, setHasChanges] = useState(false);

    const handleClear = () => {
        setBlocks(defaultConditionBlockStateConst([]));
        setFilterConditions({ projectId, conditions: [] });
    };

    const handleAddBlock = () => {
        setBlocks(b => [...b, { id: nanoid(), conditions: defaultConditionStateConst() }]);
    };

    const applyFilters = () => {
        // NOTE: backend is not ready for apply many blocks
        const [block] = blocks;
        if (block === undefined) return;
        const { conditions } = block;

        const newConditions = conditions.filter(
            condition =>
                condition.type !== null &&
                (Array.isArray(condition.value)
                    ? condition.value.length > 0
                    : condition.value !== null),
        );

        setFilterConditions({ projectId, conditions: newConditions });
    };

    const makeConditionApi = (blockId: string): ConditionApi => {
        const setConditions = (fn: (conditions: Condition[]) => Condition[]) => {
            setBlocks(s =>
                s.map(block =>
                    block.id === blockId ? { ...block, conditions: fn(block.conditions) } : block,
                ),
            );
            setHasChanges(true);
        };

        const onAdd = () => {
            setConditions(s => [...s, ...defaultConditionStateConst()]);
        };

        const onRemove = (id: string) => {
            setConditions(s => {
                const nextValue = s.filter(condition => condition.id !== id);
                return nextValue.length === 0 ? defaultConditionStateConst() : nextValue;
            });
        };

        const onChange = (condition: Condition) => {
            setConditions(s => s.map(c => (c.id === condition.id ? condition : c)));
        };

        return { onAdd, onRemove, onChange };
    };

    return (
        <div className={styles.root}>
            <FilterHeader onClear={handleClear} />
            <div className={styles.content}>
                {blocks.map(({ id, conditions }) => (
                    <FilterCondition key={id} conditions={conditions} {...makeConditionApi(id)} />
                ))}
                <AddFilterButton style={{ display: 'none' }} onClick={handleAddBlock} />
                <ApplyFiltersButton onClick={applyFilters} disabled={!hasChanges} />
            </div>
        </div>
    );
};
