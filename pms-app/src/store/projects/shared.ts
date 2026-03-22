import type { UseTreeReturnType } from '@mantine/core';

import { attach, sample } from 'effector';

import * as A from 'fp-ts/Array';
import { pipe } from 'fp-ts/function';

import { createGetSpacesQuery } from '~/api/spaces';

import { createSpacesTreeModel } from './tree';
import type { TreeNodeData } from './tree/lib';
import { findPath, foldSpaces, ItemType } from './tree/lib';

import { PrivateRouteGate } from '../private/model';
import { $projectInfo } from '../project/info';
import { createSafeGate } from '../shared/safe-gate';

type SpacesGateRawParams = {
    tree: UseTreeReturnType | undefined;
};

type SpacesGateParams = {
    tree: UseTreeReturnType;
};

type UseTreeMethodFxParams = (tree: UseTreeReturnType) => void;

export const SpacesSafeGate = createSafeGate<SpacesGateRawParams, SpacesGateParams>({
    isValid: (params): params is SpacesGateParams => params.tree !== undefined,
});

const useTreeMethodFx = attach({
    source: SpacesSafeGate.$state.map(state => state?.tree ?? null),
    effect: (tree, fn: UseTreeMethodFxParams) => {
        if (tree !== null) {
            fn(tree);
        }
    },
});

const getSpacesQuery = createGetSpacesQuery();
export const $isSpacesLoading = getSpacesQuery.$pending;
export const $spacesError = getSpacesQuery.$error;

export const spacesTree = createSpacesTreeModel();
sample({
    clock: PrivateRouteGate.open,
    target: getSpacesQuery.start,
});

sample({
    clock: getSpacesQuery.finished.success,
    fn: ({ result }) => foldSpaces(result),
    target: spacesTree.set,
});

const projectChangedOrInitialQuerySucceed = sample({
    clock: [getSpacesQuery.finished.success, $projectInfo.map(project => project.id)],
    source: getSpacesQuery.finished.success,
});

const currentProjectPathExpandedStateFound = sample({
    clock: projectChangedOrInitialQuerySucceed,
    source: { project: $projectInfo },
    filter: ({ project }) => project.id !== '',
    fn: ({ project }, { result }) =>
        pipe(
            findPath(
                foldSpaces(result),
                node =>
                    node.nodeProps.id === project.id && node.nodeProps.type === ItemType.Project,
            ),
            A.reduce({}, (acc: Record<string, boolean>, node: TreeNodeData) => ({
                ...acc,
                [node.value]: true,
            })),
        ),
});

sample({
    clock: currentProjectPathExpandedStateFound,
    fn:
        (expandedState): UseTreeMethodFxParams =>
        tree => {
            tree.setExpandedState(prevState => ({ ...prevState, ...expandedState }));
        },
    target: useTreeMethodFx,
});
