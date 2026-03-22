import type { FC } from 'react';

import { useStoreMap } from 'effector-react';

import { $projectInfo } from '~/store/project/info';

import type { ConditionSetSalesman } from '~/types/project/ProjectFilters';

import { Condition } from './Condition';

export const SalesmanCondition: FC<{
    condition: ConditionSetSalesman;
    onChange: (condition: ConditionSetSalesman) => void;
}> = ({ condition, onChange }) => {
    const members = useStoreMap({
        store: $projectInfo,
        fn: project => project.members,
        keys: [],
    });
    const selectedUsers = members.filter(u => condition.value.includes(u.id));

    return (
        <Condition
            data={members}
            value={selectedUsers}
            onChange={users => {
                onChange({ ...condition, value: users.map(u => u.id) });
            }}
        />
    );
};
