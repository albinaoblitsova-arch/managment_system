import type { FC } from 'react';

import { useStoreMap } from 'effector-react';

import { $projectInfo } from '~/store/project/info';

import type { ConditionSetAssignee } from '~/types/project/ProjectFilters';

import { Condition } from './Condition';

export const AssigneeCondition: FC<{
    condition: ConditionSetAssignee;
    onChange: (condition: ConditionSetAssignee) => void;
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
