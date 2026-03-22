import type { FC } from 'react';

import { MultiSelect } from '@mantine/core';

import { useStoreMap } from 'effector-react';

import { $projectInfo } from '~/store/project/info';

import type { OperatorSet } from '~/api/projects/contracts';

import type { ConditionSetTaskType } from '~/types/project/ProjectFilters';
import { OperatorSetOptions } from '~/types/project/ProjectFilters';

import styles from './TaskTypeCondition.module.scss';

import { OperatorSelect } from '../OperatorSelect';

type TaskTypeConditionProps = {
    condition: ConditionSetTaskType;
    onChange: (condition: ConditionSetTaskType) => void;
};

export const TaskTypeCondition: FC<TaskTypeConditionProps> = ({ condition, onChange }) => {
    const allowedTaskTypes = useStoreMap($projectInfo, p => p.allowedTaskTypes);

    return (
        <>
            <OperatorSelect
                data={OperatorSetOptions}
                value={condition.operator}
                onChange={(_, option) => {
                    onChange({ ...condition, operator: option.value as OperatorSet });
                }}
            />
            <MultiSelect
                data={allowedTaskTypes.map(type => ({ value: type, label: type }))}
                value={condition.value}
                onChange={values => {
                    onChange({ ...condition, value: values });
                }}
                miw={204}
                maw={204}
                placeholder="Выберите тип задачи"
                comboboxProps={{ withinPortal: false }}
                classNames={{
                    pillsList: styles.pillsList,
                    pill: styles.pill,
                    group: styles.group,
                    root: styles.root,
                    input: styles.input,
                }}
            />
        </>
    );
};
