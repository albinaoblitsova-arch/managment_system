import { createApi, createEvent, createStore, merge, sample, split } from 'effector';

import { constant } from 'fp-ts/function';

import { or } from 'patronum';

import type { EnqueueSnackbarFxParams } from '~/store/shared/notistack';
import { enqueueSnackbarFx } from '~/store/shared/notistack';

import { createDeleteFolderMutation } from '~/api/folders';
import { createDeleteProjectMutation } from '~/api/projects/delete';
import { createDeleteSpaceMutation } from '~/api/spaces';

import { getJsonApiErrorText } from '~/utils/ErrorHandler';

import { spacesTree } from './shared';
import type { FindNodePredicate, TreeNodeData } from './tree/lib';
import { ItemType } from './tree/lib';

const deleteSpaceMutation = createDeleteSpaceMutation();
const deleteFolderMutation = createDeleteFolderMutation();
const deleteProjectMutation = createDeleteProjectMutation();

export const $isDeleteLoading = or(
    deleteSpaceMutation.$pending,
    deleteFolderMutation.$pending,
    deleteProjectMutation.$pending,
);
export const $itemToDelete = createStore<TreeNodeData | null>(null);

export const { deleteStarted, deleteFinished } = createApi($itemToDelete, {
    deleteStarted: (_, payload: TreeNodeData) => payload,
    deleteFinished: () => null,
});

export const deleteConfirmed = createEvent();

const deleteValidated = sample({
    clock: deleteConfirmed,
    source: $itemToDelete,
    filter: Boolean,
    fn: node => ({ id: node.nodeProps.id }),
});

const $itemToDeleteIsSpace = $itemToDelete.map(node => node?.nodeProps.type === ItemType.Space);
const $itemToDeleteIsFolder = $itemToDelete.map(node => node?.nodeProps.type === ItemType.Folder);
const $itemToDeleteIsProject = $itemToDelete.map(node => node?.nodeProps.type === ItemType.Project);

split({
    source: deleteValidated,
    match: {
        space: $itemToDeleteIsSpace,
        folder: $itemToDeleteIsFolder,
        project: $itemToDeleteIsProject,
    },
    cases: {
        space: deleteSpaceMutation.start,
        folder: deleteFolderMutation.start,
        project: deleteProjectMutation.start,
    },
});

const deleteSucceed = merge([
    deleteSpaceMutation.finished.success,
    deleteFolderMutation.finished.success,
    deleteProjectMutation.finished.success,
]);
const deleteFailed = merge([
    deleteSpaceMutation.finished.failure,
    deleteFolderMutation.finished.failure,
    deleteProjectMutation.finished.failure,
]);

sample({
    clock: deleteSucceed,
    fn:
        ({ params: { id } }): FindNodePredicate =>
        node =>
            node.nodeProps.id === id,
    target: spacesTree.removeNode,
});

sample({
    clock: deleteSucceed,
    fn: constant<EnqueueSnackbarFxParams>({
        message: 'Удалено успешно',
        variant: 'success',
    }),
    target: enqueueSnackbarFx,
});

sample({
    clock: deleteSucceed,
    target: deleteFinished,
});

sample({
    clock: deleteFailed,
    fn: ({ error }): EnqueueSnackbarFxParams => ({
        message: `Ошибка при удалении: ${getJsonApiErrorText(error)}`,
        variant: 'error',
    }),
    target: enqueueSnackbarFx,
});
