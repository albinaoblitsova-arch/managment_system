import type { FC } from 'react';

import { TypographyStylesProvider } from '@mantine/core';

import { useUnit } from 'effector-react';

import { styled } from 'styled-components';

import { taskDetailsModel } from '~/store/task-details';

import type { TaskComment } from '~/types/task/TaskComment';

import { formatDateTime } from '~/utils/dateUtils';
import { countVisibleCharacters } from '~/utils/html';
import { composeHotKeys, multiPlatformSpecialEnter } from '~/utils/keyboard';
import { ISODateTimeToDateIso } from '~/utils/opaque/iso-date';

import { useTaskInputScroll } from '~/pages/TaskPage/use-inputs-scroll';

import { AvatarSwitcher } from '~/components/shared/AvatarSwitcher';
import { TextEditor } from '~/components/shared/TextEditor/TextEditor';

import { ConfirmModal } from './ConfirmModal';

import './CommentCard.css';
import styles from './CommentCard.module.css';

import DeleteIcon from '~/assets/icons/delete.svg?react';
import EditIcon from '~/assets/icons/edit.svg?react';

import { CommentContent } from '../shared/CommentContent';

const TextEditorPlaceholder = styled.div`
    background-color: var(--mantine-color-gray-0);
    padding: 8px;
    padding-top: 8px;
    border-radius: 8px;

    pre,
    blockquote {
        background-color: var(--mantine-color-gray-1);
    }
`;

const ActionButtons = styled.div`
    display: flex;
    justify-content: flex-end;
`;

const ActionButton = styled.button`
    background: none;
    border: none;
    cursor: pointer;
    padding: 4px;
    margin-left: 8px;
`;

const EditActions = styled.div`
    display: flex;
    justify-content: flex-end;
    margin-top: 8px;
`;

const Button = styled.button<{ primary?: boolean }>`
    padding: 6px 12px;
    border-radius: 4px;
    border: none;
    cursor: pointer;
    font-size: 14px;
    margin-left: 8px;
    background-color: ${props => (props.primary === true ? '#007bff' : '#6c757d')};
    color: white;

    &:hover {
        background-color: ${props => (props.primary === true ? '#0056b3' : '#5a6268')};
    }

    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 80px; /* Добавьте это, чтобы кнопка не меняла размер при появлении спиннера */
    min-height: 32px; /* Добавьте это, чтобы кнопка не меняла высоту при появлении спиннера */

    &:disabled {
        opacity: 0.7;
        cursor: not-allowed;
    }
`;

const TimeContainer = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    margin-left: auto;
`;

const UserContainer = styled.div`
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
`;

const StyledCommentCard = styled.div`
    border-radius: 4px;
    background-color: #ffffff;
    display: flex;
    margin-top: 8px;
    flex-direction: column;
    overflow: hidden;
    justify-content: flex-start;
    padding: 16px;
    border: 1px solid #e9ecef;

    @media (width <= 991px) {
        max-width: 100%;
    }

    gap: 8px;
`;

const AuthorInfo = styled.div`
    display: flex;
    flex-direction: column;
`;

const CommentContentContainer = styled.div`
    display: flex;
    flex-direction: column;
    gap: 8px;
`;

const AuthorName = styled.span`
    font-weight: 500;
    font-size: 14px;
    color: #212529;
`;

const CommentDate = styled.span`
    color: #868e96;
    font-weight: 400;
    font-size: 14px;
`;

const CommentText = styled.div`
    padding-top: 12px;
    margin: 0;
    overflow: auto;

    input[type='checkbox'] {
        &:checked {
            border-color: var(--mantine-color-gray-6);
            background-color: var(--mantine-color-gray-6);
        }
    }

    input[type='checkbox'],
    label:has(input[type='checkbox']) {
        cursor: not-allowed;
        pointer-events: none;
    }
`;

const Spinner = styled.div`
    border: 2px solid #f3f3f3;
    border-top: 2px solid #3498db;
    border-radius: 50%;
    width: 16px;
    height: 16px;
    animation: spin 1s linear infinite;

    @keyframes spin {
        from {
            transform: rotate(0deg);
        }

        to {
            transform: rotate(360deg);
        }
    }
