import { createApi, createEvent, createStore, sample } from 'effector';

import { pipe } from 'fp-ts/function';
import { Lens } from 'monocle-ts';

import type { FindNodePredicate, NodeState, TreeNodeData, TreeNodeProps } from './lib';
import {
    filterNodeRecursive,
    ItemType,
    moveNode,
    removeNodeRecursive,
    updateNodeRecursive,
} from './lib';

export type UpdateNodePayload = {
    predicate: FindNodePredicate;
    updater: (node: TreeNodeData) => TreeNodeData;
};

type AddChildPayload = {
    parentPredicate: FindNodePredicate;
    newChild: TreeNodeData;
};

type MoveNodePayload = {
    nodePredicate: FindNodePredicate;
    newParentPredicate: FindNodePredicate;
};

type SetIsEditingByNodeValuePayload = {
    updatingNode: TreeNodeData;
    isEditing: boolean;
};

export type UpdateTempNodePayload = {
    id: string;
    name: string;
};

type AppendTempNodePayload = {
    type: ItemType.Folder | ItemType.Project;
    parent: TreeNodeData;
};

type AppendTempSpaceNodePayload = {
    type: ItemType.Space;
};

const TreeNodeDataLens = Lens.fromPath<TreeNodeData>();
export const TreeNodeIsEditingLens = TreeNodeDataLens(['nodeProps', 'state', 'isEditing']);
export const TreeNodeIsLoadingLens = TreeNodeDataLens(['nodeProps', 'state', 'isLoading']);
const TreeNodeIsTempLens = TreeNodeDataLens(['nodeProps', 'state', 'isTemp']);
export const TreeNodeLabelLens = TreeNodeDataLens(['label']);
const TreeNodeValueLens = TreeNodeDataLens(['value']);
const TreeNodeIdLens = TreeNodeDataLens(['nodeProps', 'id']);

const defaultState: NodeState = {
    isTemp: true,
    isEditing: true,
    isLoading: false,
};

const getTempNodeValue = (type: ItemType) => `temp-${type}`;

const combineNodeProps = (
    payload: AppendTempNodePayload | AppendTempSpaceNodePayload,
): TreeNodeProps => {
    const base = {
        id: '-1',
        value: getTempNodeValue(payload.type),
        state: defaultState,
    } as const;

    if (payload.type === ItemType.Space) {
        return {
            ...base,
            type: payload.type,
        };
    }

    if (payload.type === ItemType.Folder) {
        return {
            ...base,
            type: payload.type,
            parent: {
                type: ItemType.Space,
                spaceId: payload.parent.nodeProps.id,
            },
        };
    }

    return {
        ...base,
        type: payload.type,
        parent:
            payload.parent.nodeProps.type === ItemType.Space
                ? { type: ItemType.Space, spaceId: payload.parent.nodeProps.id }
                : {
                      type: ItemType.Folder,
                      spaceId: payload.parent.nodeProps.parent.spaceId,
                      folderId: payload.parent.nodeProps.id,
                  },
    };
};

const combineTempNodeState = (
    payload: AppendTempNodePayload | AppendTempSpaceNodePayload,
): TreeNodeData => ({
    label: '',
    value: getTempNodeValue(payload.type),
    nodeProps: combineNodeProps(payload),
});

export const createSpacesTreeModel = () => {
    const $tree = createStore<TreeNodeData[]>([]);
    const baseApi = createApi($tree, {
        set: (_, payload: TreeNodeData[]) => payload,
        updateNode: (tree, { predicate, updater }: UpdateNodePayload) =>
            updateNodeRecursive(tree, predicate, updater),
        addChild: (tree, { parentPredicate, newChild }: AddChildPayload) =>
            updateNodeRecursive(tree, parentPredicate, node => ({
                ...node,
                children: node.children ? [...node.children, newChild] : [newChild],
            })),
        addRoot: (tree, newChild: TreeNodeData) => [...tree, newChild],
        removeNode: (tree, predicate: FindNodePredicate) => removeNodeRecursive(tree, predicate),
        moveNode: (tree, { nodePredicate, newParentPredicate }: MoveNodePayload) =>
            moveNode(tree, nodePredicate, newParentPredicate),
        filterTree: (tree, predicate: FindNodePredicate) => filterNodeRecursive(tree, predicate),
    });

    const setIsEditingByNodeValue = createEvent<SetIsEditingByNodeValuePayload>();
    sample({
        clock: setIsEditingByNodeValue,
        fn: ({ updatingNode, isEditing }): UpdateNodePayload => ({
            predicate: node =>
                updatingNode.nodeProps.id === node.nodeProps.id &&
                updatingNode.nodeProps.type === node.nodeProps.type,
            updater: TreeNodeIsEditingLens.set(isEditing),
        }),
        target: baseApi.updateNode,
    });

    const appendTempNode = createEvent<AppendTempNodePayload | AppendTempSpaceNodePayload>();
    sample({
        clock: appendTempNode,
        filter: payload => payload.type === ItemType.Space,
        fn: combineTempNodeState,
        target: baseApi.addRoot,
    });

    sample({
        clock: appendTempNode,
        filter: payload => payload.type !== ItemType.Space,
        fn: (payload: AppendTempNodePayload): AddChildPayload => ({
            parentPredicate: node => node.nodeProps.id === payload.parent.nodeProps.id,
            newChild: combineTempNodeState(payload),
        }),
        target: baseApi.addChild,
    });

    const updateTempNode = createEvent<UpdateTempNodePayload>();
    sample({
        clock: updateTempNode,
        fn: ({ id, name: label }): UpdateNodePayload => ({
            predicate: node => node.nodeProps.state.isTemp,
            updater: node =>
                pipe(
                    node,
                    TreeNodeLabelLens.set(label),
                    TreeNodeValueLens.set(`${node.nodeProps.type}-${id}`),
                    TreeNodeIdLens.set(id),
                    TreeNodeIsTempLens.set(false),
                    TreeNodeIsLoadingLens.set(false),
                    TreeNodeIsEditingLens.set(false),
                ),
        }),
        target: baseApi.updateNode,
    });

    return {
        $tree,
        ...baseApi,
        setIsEditingByNodeValue,
        appendTempNode,
        updateTempNode,
    };
};
