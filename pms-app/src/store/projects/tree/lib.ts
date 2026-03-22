import type { TreeNodeData as BaseTreeNodeData } from '@mantine/core';

import type { Space, SpaceFolder, SpaceProject } from '~/api/spaces/contracts';

export enum ItemType {
    Space = 'space',
    Folder = 'folder',
    Project = 'project',
}

export type NodeState = {
    isTemp: boolean;
    isEditing: boolean;
    isLoading: boolean;
};

/** @public */
export type NodeRef = {
    id: string;
    type: ItemType;
};

type SpaceParentNodeRef = {
    type: ItemType.Space;
    spaceId: string;
};

type FolderParentNodeRef = {
    type: ItemType.Folder;
    spaceId: string;
    folderId: string;
};

type ParentNodeRef = SpaceParentNodeRef | FolderParentNodeRef;

type SpaceTreeNodeProps = {
    id: string;
    type: ItemType.Space;
    state: NodeState;
    image?: string;
};

export type FolderTreeNodeProps = {
    id: string;
    type: ItemType.Folder;
    state: NodeState;
    parent: SpaceParentNodeRef;
};

export type ProjectTreeNodeProps = {
    id: string;
    type: ItemType.Project;
    state: NodeState;
    parent: ParentNodeRef;
};

export type TreeNodeProps = SpaceTreeNodeProps | FolderTreeNodeProps | ProjectTreeNodeProps;

export type TreeNodeData = BaseTreeNodeData & {
    label: string;
    nodeProps: TreeNodeProps;
    children?: TreeNodeData[];
};

const makeDefaultNodeState = (): NodeState => ({
    isTemp: false,
    isEditing: false,
    isLoading: false,
});

// TODO: add supprt for space -> project
export const foldSpaces = (spaces: Space[]) =>
    spaces.map(
        (space: Space): TreeNodeData => ({
            label: space.name,
            value: `space-${space.id}`,
            nodeProps: {
                id: space.id,
                type: ItemType.Space,
                state: makeDefaultNodeState(),
            },
            children: space.folders
                .map(
                    (folder: SpaceFolder): TreeNodeData => ({
                        label: folder.name,
                        value: `folder-${folder.id}`,
                        nodeProps: {
                            id: folder.id,
                            type: ItemType.Folder,
                            state: makeDefaultNodeState(),
                            parent: {
                                spaceId: space.id,
                                type: ItemType.Space,
                            },
                        },
                        children: folder.projects.map(
                            (project: SpaceProject): TreeNodeData => ({
                                label: project.name,
                                value: `project-${project.id}`,
                                nodeProps: {
                                    id: project.id,
                                    type: ItemType.Project,
                                    state: makeDefaultNodeState(),
                                    parent: {
                                        type: ItemType.Folder,
                                        spaceId: space.id,
                                        folderId: folder.id,
                                    },
                                },
                            }),
                        ),
                    }),
                )
                .concat(
                    space.projects.map(
                        (project: SpaceProject): TreeNodeData => ({
                            label: project.name,
                            value: `project-${project.id}`,
                            nodeProps: {
                                id: project.id,
                                type: ItemType.Project,
                                state: makeDefaultNodeState(),
                                parent: {
                                    type: ItemType.Space,
                                    spaceId: space.id,
                                },
                            },
                        }),
                    ),
                ),
        }),
    );

export type FindNodePredicate = (node: TreeNodeData) => boolean;

export const updateNodeRecursive = (
    nodes: TreeNodeData[],
    predicate: FindNodePredicate,
    updater: (node: TreeNodeData) => TreeNodeData,
): TreeNodeData[] =>
    nodes.map(node => {
        if (predicate(node)) {
            return updater(node);
        }
        if (node.children) {
            return { ...node, children: updateNodeRecursive(node.children, predicate, updater) };
        }
        return node;
    });

export const removeNodeRecursive = (
    nodes: TreeNodeData[],
    predicate: FindNodePredicate,
): TreeNodeData[] =>
    nodes.reduce<TreeNodeData[]>((acc, node) => {
        if (!predicate(node)) {
            if (node.children) {
                node = { ...node, children: removeNodeRecursive(node.children, predicate) };
            }
            acc.push(node);
        }
        return acc;
    }, []);

export const moveNode = (
    nodes: TreeNodeData[],
    nodePredicate: FindNodePredicate,
    newParentPredicate: FindNodePredicate,
) => {
    let nodeToMove: TreeNodeData | undefined;
    const newData = nodes.filter(node => {
        if (nodePredicate(node)) {
            nodeToMove = node;
            return false;
        }
        return true;
    });
    if (nodeToMove !== undefined) {
        const nonNullableNodeToMove: TreeNodeData = nodeToMove;
        return updateNodeRecursive(newData, newParentPredicate, node => ({
            ...node,
            children: node.children
                ? [...node.children, nonNullableNodeToMove]
                : [nonNullableNodeToMove],
        }));
    }
    return newData;
};

export const filterNodeRecursive = (
    nodes: TreeNodeData[],
    predicate: FindNodePredicate,
): TreeNodeData[] =>
    nodes.reduce<TreeNodeData[]>((acc, node) => {
        if (predicate(node)) {
            const filteredNode: TreeNodeData = { ...node };
            if (node.children) {
                filteredNode.children = filterNodeRecursive(node.children, predicate);
            }
            acc.push(filteredNode);
        }
        return acc;
    }, []);

const search = (
    nodes: TreeNodeData[],
    predicate: FindNodePredicate,
    path: TreeNodeData[] = [],
): TreeNodeData[] | null => {
    for (const node of nodes) {
        if (predicate(node)) {
            return [...path, node];
        }
        if (node.children) {
            const result = search(node.children, predicate, [...path, node]);
            if (result) return result;
        }
    }
    return null;
};

/** @public */
export const findNodeRecursive = (
    nodes: TreeNodeData[],
    predicate: FindNodePredicate,
): TreeNodeData | undefined => {
    for (const node of nodes) {
        if (predicate(node)) return node;
        if (node.children) {
            const found = findNodeRecursive(node.children, predicate);
            if (found) return found;
        }
    }
    return undefined;
};

export const findPath = (nodes: TreeNodeData[], predicate: FindNodePredicate): TreeNodeData[] =>
    search(nodes, predicate) ?? [];
