import { createEvent, merge, sample, split } from 'effector';

import { constant, flow } from 'fp-ts/function';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';
import { enqueueSnackbarFx } from '~/store/shared/notistack';

import { createRenameFolderMutation } from '~/api/folders';
import { createRenameProjectMutation } from '~/api/projects/update';
import { createRenameSpaceMutation } from '~/api/spaces';

import { getJsonApiErrorText } from '~/utils/ErrorHandler';

import { spacesTree } from './shared';
import type { UpdateNodePayload } from './tree';
import { TreeNodeIsEditingLens, TreeNodeIsLoadingLens, TreeNodeLabelLens } from './tree';
import type { TreeNodeData } from './tree/lib';
import { ItemType } from './tree/lib';

type RenameStartedParams = {
    node: TreeNodeData;
    name: string;
};

const renameSpaceMutation = createRenameSpaceMutation();
const renameFolderMutation = createRenameFolderMutation();
const renameProjectMutation = createRenameProjectMutation();

export const renameStarted = createEvent<RenameStartedParams>();

sample({
    clock: renameStarted,
    filter: ({ node, name }) => node.label === name,
    fn: ({ node }) => ({
        updatingNode: node,
        isEditing: false,
    }),
    target: spacesTree.setIsEditingByNodeValue,
});

const renameValidated = sample({
    clock: renameStarted,
    filter: ({ node, name }) => node.label !== name,
});

sample({
    clock: renameValidated,
    fn: ({ node: nodeToUpdate }): UpdateNodePayload => ({
        predicate: node =>
            node.nodeProps.id === nodeToUpdate.nodeProps.id &&
            node.nodeProps.type === nodeToUpdate.nodeProps.type,
        updater: TreeNodeIsLoadingLens.set(true),
    }),
    target: spacesTree.updateNode,
});

const renameValidatedAndTransformed = sample({
    clock: renameValidated,
    fn: ({ node, name }) => ({
        type: node.nodeProps.type,
        name: name.trim(),
        id: node.nodeProps.id,
    }),
});

const { spaceRenameStarted, folderRenameStarted, projectRenameStarted } = split(
    renameValidatedAndTransformed,
    {
        spaceRenameStarted: ({ type }) => type === ItemType.Space,
        folderRenameStarted: ({ type }) => type === ItemType.Folder,
        projectRenameStarted: ({ type }) => type === ItemType.Project,
    },
);

sample({
    clock: spaceRenameStarted,
    fn: ({ id, name }) => ({ id, name }),
    target: renameSpaceMutation.start,
});

sample({
    clock: folderRenameStarted,
    fn: ({ id, name }) => ({ id, name }),
    target: renameFolderMutation.start,
});

sample({
    clock: projectRenameStarted,
    fn: ({ id, name }) => ({ id, name }),
    target: renameProjectMutation.start,
});

const renameFinishedWithSuccess = merge([
    renameSpaceMutation.finished.success,
    renameFolderMutation.finished.success,
    renameProjectMutation.finished.success,
]);

const renameFinishedWithFailure = merge([
    renameSpaceMutation.finished.failure,
    renameFolderMutation.finished.failure,
    renameProjectMutation.finished.failure,
]);

sample({
    clock: renameFinishedWithSuccess,
    fn: constant<EnqueueSnackbarFxParams>({
        message: 'Переименовано успешно',
        variant: 'success',
    }),
    target: enqueueSnackbarFx,
});

sample({
    clock: renameFinishedWithFailure,
    fn: ({ error }): EnqueueSnackbarFxParams => ({
        message: `Ошибка при переименовании: ${getJsonApiErrorText(error)}`,
        variant: 'error',
    }),
    target: enqueueSnackbarFx,
});

sample({
    clock: [renameFinishedWithSuccess, renameFinishedWithFailure],
    source: renameValidatedAndTransformed,
    fn: ({ id, type, name }): UpdateNodePayload => ({
        predicate: node => node.nodeProps.id === id && node.nodeProps.type === type,
        updater: flow(
            TreeNodeIsEditingLens.set(false),
            TreeNodeIsLoadingLens.set(false),
            TreeNodeLabelLens.set(name),
        ),
    }),
    target: spacesTree.updateNode,
});
