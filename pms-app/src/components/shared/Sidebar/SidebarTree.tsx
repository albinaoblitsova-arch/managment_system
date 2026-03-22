import type { FC } from 'react';
import { useEffect, useMemo, useState } from 'react';

import { Button, Group, Modal, Tree, useTree } from '@mantine/core';

import { useGate, useUnit } from 'effector-react';

import { useNavigate } from 'react-router-dom';
import { styled } from 'styled-components';

import { creationStarted } from '~/store/projects/create';
import {
    $isDeleteLoading,
    $itemToDelete,
    deleteConfirmed,
    deleteFinished,
    deleteStarted,
} from '~/store/projects/delete';
import { renameStarted } from '~/store/projects/rename';
import {
    $isSpacesLoading,
    $spacesError,
    SpacesSafeGate,
    spacesTree,
} from '~/store/projects/shared';
import type { TreeNodeData } from '~/store/projects/tree/lib';
import { ItemType } from '~/store/projects/tree/lib';

import { getJsonApiErrorText } from '~/utils/ErrorHandler';
import { searchPredicate } from '~/utils/searchUtils';

import type { RenderTreeNodePayload } from './SidebarLeaf';
import { SidebarLeaf } from './SidebarLeaf';
import { TreeSkeleton } from './SidebarTreeSkeleton';

type SidebarTreeProps = {
    currentProjectId: string | null;
    isCollapsed: boolean;
};
export const SidebarTree: FC<SidebarTreeProps> = ({ currentProjectId }) => {
    const navigate = useNavigate();
    const tree = useTree({ initialExpandedState: {} });

    useGate(SpacesSafeGate.gate, { tree });

    const {
        data,
        isLoading,
        error,
        itemToDelete,
        isDeleteLoading,
        onSetEditing,
        onUpdateLabel,
        onDeleteStarted,
        onDeleteConfirmed,
        onDeleteFinished,
        onCreateStarted,
        onAppendTempNode,
    } = useUnit({
        data: spacesTree.$tree,
        isLoading: $isSpacesLoading,
        error: $spacesError,

        itemToDelete: $itemToDelete,
        isDeleteLoading: $isDeleteLoading,

        onSetEditing: spacesTree.setIsEditingByNodeValue,
        onUpdateLabel: renameStarted,

        onDeleteStarted: deleteStarted,
        onDeleteConfirmed: deleteConfirmed,
        onDeleteFinished: deleteFinished,

        onCreateStarted: creationStarted,
        onAppendTempNode: spacesTree.appendTempNode,
    });

    const [searchTerm /*setSearchTerm*/] = useState<string>('');
    const [previousExpandedState, setPreviousExpandedState] = useState<Record<string, boolean>>({});
    const [isSearchActive, setIsSearchActive] = useState(false);

    useEffect(() => {
        if (searchTerm.length > 0 && !isSearchActive) {
            setPreviousExpandedState(tree.expandedState);
            tree.expandAllNodes();
            setIsSearchActive(true);
        } else if (searchTerm.length === 0 && isSearchActive) {
            tree.setExpandedState(previousExpandedState);
            setIsSearchActive(false);
        }
    }, [searchTerm, isSearchActive, tree, previousExpandedState]);

    const filteredData = useMemo(() => {
        if (searchTerm.length === 0) return data;

        const recursiveFilter = (nodes: TreeNodeData[]): TreeNodeData[] =>
            nodes.reduce((acc: TreeNodeData[], node) => {
                if (searchPredicate(searchTerm, node.label)) {
                    acc.push(node);
                } else if (node.children) {
                    const filteredChildren = recursiveFilter(node.children);
                    if (filteredChildren.length > 0) {
                        acc.push({ ...node, children: filteredChildren });
                    }
                }
                return acc;
            }, []);

        return recursiveFilter(data);
    }, [data, searchTerm]);

    const handleProjectClick = (node: TreeNodeData) => {
        if (node.nodeProps.type !== ItemType.Project) return;
        navigate(`/projects/${node.nodeProps.id}`);
    };

    if (isLoading) {
        return (
            <LoadingWrapper>
                <TreeSkeleton />
            </LoadingWrapper>
        );
    }

    if (error) {
        return <div>Error loading spaces: {getJsonApiErrorText(error)}</div>;
    }

    return (
        <ProjectListWrapper>
            <ProjectListHeader>
                {/* <SearchBar>
                    <TextInput
                        styles={{ root: { flex: 1 } }}
                        variant="unstyled"
                        placeholder="Поиск…"
                        leftSection={<SearchIcon />}
                        value={searchTerm}
                        onChange={e => {
                            setSearchTerm(e.target.value);
                            if (e.target.value.length === 0) {
                                tree.setExpandedState(previousExpandedState);
                            }
                        }}
                    />
                </SearchBar> */}
                {/* <ActionIcon variant="transparent" onClick={() => appendTempNode({ type: ItemType.Space })}>
                    <AddIcon />
                </ActionIcon> */}
            </ProjectListHeader>
            <Tree
                data={filteredData}
                tree={tree}
                styles={{
                    root: {},
                    node: {
                        paddingTop: '4px',
                    },
                    label: {
                        fontSize: '14px',
                        fontWeight: '400',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                    },
                }}
                renderNode={payload => (
                    <SidebarLeaf
                        {...(payload as unknown as RenderTreeNodePayload)}
                        onSetEditing={(node, isEditing) =>
                            onSetEditing({ updatingNode: node, isEditing })
                        }
                        onUpdateLabel={(node, name) => onUpdateLabel({ node, name })}
                        onClick={handleProjectClick}
                        onDelete={onDeleteStarted}
                        onAddItem={(node, name) => onCreateStarted({ node, name })}
                        onAddTempItem={(parent, type) => onAppendTempNode({ parent, type })}
                        currentProjectId={currentProjectId}
                    />
                )}
            />

            <Modal
                opened={itemToDelete !== null}
                onClose={onDeleteFinished}
                title="Подтверждение удаления"
            >
                <p>Вы уверены, что хотите удалить "{itemToDelete?.label}"?</p>
                <Group>
                    <Button
                        onClick={onDeleteConfirmed}
                        color="red"
                        loading={isDeleteLoading}
                        disabled={isDeleteLoading}
                    >
                        Удалить
                    </Button>
                    <Button onClick={onDeleteFinished} variant="outline" disabled={isDeleteLoading}>
                        Отмена
                    </Button>
                </Group>
            </Modal>
        </ProjectListWrapper>
    );
};

const LoadingWrapper = styled.div`
    opacity: 1;
    transform: translateY(0);
`;

const ProjectListWrapper = styled.div`
    display: flex;
    flex-direction: column;
    width: 100%;
`;

const ProjectListHeader = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
`;

// const SearchBar = styled.div`
//     border-radius: 8px;
//     display: flex;
//     align-items: center;
//     gap: 8px;
//     flex: 1;
// `;
