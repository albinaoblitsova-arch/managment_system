import type { FC } from 'react';

import { ActionIcon } from '@mantine/core';

import { match } from 'ts-pattern';

import { OperatorComparison, OperatorSet } from '~/api/projects/contracts';

import type {
    Condition,
    ConditionComparisonCreatedAt,
    ConditionComparisonDeadline,
    ConditionEmpty,
    ConditionSetAssignee,
    ConditionSetAuthor,
    ConditionSetManager,
    ConditionSetSalesman,
    ConditionSetStatus,
    ConditionSetTaskType,
} from '~/types/project/ProjectFilters';
import { ConditionType } from '~/types/project/ProjectFilters';

import { ConditionLogicOperand } from './components/ConditionLogicOperand';
import { ConditionTypeSelect } from './components/ConditionTypeSelect';
import { ConditionValuePresenter } from './components/ConditionValuePresenter/ConditionValuePresenter';

import styles from './ConditionRow.module.scss';

import DeleteIcon from '~/assets/icons/delete.svg?react';

type ConditionRowProps = {
    isFirst?: boolean;
    data: Condition;
    selectedConditions: ConditionType[];
    onRemove: (id: string) => void;
    onChange: (condition: Condition) => void;
};

export const ConditionRow: FC<ConditionRowProps> = props => {
    const { data, selectedConditions, onRemove, onChange, isFirst = false } = props;

    const onTypeChange = (type: ConditionType | null) => {
        const payload = match(type)
            .with(null, (): ConditionEmpty => ({ id: data.id, type: null }))
            .with(
                ConditionType.Status,
                (): ConditionSetStatus => ({
                    id: data.id,
                    type: ConditionType.Status,
                    operator: OperatorSet.In,
                    value: [],
                }),
            )
            .with(
                ConditionType.Author,
                (): ConditionSetAuthor => ({
                    id: data.id,
                    type: ConditionType.Author,
                    operator: null,
                    value: [],
                }),
            )
            .with(
                ConditionType.Assignee,
                (): ConditionSetAssignee => ({
                    id: data.id,
                    type: ConditionType.Assignee,
                    operator: null,
                    value: [],
                }),
            )
            .with(
                ConditionType.Deadline,
                (): ConditionComparisonDeadline => ({
                    id: data.id,
                    type: ConditionType.Deadline,
                    operator: OperatorComparison.Equal,
                    value: null,
                }),
            )
            .with(
                ConditionType.CreatedAt,
                (): ConditionComparisonCreatedAt => ({
                    id: data.id,
                    type: ConditionType.CreatedAt,
                    operator: OperatorComparison.Equal,
                    value: null,
                }),
            )
            .with(
                ConditionType.Salesman,
                (): ConditionSetSalesman => ({
                    id: data.id,
                    type: ConditionType.Salesman,
                    operator: null,
                    value: [],
                }),
            )
            .with(
                ConditionType.Manager,
                (): ConditionSetManager => ({
                    id: data.id,
                    type: ConditionType.Manager,
                    operator: null,
                    value: [],
                }),
            )
            .with(
                ConditionType.TaskType,
                (): ConditionSetTaskType => ({
                    id: data.id,
                    type: ConditionType.TaskType,
                    operator: OperatorSet.In,
                    value: [],
                }),
            )
            .run();

        onChange(payload);
    };

    return (
        <div className={styles.root}>
            <div className={styles.content}>
                <ConditionLogicOperand isFirst={isFirst} />
                <ConditionTypeSelect
                    selected={selectedConditions}
                    value={data.type}
                    onChange={onTypeChange}
                />
                {data.type !== null && (
                    <ConditionValuePresenter condition={data} onChange={onChange} />
                )}
            </div>
            <ActionIcon
                variant="transparent"
                onClick={() => {
                    onRemove(data.id);
                }}
            >
                <DeleteIcon style={{ width: 16, height: 16 }} />
            </ActionIcon>
        </div>
    );
};
