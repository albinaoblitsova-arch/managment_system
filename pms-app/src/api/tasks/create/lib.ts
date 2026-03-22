import type { ISODate } from '~/utils/opaque/iso-date';

export type CreateTaskInput = {
    name: string;
    project_id: string;
    description: string | null;
    status: string;
    due_date: ISODate | null;
    start_date: ISODate | null;
    estimate: string | null;
    cf_number_initial_estimate: string | null;
    parent_id: string | null;
};
