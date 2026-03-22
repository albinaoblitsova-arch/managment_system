import type { FC, HTMLAttributes, KeyboardEvent, MouseEvent } from 'react';
import { forwardRef, useEffect, useRef, useState } from 'react';

import type { RenderTreeNodePayload as BaseRenderTreeNodePayload } from '@mantine/core';
import { Avatar, Button, Flex, Group, Loader, Menu, Text, TextInput } from '@mantine/core';

import { useUnit } from 'effector-react';

import { useAutoAnimate } from '@formkit/auto-animate/react';
import { enqueueSnackbar } from 'notistack';
import { styled } from 'styled-components';
import { match } from 'ts-pattern';

import { sharingModel } from '~/store/project-sharing';
import type { TreeNodeData } from '~/store/projects/tree/lib';
import { ItemType } from '~/store/projects/tree/lib';

import ChevronDownIcon from '~/assets/icons/chevron-down.svg?react';
import ChevronIcon from '~/assets/icons/chevron-right.svg?react';
import DotsIcon from '~/assets/icons/dots.svg?react';
import FolderIcon from '~/assets/icons/folder.svg?react';
import FolderOpenIcon from '~/assets/icons/folder-open.svg?react';
import ListIcon from '~/assets/icons/list.svg?react';

const MoreVertIcon = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>((props, ref) => (
    <StyledMoreVertContainer {...props} ref={ref}>
        <DotsIcon style={{ width: '24px', height: '24px' }} />
    </StyledMoreVertContainer>
));

export type RenderTreeNodePayload = {
    node: TreeNodeData;
    onClick: (node: TreeNodeData) => void;
    onDelete: (node: TreeNodeData) => void;
    onAddTempItem: (parent: TreeNodeData, type: ItemType) => void;
    onSetEditing: (node: TreeNodeData, isEditing: boolean) => void;
    onAddItem: (node: TreeNodeData, label: string) => void;
    onUpdateLabel: (node: TreeNodeData, label: string) => void;
    currentProjectId: string | null;
} & BaseRenderTreeNodePayload;

