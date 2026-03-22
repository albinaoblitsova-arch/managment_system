import type { FC } from 'react';

import { absurd } from 'fp-ts/function';

import type { ConditionNotEmpty } from '~/types/project/ProjectFilters';
import { ConditionType } from '~/types/project/ProjectFilters';

import { AssigneeCondition } from './components/AssigneeCondition';
import { AuthorCondition } from './components/AuthorCondition';
import { CreatedAtCondition } from './components/CreatedAtCondition';
import { DeadlineCondition } from './components/DeadlineCondition';
import { ManagerCondition } from './components/ManagerCondition';
import { SalesmanCondition } from './components/SalesmanCondition';
import { StatusCondition } from './components/StatusCondition';
import { TaskTypeCondition } from './components/TaskTypeCondition/TaskTypeCondition';

type ConditionValuePresenterProps = {
    condition: ConditionNotEmpty;
    onChange: (condition: ConditionNotEmpty) => void;
};

export const ConditionValuePresenter: FC<ConditionValuePresenterProps> = ({
    condition,
    onChange,
}) => {
    switch (condition.type) {
        case ConditionType.Status:
            return <StatusCondition condition={condition} onChange={onChange} />;
        case ConditionType.Assignee:
            return <AssigneeCondition condition={condition} onChange={onChange} />;
        case ConditionType.Author:
            return <AuthorCondition condition={condition} onChange={onChange} />;
        case ConditionType.Deadline:
            return <DeadlineCondition condition={condition} onChange={onChange} />;
        case ConditionType.CreatedAt:
            return <CreatedAtCondition condition={condition} onChange={onChange} />;
        case ConditionType.Salesman:
            return <SalesmanCondition condition={condition} onChange={onChange} />;
        case ConditionType.Manager:
            return <ManagerCondition condition={condition} onChange={onChange} />;
        case ConditionType.TaskType:
            return <TaskTypeCondition condition={condition} onChange={onChange} />;
        default:
            return absurd(condition);
    }
};
