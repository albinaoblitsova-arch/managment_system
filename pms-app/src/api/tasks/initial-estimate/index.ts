import { declareParams } from '@farfetched/core';
import { z } from 'zod';

import { CustomFieldDTOContract } from '~/api/tasks/contracts';

import { SET_TASK_INITIAL_ESTIMATE } from '~/graphql/mutations';

import { createGraphqlMutation } from '../../base';

export type SetTaskInitialEstimateMutationParams = {
    id: string;
    input: { cf_number_initial_estimate: string | null };
};

const TaskSetInitialEstimateContract = z.object({
    setTaskInitialEstimate: z.object({
        customFields: z.array(CustomFieldDTOContract),
    }),
});

export const createSetTaskInitialEstimateMutation = () =>
    createGraphqlMutation({
        params: declareParams<SetTaskInitialEstimateMutationParams>(),
        request: {
            query: SET_TASK_INITIAL_ESTIMATE,
        },
        response: {
            contract: TaskSetInitialEstimateContract,
            mapData: ({ result }) => result.setTaskInitialEstimate.customFields,
        },
    });
