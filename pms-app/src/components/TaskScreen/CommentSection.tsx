import type { ChangeEvent, FC } from 'react';
import { useRef } from 'react';

import { useGate, useUnit } from 'effector-react';

import { keyframes, styled } from 'styled-components';

import { taskDetailsModel } from '~/store/task-details';

import { countVisibleCharacters } from '~/utils/html';
import { multiPlatformSpecialEnter } from '~/utils/keyboard';

import { useTaskInputScroll } from '~/pages/TaskPage/use-inputs-scroll';

import SendIcon from '~/assets/icons/send.svg?react';

import { TextEditor, type TextEditorRef } from '../shared/TextEditor/TextEditor';

const { addCommentModel } = taskDetailsModel.actions.manageComments;

export const CommentSection: FC = () => {
    const { commentText, setCommentText, isSending, sendComment, attachments, setAttachments } =
        useUnit({
            currentTask: taskDetailsModel.$currentTask,
            commentText: addCommentModel.newCommentField.$value,
            setCommentText: addCommentModel.newCommentField.change,
            isSending: addCommentModel.$isAdding,
            sendComment: addCommentModel.addCommentInitiated,

            attachments: addCommentModel.newCommentAttachments.$kv,
            setAttachments: addCommentModel.newCommentAttachments.set,
        });
    const fileInputRef = useRef<HTMLInputElement>(null);
    const textEditorRef = useRef<TextEditorRef>(null);

    const scrollModel = useTaskInputScroll('newComment');

    useGate(addCommentModel.NewCommentFieldGate, {
        clearContent: textEditorRef.current?.clearContent,
    });

    const handleTextChange = (value: string) => {
        const visibleText = countVisibleCharacters(value);
        if (visibleText.length <= 10000) {
            setCommentText(value);
        }
    };

    const isCommentEmpty = () => countVisibleCharacters(commentText).trim().length === 0;

    const handleSendComment = () => {
        if ((!isCommentEmpty() || attachments.length > 0) && !isSending) sendComment();
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { files } = event.target;
        if (files) {
            const newAttachments = Array.from(files).map(file => ({
                id: Date.now().toString(),
                name: file.name,
                type: file.type,
                url: URL.createObjectURL(file),
            }));
            setAttachments([...attachments, ...newAttachments]);
        }
    };

    const handleTextEditorKeyDown = multiPlatformSpecialEnter(handleSendComment);

    return (
        <StyledCommentSection>
            <StyledCommentInput>
                <TextEditorWrapper>
                    <TextEditor
                        ref={scrollModel?.targetRef}
                        onFocus={scrollModel?.scrollIntoView}
                        textEditorRef={textEditorRef}
                        value={commentText}
                        onChange={handleTextChange}
                        placeholder="Комментарий"
                        handleKeyDown={handleTextEditorKeyDown}
                    />
                </TextEditorWrapper>
                {/* {attachments.length > 0 && (
          <AttachmentsList>
            {attachments.map((attachment) => (
              <AttachmentItem key={attachment.id}>
                <img src={`/assets/icons/${attachment.type}.svg`} alt={attachment.name} />
                <span>{attachment.name}</span>
              </AttachmentItem>
            ))}
          </AttachmentsList>
        )} */}
                <ButtonsWrapper>
                    <input
                        type="file"
                        ref={fileInputRef}
                        style={{ display: 'none' }}
                        onChange={handleFileChange}
                        multiple
                    />
                    <SendButton
                        onClick={handleSendComment}
                        disabled={(isCommentEmpty() && attachments.length === 0) || isSending}
                    >
                        {isSending ? (
                            <LoaderWrapper>
                                <Loader />
                            </LoaderWrapper>
                        ) : (
                            <SendIcon color="#fff" />
                        )}
                    </SendButton>
                </ButtonsWrapper>
            </StyledCommentInput>
        </StyledCommentSection>
    );
};

const StyledCommentSection = styled.div`
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 0 16px 16px;

    @media (width <= 991px) {
        max-width: 100%;
    }
`;

const StyledCommentInput = styled.div`
    border-radius: 4px;
    background-color: #ffffff;
    display: flex;
    flex-direction: row;
    overflow: hidden;
    padding: 12px 16px;
    border: 1px solid #e9ecef;
    gap: 8px;
    width: 100%;

    @media (width <= 991px) {
        max-width: 100%;
    }
`;

// const CharCounter = styled.div`
//     font-size: 12px;
//     color: #868e96;
//     text-align: right;
//     margin-top: 4px;
// `;

const ButtonsWrapper = styled.div`
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    align-self: self-end;
`;

const SendButton = styled.button<{ disabled: boolean }>`
    border-radius: 8px;
    background-color: ${props => (props.disabled ? '#E9ECEF' : '#868E96')};
    display: flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border: none;
    cursor: ${props => (props.disabled ? 'default' : 'pointer')};
`;

const LoaderWrapper = styled.div`
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
`;

const spin = keyframes`
    from {
        transform: rotate(0deg);
    }

    to {
        transform: rotate(360deg);
    }
`;

const Loader = styled.div`
    border: 2px solid #f3f3f3;
    border-top: 2px solid #3498db;
    border-radius: 50%;
    width: 20px;
    height: 20px;
    animation: ${spin} 1s linear infinite;
`;

const TextEditorWrapper = styled.div`
    flex-grow: 1;
    min-width: 0;
`;
