import { z } from 'zod';

import { ISODateContract } from '~/utils/opaque/iso-date';

const ManipulateTimeRecordInputContract = z.object({
    task_id: z.string(),
    time_in_seconds: z.number(),
    date: ISODateContract,
});

export const TimeRecordContract = ManipulateTimeRecordInputContract.extend({
    id: z.string(),
    user_id: z.string(),
});

export type ManipulateTimeRecordInput = z.infer<typeof ManipulateTimeRecordInputContract>;
