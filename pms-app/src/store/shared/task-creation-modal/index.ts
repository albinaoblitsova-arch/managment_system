import { combine, createEvent, createStore, merge, sample } from 'effector';

import { condition, or, readonly, spread } from 'patronum';

import { createTaskCreationModel } from '~/store/task-actions/task-creation';
import type { CreateTaskParams } from '~/store/task-actions/task-creation/lib';

import type { ProjectListItem } from '~/api/projects/contracts';
import { createGetProjectMembersQuery, getUsersQuery } from '~/api/user';
import type { ShortUserInfo } from '~/api/user/contracts';

import type { TaskStatusNew } from '~/types/task/TaskStatus';

import { NullableISODateIso } from '~/utils/opaque/iso-date';
import { getProjectAvailableUsersType, ProjectUserType } from '~/utils/projectUtils';
import { ISONumericString } from '~/utils/stringUtils';

import { setDefault, setInModal } from '../../app-status';
import { createProjectsSearchModel } from '../../projects/search';
import { $currentUser } from '../../user/model';
import { createField } from '../field';
import { navigateToTaskFx } from '../routing/task';

type TaskCreationModalOpened = {
    dueDate: Date | null;
    selectedUsers: ShortUserInfo[];
    project: ProjectListItem | null;
    openTaskAfterCreation?: boolean;
};