`;

type CommentCardProps = {
    comment: TaskComment;
    canEdit: boolean;
    canDelete: boolean;
};

const { updateCommentModel } = taskDetailsModel.actions.manageComments;
const { deleteCommentModel } = taskDetailsModel.actions.manageComments;

export const CommentCard: FC<CommentCardProps> = ({ comment, canEdit, canDelete }) => {
    const {
        handleEditStart,
        handleCancel,
        isSaving,
        draft,
        setCommentText,
        handleSave,

        isDeleting,
        handleDeleteClick,
        handleCancelDelete,
        handleDelete,
        deleteModalId,
    } = useUnit({
        handleEditStart: updateCommentModel.editStarted,
        handleCancel: updateCommentModel.editCanceled,
        isSaving: updateCommentModel.$isCommentUpdating,
        draft: updateCommentModel.$editingDraft,
        setCommentText: updateCommentModel.currentDraftChanged,
        handleSave: updateCommentModel.updateCommentInitiated,

        deleteModalId: deleteCommentModel.$deleteCommentModalId,
        isDeleting: deleteCommentModel.$isDeleting,
        handleDelete: deleteCommentModel.deleteCommentInitiated,
        handleDeleteClick: deleteCommentModel.deleteCommentModalOpened,
        handleCancelDelete: deleteCommentModel.deleteCommentModalClosed,
    });

    const commentInputScroll = useTaskInputScroll('editingComment');

    const isEditing = draft !== null && draft.id === comment.id;

    const commentText = isEditing ? draft.text : comment.text;

    const deleteModalOpen = deleteModalId === comment.id;

    const isCommentEmpty = countVisibleCharacters(commentText).trim().length === 0;

    const handleConfirmDelete = () => {
        if (deleteModalId !== null) {
            handleDelete({ id: deleteModalId });
        }
    };

    const handleTextEditorKeyDown = composeHotKeys(multiPlatformSpecialEnter(handleSave));

    return (
        <StyledCommentCard>
            <UserContainer>
                <AvatarSwitcher avatar={comment.author.avatarUrl} author={comment.author.name} />
                <AuthorInfo>
                    <AuthorName>{comment.author.name}</AuthorName>
                </AuthorInfo>
                <TimeContainer>
                    <CommentDate>
                        {formatDateTime(ISODateTimeToDateIso.to(comment.datetime))}
                    </CommentDate>
                </TimeContainer>
            </UserContainer>
            <CommentContentContainer>
                {isEditing ? (
                    <>
                        <TextEditorPlaceholder>
                            <TextEditor
                                className={styles.content}
                                value={commentText}
                                ref={commentInputScroll?.targetRef}
                                onFocus={commentInputScroll?.scrollIntoView}
                                onChange={setCommentText}
                                placeholder="Комментарий"
                                handleKeyDown={handleTextEditorKeyDown}
                            />
                        </TextEditorPlaceholder>
                        <EditActions>
                            <Button onClick={handleCancel} disabled={isSaving}>
                                Отмена
                            </Button>
                            <Button onClick={handleSave} disabled={isSaving || isCommentEmpty}>
                                {isSaving ? <Spinner /> : 'Сохранить'}
                            </Button>
                        </EditActions>
                    </>
                ) : (
                    <>
                        <CommentText className={styles.content}>
                            <TypographyStylesProvider>
                                <CommentContent data={comment} />
                            </TypographyStylesProvider>
                        </CommentText>
                        <ActionButtons>
                            {canEdit ? (
                                <ActionButton onClick={() => handleEditStart(comment)}>
                                    <EditIcon />
                                </ActionButton>
                            ) : null}
                            {canDelete ? (
                                <ActionButton
                                    onClick={() => {
                                        handleDeleteClick(comment.id);
                                    }}
                                >
                                    <DeleteIcon />
                                </ActionButton>
                            ) : null}
                        </ActionButtons>
                    </>
                )}
                {/* {comment.attachments && comment.attachments.length > 0 && (
          <AttachmentsList>
            {comment.attachments.map((attachment) => (
              <AttachmentItem key={attachment.id}>
                <img src={`/assets/icons/${attachment.type}.svg`} alt={attachment.name} />
                <span>{attachment.name}</span>
              </AttachmentItem>
            ))}
          </AttachmentsList>
        )} */}
            </CommentContentContainer>
            <ConfirmModal
                isOpen={deleteModalOpen}
                isLoading={isDeleting}
                onConfirm={handleConfirmDelete}
                onCancel={handleCancelDelete}
                message="Вы действительно хотите удалить комментарий?"
            />
        </StyledCommentCard>
    );
};
