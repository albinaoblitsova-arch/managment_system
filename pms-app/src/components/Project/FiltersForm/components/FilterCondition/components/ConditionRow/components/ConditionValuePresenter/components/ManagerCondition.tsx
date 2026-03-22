import type { FC } from 'react';

import { useStoreMap } from 'effector-react';

import { $projectInfo } from '~/store/project/info';

import type { ConditionSetManager } from '~/types/project/ProjectFilters';

import { Condition } from './Condition';

export const ManagerCondition: FC<{
    condition: ConditionSetManager;
    onChange: (condition: ConditionSetManager) => void;
}> = ({ condition, onChange }) => {
    const members = useStoreMap($projectInfo, p => p.members);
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
