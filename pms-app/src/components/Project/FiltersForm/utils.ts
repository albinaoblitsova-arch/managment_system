import { nanoid } from 'nanoid';

import type { Condition, ConditionBlock } from '~/types/project/ProjectFilters';

export const defaultConditionStateConst = (): Condition[] => [{ id: nanoid(), type: null }];

export const defaultConditionBlockStateConst = (conditions: Condition[]): ConditionBlock[] => [
    { id: nanoid(), conditions: conditions.length > 0 ? conditions : defaultConditionStateConst() },
];
