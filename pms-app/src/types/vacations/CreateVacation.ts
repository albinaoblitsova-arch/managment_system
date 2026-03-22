import type { TaskStatusNew } from '~/types/task/TaskStatus';

import type { ISODate } from '~/utils/opaque/iso-date';

export type CreateVacationTaskInput = {
    description: string;
    dueDate: ISODate;
    forUserId: string;
    startDate: ISODate;
    status: TaskStatusNew;
};
