import type { ChangeEvent, FC, KeyboardEvent } from 'react';
import { useEffect, useRef } from 'react';

import { mergeRefs } from '@mantine/hooks';

import { useStoreMap, useUnit } from 'effector-react';

import { styled } from 'styled-components';

import { taskDetailsModel } from '~/store/task-details';

import { TaskType } from '~/types/task/TaskType';

import { useTaskInputScroll } from '~/pages/TaskPage/use-inputs-scroll';

type EditableHeadingProps = {
    placeholder: string;
};

const model = taskDetailsModel.actions.updateName.task;

export const EditableHeading: FC<EditableHeadingProps> = ({ placeholder }) => {
    const inputRef = useRef<HTMLInputElement>(null);

    const { isEditing, handleHeadingEditStart, handleHeadingEditEnd, handleTaskNameChange, name } =
        useUnit({
            name: model.$draft,
            isEditing: model.$isEditing,

            handleHeadingEditStart: model.startEditing,

            handleTaskNameChange: model.draftUpdated,
            handleHeadingEditEnd: model.draftUpdateSubmitted,
        });
    const taskType = useStoreMap(
        taskDetailsModel.$currentTask,
        task => task?.type ?? TaskType.Regular,
    );

    const titleInputScroll = useTaskInputScroll('title');

    useEffect(() => {
        if (inputRef.current === null) return;

        if (isEditing) {
            inputRef.current.focus();
        } else {
            inputRef.current.blur();
        }
    }, [isEditing]);

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        handleTaskNameChange(e.target.value);
    };

    const handleInputBlur = () => {
        handleHeadingEditEnd();
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            handleHeadingEditEnd();
        }
    };

    return (
        <HeadingWrapper onClick={handleHeadingEditStart}>
            {isEditing ? (
                <HeadingInput
                    ref={mergeRefs(inputRef, titleInputScroll?.targetRef)}
                    type="text"
                    value={name}
                    onChange={handleInputChange}
                    onBlur={handleInputBlur}
                    onFocus={titleInputScroll?.scrollIntoView}
                    onKeyDown={handleKeyDown}
                    disabled={taskType === TaskType.Vacation}
                />
            ) : (
                <Heading $isEmpty={!name.trim()}>{name.trim() || placeholder}</Heading>
            )}
        </HeadingWrapper>
    );
};

const HeadingWrapper = styled.div`
    margin-top: 24px;
    margin-bottom: 32px;
    cursor: text;
`;

const HeadingInput = styled.input`
    width: 100%;
    font-size: 24px;
    font-weight: 600;
    color: #000000;
    border: none;
    background-color: transparent;
    padding: 0;

    &:focus {
        outline: none;
    }
`;

const Heading = styled.h1<{ $isEmpty: boolean }>`
    font-size: 24px;
    font-weight: 600;
    color: ${props => (props.$isEmpty ? '#ADB5BD' : '#000')};
    margin: 0;
    padding: 0;
`;
