import { declareParams } from '@farfetched/core';
import { z } from 'zod';

import { userBaseDTOToShortUserInfo } from '~/api/user/lib';

import { SET_TASK_ASSIGNEES } from '~/graphql/mutations';

import { createGraphqlMutation } from '../../base';
import type { ShortUserInfo } from '../../user/contracts';
import { UserBaseDTOContract } from '../../user/contracts';

export type SetTaskAssigneesMutationParams = {
    task_id: string;
    user_ids: string[];
};

const SetTaskAssigneesMutationResponseContract = z.object({
    setTaskAssignees: z.object({
        assignees: z.array(UserBaseDTOContract),
        project_id: z.string(),
    }),
});

type SetTaskAssigneesResult = {
    assignees: ShortUserInfo[];
    project_id: string;
};

export const createSetTaskAssigneesMutation = () =>
    createGraphqlMutation({
        params: declareParams<SetTaskAssigneesMutationParams>(),
        request: {
            query: SET_TASK_ASSIGNEES,
        },
        response: {
            contract: SetTaskAssigneesMutationResponseContract,
            mapData: ({ result }): SetTaskAssigneesResult => ({
                ...result.setTaskAssignees,
                assignees: result.setTaskAssignees.assignees.map(userBaseDTOToShortUserInfo),
            }),
        },
    });
