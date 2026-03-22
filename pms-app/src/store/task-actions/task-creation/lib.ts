import { nanoid } from 'nanoid';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';

import type { CreateTaskInput } from '~/api/tasks/create/lib';
import type { ShortUserInfo } from '~/api/user/contracts';

import { CustomFieldType } from '~/types/task/CustomField';
import type { Task } from '~/types/task/Task';
import type { TaskStatusNew } from '~/types/task/TaskStatus';
import { TaskType } from '~/types/task/TaskType';

import { getNow } from '~/utils/dateUtils';
import { ISODateTimeToDateIso } from '~/utils/opaque/iso-date';

export type CreateTaskParams = Omit<CreateTaskInput, 'status'> & {
    assignees: ShortUserInfo[];
    status: TaskStatusNew;
};

export const createOptimisticTask = (createTaskParams: CreateTaskParams): Task => ({
    id: nanoid(),
    name: createTaskParams.name,
    status: createTaskParams.status,
    type: TaskType.Regular,
    isMilestone: false,
    startDate: null,
    dueDate: null,
    estimate: null,
    createdAt: ISODateTimeToDateIso.from(getNow()),
    timeSpent: 0,
    totalTime: 0,
    assignee: createTaskParams.assignees,
    children: [],
    parentId: null,
    parent: null,
    allowedTaskStatuses: [],
    allowedTaskTypes: [],
    customFields:
        createTaskParams.cf_number_initial_estimate !== null
            ? [
                  {
                      type: CustomFieldType.Number,
                      name: 'cf_number_initial_estimate',
                      value: createTaskParams.cf_number_initial_estimate,
                      options: [],
                  },
              ]
            : [],
    specialActionPermissions: [],
});

export const taskCreationFailedSnackbarParams: EnqueueSnackbarFxParams = {
    message: 'Не удалось создать задачу, попробуйте еще раз',
    variant: 'error',
};

export const taskAssigneesFailedSnackbarParams: EnqueueSnackbarFxParams = {
    message: 'Не удалось назначить выбранных исполнителей',
    variant: 'error',
};

export const taskCreationSucceedSnackbarParams: EnqueueSnackbarFxParams = {
    message: 'Задача успешно создана',
    variant: 'success',
};