const createTaskCreationModalModel = () => {
    const getProjectMembersQuery = createGetProjectMembersQuery();
    const taskCreationModel = createTaskCreationModel();
    const projectSearchModel = createProjectsSearchModel();

    const nameField = createField('');
    const descriptionField = createField('');
    const initialEstimateField = createField<number | null>(null);

    const statusField = createField<TaskStatusNew | null>(null);
    const datesChanged = createEvent<[Date | null, Date | null]>();
    const startDateField = createField<Date | null>(null);
    const dueDateField = createField<Date | null>(null);

    const $projectMembers = createStore<ShortUserInfo[]>([]);
    const usersField = createField<ShortUserInfo[]>([]);

    const $allowedUsers = combine(
        {
            allUsers: getUsersQuery.$data,
            projectMembers: $projectMembers,
            selectedProject: projectSearchModel.$selectedProject,
        },
        ({ allUsers, projectMembers, selectedProject }) => {
            const projectAvailableUsersType = getProjectAvailableUsersType(
                selectedProject?.isPrivate ?? false,
                selectedProject?.space?.isPrivate ?? false,
            );

            if (projectAvailableUsersType === ProjectUserType.MEMBER) {
                return projectMembers;
            }

            return allUsers;
        },
    );

    const $isUsersLoading = or(getUsersQuery.$pending, getProjectMembersQuery.$pending);

    const $openTaskAfterCreation = createStore(true);

    const $allowedStatuses = projectSearchModel.$selectedProject.map(
        project => project?.allowedTaskStatuses ?? [],
    );

    const modalOpened = createEvent<TaskCreationModalOpened>();
    const modalClosed = createEvent();
    const $isModalOpen = createStore(false);

    const projectSelectionFinished = sample({
        clock: getProjectMembersQuery.finished.success,
        source: projectSearchModel.$selectedProject,
        filter: (selectedProject, { params }) => selectedProject?.id === params.id,
    });

    const taskCreationStarted = createEvent();

    sample({
        clock: $allowedStatuses,
        source: statusField.$value,
        filter: status => status === null,
        fn: (_, allowedStatuses) => allowedStatuses.at(0) ?? null,
        target: statusField.change,
    });

    spread({
        source: modalOpened.map(payload => ({
            ...payload,
            isModalOpen: true,
        })),
        targets: {
            dueDate: dueDateField.change,
            selectedUsers: usersField.change,
            project: projectSearchModel.projectChangedManually,
            openTaskAfterCreation: $openTaskAfterCreation,
            isModalOpen: $isModalOpen,
        },
    });

    spread({
        source: datesChanged,
        targets: [startDateField.change, dueDateField.change],
    });

    sample({
        clock: projectSearchModel.$selectedProject,
        filter: Boolean,
        fn: ({ id }) => ({ id }),
        target: getProjectMembersQuery.start,
    });

    sample({
        clock: getProjectMembersQuery.finished.success,
        fn: ({ result }) => result,
        target: $projectMembers,
    });

    sample({
        clock: projectSelectionFinished,
        source: {
            allUsers: getUsersQuery.$data,
            projectMembers: $projectMembers,
            selectedProject: projectSearchModel.$selectedProject,
            selectedUsers: usersField.$value,
        },
        fn: ({ allUsers, projectMembers, selectedProject, selectedUsers }) => {
            if (selectedProject) {
                if (
                    getProjectAvailableUsersType(
                        selectedProject.isPrivate,
                        selectedProject.space?.isPrivate ?? false,
                    ) === ProjectUserType.MEMBER
                ) {
                    return selectedUsers.filter(user =>
                        projectMembers.some(member => member.id === user.id),
                    );
                }
                return selectedUsers.filter(user => allUsers.some(u => u.id === user.id));
            }
            return selectedUsers;
        },
        target: usersField.change,
    });

    const taskCreationValidated = sample({
        clock: sample({
            clock: taskCreationStarted,
            source: $currentUser,
            filter: Boolean,
        }),
        source: {
            name: nameField.$value,
            project_id: projectSearchModel.$selectedProject.map(project => project?.id ?? null),
            description: descriptionField.$value,
            status: statusField.$value,
            start_date: startDateField.$value.map(NullableISODateIso.to),
            due_date: dueDateField.$value.map(NullableISODateIso.to),
            assignees: usersField.$value,
            cf_number_initial_estimate: initialEstimateField.$value,
        },
        fn: (payload): CreateTaskParams | null => {
            const { status, project_id, name, cf_number_initial_estimate: cfie } = payload;

            if (status === null || project_id === null || name === '') return null;

            return {
                ...payload,
                status,
                project_id,
                name,
                parent_id: null,
                estimate: null,
                cf_number_initial_estimate: cfie !== null ? ISONumericString.to(cfie) : null,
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
        fn: ({ id }) => id,
        target: navigateToTaskFx,
    });

    sample({
        clock: modalClosed,
        target: [
            $isModalOpen.reinit,
            nameField.reinit,
            descriptionField.reinit,
            initialEstimateField.reinit,
            statusField.reinit,
            startDateField.reinit,
            dueDateField.reinit,
            usersField.reinit,
        ],
    });

    return {
        projectSearchModel,

        nameField,
        descriptionField,
        statusField,
        initialEstimateField,

        datesChanged,
        startDateField,
        dueDateField,

        $projectMembers: readonly($projectMembers),
        $allowedUsers,
        $isUsersLoading,
        usersField,

        $allowedStatuses,

        modalOpened,
        modalClosed,
        $isModalOpen: readonly($isModalOpen),

        $isTaskCreationInProgress: taskCreationModel.$isInProgress,
        taskCreationStarted,
        taskCreationSucceed: taskCreationModel.creationSucceed,
        taskCreationFinished: merge([
            taskCreationModel.creationSucceed,
            taskCreationModel.creationFailed,
        ]),
    };
};

/** @public */
export const {
    modalOpened,
    modalClosed,
    $isModalOpen,

    projectSearchModel,

    nameField,
    descriptionField,
    initialEstimateField,

    $allowedStatuses,
    statusField,

    datesChanged,
    startDateField,
    dueDateField,

    $projectMembers,
    $allowedUsers,
    $isUsersLoading,
    usersField,

    $isTaskCreationInProgress,
    taskCreationStarted,
    taskCreationSucceed,
    taskCreationFinished,
} = createTaskCreationModalModel();

condition({
    source: $isModalOpen,
    if: $isModalOpen,
    then: setInModal,
    else: setDefault,
});
