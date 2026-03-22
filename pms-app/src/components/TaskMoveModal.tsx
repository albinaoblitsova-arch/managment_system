import type { ChangeEvent, FC, KeyboardEvent } from 'react';
import { useCallback } from 'react';

import { Button, Modal } from '@mantine/core';

import { useUnit } from 'effector-react';

import { styled } from 'styled-components';

import type { TaskMoveToOtherProjectModel } from '~/store/task-actions/task-move-to-other-project';

import { taskModalStyles } from '~/styles/shared';

import { SkeletonTask, SkeletonTaskList } from './Project/List/TaskGroupSkeleton';
import {
    SearchButton,
    SearchForm,
    SearchInputWrapper,
    Separator,
    StyledTextInput,
} from './SearchModal/SearchModal';

import EnterIcon from '~/assets/icons/enter.svg?react';
import ListIcon from '~/assets/icons/list.svg?react';

type TaskMoveModalProps = {
    model: TaskMoveToOtherProjectModel;
};

export const TaskMoveModal: FC<TaskMoveModalProps> = ({ model }) => {
    const { projectsSearchModel } = model;

    const {
        projects,
        search,
        selectedProject,
        isLoading,
        movingTask,
        setSearch,
        setSelectedProject,
        updateTask,
        onClose,
        isOpen,
    } = useUnit({
        projects: projectsSearchModel.$projects,
        search: projectsSearchModel.projectSearchField.$value,
        selectedProject: projectsSearchModel.$selectedProject,
        isLoading: projectsSearchModel.$isProjectsLoading,

        updateTask: model.taskMoveConfirmed,
        movingTask: model.$movingTask,
        isOpen: model.$isTaskMovingInProgress,

        setSearch: projectsSearchModel.projectSearchField.change,
        setSelectedProject: projectsSearchModel.projectSelected,

        onClose: model.movingProcessFinished,
    });

    const isConfirmModalOpen = selectedProject !== null;
    const closeConfirmModal = () => setSelectedProject(null);

    const handleKeyDown = useCallback(
        (event: KeyboardEvent<HTMLInputElement>) => {
            if (event.key === 'Enter') {
                event.preventDefault();
                setSearch(search);
            }
        },
        [search, setSearch],
    );

    const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { value } = event.target;
        setSearch(value);
    };

    const handleProjectClick = (projectId: string) => {
        setSelectedProject(projectId);
    };

    return (
        <>
            <Modal
                opened={isOpen}
                onClose={onClose}
                size="lg"
                trapFocus={false}
                title="Переместить задачу"
                styles={taskModalStyles}
            >
                <Modal.Body>
                    <Description>
                        Сделать задачу <TaskName>{movingTask?.taskName}</TaskName> частью другого
                        листа
                    </Description>
                    <SearchInputWrapper>
                        <SearchForm>
                            <StyledTextInput
                                autoFocus
                                placeholder="Название листа"
                                value={search}
                                onChange={handleInputChange}
                                onKeyDown={handleKeyDown}
                            />
                            <SearchButton
                                rightSection={<EnterIcon />}
                                onClick={() => setSearch(search)}
                            >
                                Найти
                            </SearchButton>
                        </SearchForm>
                    </SearchInputWrapper>
                    <Separator />

                    <ResultsContainer>
                        {isLoading ? (
                            <SkeletonTaskList>
                                <SkeletonTask />
                                <SkeletonTask />
                                <SkeletonTask />
                            </SkeletonTaskList>
                        ) : projects.length > 0 ? (
                            <>
                                <SearchResultTitle>Листы проектов</SearchResultTitle>
                                <ProjectsList>
                                    {projects.map(project => (
                                        <ProjectItem key={project.id}>
                                            {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions,jsx-a11y/click-events-have-key-events */}
                                            <div
                                                onClick={() => {
                                                    handleProjectClick(project.id);
                                                }}
                                            >
                                                <ListIcon />
                                                <span>{project.name}</span>
                                            </div>
                                            {project.space ? (
                                                <SpaceName>в {project.space.name}</SpaceName>
                                            ) : null}
                                        </ProjectItem>
                                    ))}
                                </ProjectsList>
                            </>
                        ) : (
                            <NoResultsWrapper>
                                <NoResultsTitle>Ничего не найдено</NoResultsTitle>
                                <NoResultsHint>
                                    Проверьте правильность введенного запроса и повторите попытку
                                </NoResultsHint>
                            </NoResultsWrapper>
                        )}
                    </ResultsContainer>
                </Modal.Body>
            </Modal>

            <Modal
                opened={isConfirmModalOpen}
                onClose={closeConfirmModal}
                size="lg"
                title="Все правильно?"
                styles={taskModalStyles}
            >
                <Modal.Body>
                    <p>
                        Вы хотите переместить задачу <TaskName>{movingTask?.taskName}</TaskName> в
                        список <TaskName>{selectedProject?.name}</TaskName>. Все&nbsp;нормально?))
                    </p>
                    <ConfirmButtons>
                        <Button
                            flex={1}
                            variant="default"
                            onClick={closeConfirmModal}
                            disabled={false}
                        >
                            Не да
                        </Button>
                        <Button flex={1} onClick={updateTask} loading={false}>
                            Да
                        </Button>
                    </ConfirmButtons>
                </Modal.Body>
            </Modal>
        </>
    );
};

const Description = styled.p`
    font-size: 14px;
    line-height: 16px;
    color: #212529;
`;

const TaskName = styled.span`
    border-bottom: 1px dashed #adb5bd;
`;

const ResultsContainer = styled.div`
    display: flex;
    flex-direction: column;
    margin-top: 16px;
`;

const SearchResultTitle = styled.p`
    font-family: Inter, sans-serif;
    font-size: 12px;
    line-height: 14px;
    color: #adb5bd;
    margin: 0 0 8px;
`;

const ProjectsList = styled.ul`
    list-style-type: none;
    padding: 0;
    margin: 0;
`;

const ProjectItem = styled.li`
    font-size: 14px;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 8px;

    > div {
        display: flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;

        &:hover {
            text-decoration: underline;
        }
    }

    svg {
        width: 16px;
        height: 16px;
        color: #666666;
    }
`;

const SpaceName = styled.span`
    margin-left: 6px;
    font-size: 14px;
    color: gray;
`;

const NoResultsWrapper = styled.div`
    display: flex;
    flex-direction: column;
`;

const NoResultsTitle = styled.h3`
    font-size: 16px;
    padding: 24px 0 8px;
    font-weight: 600;
    line-height: 16px;
    margin: 0;
    color: #000000;
`;

const NoResultsHint = styled.p`
    font-size: 12px;
    color: #868e96;
    font-weight: 400;
    line-height: 14px;
`;

const ConfirmButtons = styled.div`
    display: flex;
    justify-content: space-between;
    gap: 12px;
    margin-top: 24px;
`;
