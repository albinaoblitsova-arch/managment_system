import type { FC } from 'react';

import { useStoreMap } from 'effector-react';

import { $projectInfo } from '~/store/project/info';

import type { ConditionSetAuthor } from '~/types/project/ProjectFilters';

import { Condition } from './Condition';

export const AuthorCondition: FC<{
    condition: ConditionSetAuthor;
    onChange: (condition: ConditionSetAuthor) => void;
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
