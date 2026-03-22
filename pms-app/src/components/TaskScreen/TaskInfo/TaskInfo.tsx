import { type FC, useState } from 'react';

import { useStoreMap, useUnit } from 'effector-react';

import { flow } from 'fp-ts/function';

import { styled } from 'styled-components';

import { taskDetailsModel } from '~/store/task-details';

import { TaskType } from '~/types/task/TaskType';

import { getNullableTaskFields } from '~/utils/taskUtils';

import { useTaskInputScroll } from '~/pages/TaskPage/use-inputs-scroll';

import { VacationValidationErrors } from '~/components/TaskScreen/VacationValidationErrors/VacationValidationErrors';

import { ProjectPageProvider } from '~/providers/ProjectPageProvider';

import styles from './task-info.module.scss';

import { TextEditor } from '../../shared/TextEditor/TextEditor';
import { EditableHeading } from '../EditableHeading';
import { TaskNavigation } from '../TaskNavigation';
import { TaskProperties } from '../TaskProperties';
// import { Attachments } from './Attachments';
import { TaskTabs } from '../TaskTabs';

const updateDescriptionModel = taskDetailsModel.actions.updateDescription;

export const TaskInfo: FC = () => {
    const { isUpdating, onDescriptionChange, onDescriptionSubmit } = useUnit({
        isUpdating: taskDetailsModel.$isUpdating,
        onDescriptionChange: updateDescriptionModel.updateInitiated,
        onDescriptionSubmit: updateDescriptionModel.immediateUpdateInitiated,
    });

    const { initialDescription, validationErrors, type } = useStoreMap(
        taskDetailsModel.$currentTask,
        flow(getNullableTaskFields(['description', 'validationErrors', 'type']), task => ({
            initialDescription: task?.description ?? '',
            validationErrors: task?.validationErrors ?? [],
            type: task?.type ?? TaskType.Regular,
        })),
    );

    const descriptionInputScroll = useTaskInputScroll('description');

    const [description, setDescription] = useState(initialDescription);

    const validationErrorsTitle =
        validationErrors.length > 1
            ? 'Нарушены ограничения отпуска:'
            : 'Нарушено ограничение отпуска:';

    return (
        <StyledTaskInfo>
            <TaskNavigation />
            <EditableHeading placeholder="Введите название задачи" />
            <TaskProperties />
            {type === TaskType.Vacation && validationErrors.length > 0 && (
                <VacationValidationErrors
                    validationErrorsTitle={validationErrorsTitle}
                    validationErrors={validationErrors}
                    className={styles.validationErrors}
                />
            )}
            <TextEditor
                value={description}
                onBlur={onDescriptionSubmit}
                onChange={onDescriptionChange}
                placeholder="Описание задачи"
                onFocus={descriptionInputScroll?.scrollIntoView}
                ref={descriptionInputScroll?.targetRef}
                className={styles.description}
                onBeforeCreate={() => {
                    setDescription(initialDescription);
                }}
            />
            <ProjectPageProvider>
                <TaskTabs />
            </ProjectPageProvider>
            {/* <Attachments /> */}
            {isUpdating ? <UpdatingIndicator>Обновление...</UpdatingIndicator> : null}
        </StyledTaskInfo>
    );
};

const StyledTaskInfo = styled.div`
    container-type: inline-size;
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    padding-inline: 32px;
    padding-bottom: 8px;
    position: relative;

    @container (width < 50em) {
        padding-inline: 1em;
    }
`;

const UpdatingIndicator = styled.div`
    position: absolute;
    top: 10px;
    right: 10px;
    background-color: rgb(0 0 0 / 70%);
    color: white;
    padding: 5px 10px;
    border-radius: 5px;
    font-size: 14px;
`;