export const SidebarLeaf: FC<RenderTreeNodePayload> = ({
    node,
    expanded,
    hasChildren,
    elementProps,
    tree,
    onClick,
    onDelete,
    onAddItem,
    onAddTempItem,
    onSetEditing,
    onUpdateLabel,
    currentProjectId,
}) => {
    const openSharingModal = useUnit(sharingModel.modal.open);
    const [iconRef] = useAutoAnimate({ duration: 75 });
    const [controlRef] = useAutoAnimate({ duration: 75 });
    const inputRef = useRef<HTMLInputElement>(null);

    const [inputValue, setInputValue] = useState(node.label);

    const { type, state } = node.nodeProps;

    const icon = match(node.nodeProps)
        .with({ type: ItemType.Space }, props => (
            <Avatar
                variant="filled"
                radius="sm"
                src={props.image}
                name={inputValue}
                color="initials"
                size={24}
            >
                {elementProps['data-hovered'] !== undefined ? (
                    expanded ? (
                        <StyledChevronDownIcon />
                    ) : (
                        <StyledChevronIcon />
                    )
                ) : null}
            </Avatar>
        ))
        .with({ type: ItemType.Folder }, () => (
            <>
                <FolderIcon
                    style={{
                        opacity:
                            !hasChildren || (!expanded && elementProps['data-hovered'] !== true)
                                ? 1
                                : 0,
                    }}
                />
                <FolderOpenIcon
                    style={{
                        opacity:
                            hasChildren && (expanded || elementProps['data-hovered'] === true)
                                ? 1
                                : 0,
                    }}
                />
            </>
        ))

        .with({ type: ItemType.Project }, () => <ListIcon />)
        .exhaustive();

    const handleClick = (callback?: () => void, isProject?: boolean) => (e: MouseEvent) => {
        e.stopPropagation();
        if (isProject === true) {
            onClick(node);
        } else {
            callback?.();
        }
    };

    const handleLabelKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        e.stopPropagation();
        if (e.key === 'Enter') {
            e.currentTarget.blur();
        }
    };

    const handleInputBlur = () => {
        const trimmedInput = inputValue.trim();

        if (state.isTemp) {
            onAddItem(node, trimmedInput);
        } else {
            if (trimmedInput === '') {
                setInputValue(node.label);
                return;
            }

            if (trimmedInput === node.label) {
                onSetEditing(node, false);
                return;
            }

            onUpdateLabel(node, trimmedInput);
        }
    };

    const onShare = ({ nodeProps: { id } }: TreeNodeData) => {
        openSharingModal(id);
    };

    const handleCopyProjectLink = () => {
        const projectUrl = `${window.location.origin}/projects/${node.nodeProps.id}`;
        void navigator.clipboard.writeText(projectUrl);
        enqueueSnackbar('Ссылка на лист скопирована в буфер обмена', { variant: 'success' });
    };

    useEffect(() => {
        if (inputRef.current) {
            inputRef.current.focus();
        }
    }, [node.nodeProps.state.isEditing]);

    const isActiveProject =
        node.nodeProps.type === ItemType.Project && currentProjectId === node.nodeProps.id;

    return (
        <ContentWrapper {...elementProps}>
            <SidebarGroup
                $isActive={isActiveProject}
                gap={8}
                onClick={e => {
                    elementProps.onClick(e);
                    onClick(node);
                }}
            >
                <ItemIconContainer>
                    <IconWrapper $hasChildren={hasChildren} ref={iconRef}>
                        {icon}
                    </IconWrapper>
                </ItemIconContainer>
                <Flex flex={1} ref={controlRef}>
                    {!state.isEditing && (
                        <Text size="14px" truncate="end" maw={170}>
                            {node.label}
                        </Text>
                    )}
                    {state.isEditing ? (
                        <TextInput
                            ref={inputRef}
                            rightSection={state.isLoading ? <Loader size={10} /> : null}
                            variant="unstyled"
                            size="24px"
                            styles={{
                                root: { width: '100%' },
                                input: { fontSize: '14px', height: '24px' },
                            }}
                            value={inputValue}
                            onChange={e => {
                                setInputValue(e.currentTarget.value);
                            }}
                            onBlur={handleInputBlur}
                            onKeyDown={handleLabelKeyDown}
                        />
                    ) : null}
                </Flex>

                <Menu shadow="md" width={200} position="right-start">
                    <Menu.Target>
                        <MoreVertIcon onClick={handleClick()} />
                    </Menu.Target>
                    <Menu.Dropdown>
                        {type === ItemType.Space && (
                            <Menu.Item
                                onClick={handleClick(() => {
                                    tree.expand(node.value);
                                    onAddTempItem(node, ItemType.Folder);
                                })}
                            >
                                Создать папку
                            </Menu.Item>
                        )}
                        {(type === ItemType.Space || type === ItemType.Folder) && (
                            <Menu.Item
                                onClick={handleClick(() => {
                                    tree.expand(node.value);
                                    onAddTempItem(node, ItemType.Project);
                                })}
                            >
                                Создать лист
                            </Menu.Item>
                        )}
                        <Menu.Item
                            onClick={handleClick(() => {
                                onSetEditing(node, true);
                            })}
                        >
                            Переименовать
                        </Menu.Item>
                        <Menu.Divider />
                        <Menu.Item
                            color="red"
                            onClick={handleClick(() => {
                                onDelete(node);
                            })}
                        >
                            Удалить
                        </Menu.Item>
                        {type === ItemType.Project && (
                            <>
                                <Menu.Item onClick={handleClick(handleCopyProjectLink)}>
                                    Копировать ссылку на лист
                                </Menu.Item>
                                <Menu.Divider />
                                <Menu.Item
                                    onClick={handleClick(() => {
                                        onShare(node);
                                    })}
                                >
                                    <Button
                                        fullWidth
                                        style={{
                                            display: 'flex',
                                            gap: '8px',
                                            justifyContent: 'center',
                                        }}
                                    >
                                        Поделиться
                                    </Button>
                                </Menu.Item>
                            </>
                        )}
                    </Menu.Dropdown>
                </Menu>
            </SidebarGroup>
        </ContentWrapper>
    );
};

const ContentWrapper = styled.div`
    &:focus,
    &:active {
        outline: none;
    }
`;

const chevronIconStyle = `
    path {
        stroke: white;
    }

`;

const StyledChevronDownIcon = styled(ChevronDownIcon)`
    ${chevronIconStyle}
`;

const StyledChevronIcon = styled(ChevronIcon)`
    ${chevronIconStyle}
`;

const SidebarGroup = styled(Group)<{ $isActive: boolean }>`
    padding: 8px;
    padding-right: 4px;
    border-radius: 6px;
    gap: var(--mantine-spacing-xs);
    flex-wrap: nowrap;

    &:hover {
        background-color: #ededeb;
    }

    &:active {
        background-color: #e8e8e4;
    }

    ${props =>
        props.$isActive &&
        `
        background-color: #EDEDEB;
    `}
`;

const IconWrapper = styled.div<{ $hasChildren: boolean }>`
    cursor: ${({ $hasChildren }) => ($hasChildren ? 'pointer' : 'default')};
    display: flex;
    align-items: center;
    justify-content: center;
    width: 24px;
    height: 24px;

    svg {
        position: absolute;
        transition: all 0.15s ease-in-out;
    }
`;

const ItemIconContainer = styled.div`
    position: relative;
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    cursor: pointer;
`;

const StyledMoreVertContainer = styled.div`
    display: inline-block;
    cursor: pointer;
    margin-left: auto;
    width: 24px;
    height: 24px;
    color: #868e96;
    transition: all 0.15s ease-in-out;

    &:hover {
        color: #212529;
    }
`;
