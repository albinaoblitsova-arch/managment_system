import { createEvent, merge, sample } from 'effector';

import { constant } from 'fp-ts/function';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';

import type { CreateFolderMutationParams } from '~/api/folders';
import { createCreateFolderMutation } from '~/api/folders';
import type { CreateProjectMutationParams } from '~/api/projects/create';
import { createCreateProjectMutation } from '~/api/projects/create';
import type { CreateSpaceMutationParams } from '~/api/spaces';
import { createCreateSpaceMutation } from '~/api/spaces';

import { getJsonApiErrorText } from '~/utils/ErrorHandler';

import { spacesTree } from './shared';
import type { UpdateNodePayload, UpdateTempNodePayload } from './tree';
import { TreeNodeIsLoadingLens } from './tree';
import type {
    FindNodePredicate,
    FolderTreeNodeProps,
    ProjectTreeNodeProps,
    TreeNodeData,
} from './tree/lib';
import { ItemType } from './tree/lib';

import { enqueueSnackbarFx } from '../shared/notistack';

type CreateStartedParams = {
    node: TreeNodeData;
    name: string;
};

const createSpaceMutation = createCreateSpaceMutation();
const createFolderMutation = createCreateFolderMutation();
const createProjectMutation = createCreateProjectMutation();

export const creationStarted = createEvent<CreateStartedParams>();

sample({
    clock: creationStarted,
    filter: ({ name }) => name.trim().length === 0,
    fn: (): FindNodePredicate => node => node.nodeProps.state.isTemp,
    target: spacesTree.removeNode,
});

const creationValidated = sample({
    clock: creationStarted,
    filter: ({ name }) => name.trim().length > 0,
});

sample({
    clock: creationValidated,
    fn: (): UpdateNodePayload => ({
        predicate: node => node.nodeProps.state.isTemp,
        updater: TreeNodeIsLoadingLens.set(true),
    }),
    target: spacesTree.updateNode,
});

sample({
    clock: creationValidated,
    filter: ({ node }) => node.nodeProps.type === ItemType.Space,
    fn: ({ name }): CreateSpaceMutationParams => ({ name }),
    target: createSpaceMutation.start,
});

const creationValidatedWithoutName = sample({
    clock: creationValidated,
    fn: ({ node }) => node.nodeProps,
});

const folderCreationValidated = sample({
    clock: creationValidatedWithoutName,
    filter: (props): props is FolderTreeNodeProps => props.type === ItemType.Folder,
    fn: (props: FolderTreeNodeProps) => props.parent.spaceId,
});

sample({
    clock: folderCreationValidated,
    source: creationValidated,
    fn: ({ name }, space_id): CreateFolderMutationParams => ({ name, space_id }),
    target: createFolderMutation.start,
});

const projectCreationValidated = sample({
    clock: creationValidatedWithoutName,
    filter: (props): props is ProjectTreeNodeProps => props.type === ItemType.Project,
    fn: (props: ProjectTreeNodeProps) =>
        props.parent.type === ItemType.Space
            ? { space_id: props.parent.spaceId }
            : { folder_id: props.parent.folderId },
});

sample({
    clock: projectCreationValidated,
    source: creationValidated,
    fn: ({ name }, payload): CreateProjectMutationParams => ({ name, ...payload }),
    target: createProjectMutation.start,
});

const creationSucceed = merge([
    createSpaceMutation.finished.success,
    createFolderMutation.finished.success,
    createProjectMutation.finished.success,
]);
const creationFailed = merge([
    createSpaceMutation.finished.failure,
    createFolderMutation.finished.failure,
    createProjectMutation.finished.failure,
]);

sample({
    clock: creationSucceed,
    fn: ({ result: { id }, params: { name } }): UpdateTempNodePayload => ({ id, name }),
    target: spacesTree.updateTempNode,
});

sample({
    clock: creationSucceed,
    fn: (): EnqueueSnackbarFxParams => ({
        message: 'Элемент создан успешно',
        variant: 'success',
    }),
    target: enqueueSnackbarFx,
});

sample({
    clock: creationFailed,
    fn: constant<FindNodePredicate>(node => node.nodeProps.state.isTemp),
    target: spacesTree.removeNode,
});

sample({
    clock: creationFailed,
    fn: ({ error }): EnqueueSnackbarFxParams => ({
        message: `Ошибка при создании элемента: ${getJsonApiErrorText(error)}`,
        variant: 'error',
    }),
    target: enqueueSnackbarFx,
});
