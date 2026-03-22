import { combine, createEvent, createStore, sample } from 'effector';

import { constant } from 'fp-ts/function';

import { or, spread } from 'patronum';

import { $projectInfo } from '~/store/project/info';
import { createField } from '~/store/shared/field';
import { enqueueSnackbarFx } from '~/store/shared/notistack';
import { navigateToTaskFx } from '~/store/shared/routing/task';
import { modalClosed, modalOpened } from '~/store/shared/task-creation-modal';
import { $currentUser } from '~/store/user/model';
import { $vacationSelectedUser } from '~/store/vacations/filters';
import {
    vacationTaskCreationFailedSnackbarParams,
    vacationTaskCreationSucceedSnackbarParams,
} from '~/store/vacations/lib';

import { createGetProjectMembersQuery, getUsersQuery } from '~/api/user';
import type { ShortUserInfo } from '~/api/user/contracts';
import { createCreateVacationTaskMutation } from '~/api/vacations';
import type { CreateVacationTaskInputDTO } from '~/api/vacations/contracts';
import { CreateVacationTaskInputTypeToDTO } from '~/api/vacations/lib';

import type { TaskStatusNew } from '~/types/task/TaskStatus';
import type { CreateVacationTaskInput } from '~/types/vacations/CreateVacation';

import { NullableISODateIso } from '~/utils/opaque/iso-date';
import { getProjectAvailableUsersType, ProjectUserType } from '~/utils/projectUtils';

const createVacationTaskCreationModel = () => {
    const createTaskMutation = createCreateVacationTaskMutation();

    const creationStarted = createEvent<CreateVacationTaskInput>();

    sample({
        clock: creationStarted,
        fn: (input): CreateVacationTaskInputDTO => CreateVacationTaskInputTypeToDTO(input),
        target: createTaskMutation.start,
    });

    sample({
        clock: createTaskMutation.finished.failure,
        fn: constant(vacationTaskCreationFailedSnackbarParams),
        target: enqueueSnackbarFx,
    });

    sample({
        clock: createTaskMutation.finished.success,
        fn: constant(vacationTaskCreationSucceedSnackbarParams),
        target: enqueueSnackbarFx,
    });

    return {
        $isInProgress: createTaskMutation.$pending,

        creationStarted,
        creationFailed: createTaskMutation.finished.failure,
        creationSucceed: createTaskMutation.finished.success,
        creationFinally: createTaskMutation.finished.finally,
    };
};

const createVacationTaskCreationModalModel = () => {
    const taskCreationModel = createVacationTaskCreationModel();
    const getProjectMembersQuery = createGetProjectMembersQuery();

    const $baseStatus = createStore<TaskStatusNew | null>(null);

    const descriptionField = createField('');
    const statusField = createField<TaskStatusNew | null>(null);
    const startDateField = createField<Date | null>(null);
    const dueDateField = createField<Date | null>(null);

    const $projectMembers = createStore<ShortUserInfo[]>([]);
    const userField = createField<ShortUserInfo | null>(null);

    const $allowedUsers = combine(
        {
            allUsers: getUsersQuery.$data,
            projectMembers: $projectMembers,
            selectedProject: $projectInfo,
        },
        ({ allUsers, projectMembers, selectedProject }) => {
            const projectAvailableUsersType = getProjectAvailableUsersType(
                selectedProject.isPrivate,
                selectedProject.space?.isPrivate ?? false,
            );

            if (projectAvailableUsersType === ProjectUserType.MEMBER) {
                return projectMembers;
            }

            return allUsers;
        },
    );

    const $isUsersLoading = or(getUsersQuery.$pending, getProjectMembersQuery.$pending);

    const $openTaskAfterCreation = createStore(true);

    const $allowedStatuses = $projectInfo.map(project => project.allowedTaskStatuses);

    const taskCreationStarted = createEvent();

    sample({
        clock: $allowedStatuses,
        source: statusField.$value,
        filter: status => status === null,
        fn: (_, allowedStatuses) => allowedStatuses.at(0) ?? null,
        target: [statusField.change, $baseStatus],
    });

    sample({
        clock: modalOpened,
        source: $vacationSelectedUser,
        fn: selectedUser => ({
            selectedUser,
            isModalOpen: true,
        }),
        target: spread({
            targets: {
                selectedUser: userField.change,
                openTaskAfterCreation: $openTaskAfterCreation,
            },
        }),
    });

    sample({
        clock: $projectInfo,
        filter: Boolean,
        fn: ({ id }) => ({ id }),
        target: getProjectMembersQuery.start,
    });

    sample({
        clock: getProjectMembersQuery.finished.success,
        fn: ({ result }) => result,
        target: $projectMembers,
    });

    const taskCreationValidated = sample({
        clock: sample({
            clock: taskCreationStarted,
            source: $currentUser,
            filter: Boolean,
        }),
        source: {
            description: descriptionField.$value,
            status: statusField.$value,
            startDate: startDateField.$value.map(NullableISODateIso.to),
            dueDate: dueDateField.$value.map(NullableISODateIso.to),
            user: userField.$value,
        },
        fn: (payload): CreateVacationTaskInput | null => {
            const { status, description, dueDate, startDate, user } = payload;

            if (status === null || dueDate === null || startDate === null || user?.id === undefined)
                return null;

            return {
                description,
                status,
                startDate,
                dueDate,
                forUserId: user.id,
            };
        },
    });

    sample({
        clock: taskCreationValidated,
        filter: Boolean,
        target: taskCreationModel.creationStarted,
    });

    sample({
        clock: taskCreationModel.creationSucceed,
        target: modalClosed,
    });

    sample({
        clock: taskCreationModel.creationSucceed,
        filter: $openTaskAfterCreation,
        fn: ({ result: { id } }) => id,
        target: navigateToTaskFx,
    });

    sample({
        clock: modalClosed,
        target: [
            descriptionField.reinit,
            statusField.reinit,
            startDateField.reinit,
            dueDateField.reinit,
            userField.reinit,
        ],
    });

    sample({
        clock: statusField.reinit,
        source: $baseStatus,
        target: statusField.change,
    });

    return {
        descriptionField,
        statusField,
        startDateField,
        dueDateField,
        userField,

        $allowedUsers,
        $isUsersLoading,

        $allowedStatuses,

        $isTaskCreationInProgress: taskCreationModel.$isInProgress,
        taskCreationStarted,
    };
};

/** @public */
export const {
    descriptionField,
    statusField,
    startDateField,
    dueDateField,
    userField,

    $allowedUsers,
    $isUsersLoading,

    $allowedStatuses,

    $isTaskCreationInProgress,
    taskCreationStarted,
} = createVacationTaskCreationModalModel();
