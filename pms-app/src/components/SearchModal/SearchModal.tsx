import type { ChangeEvent, FC } from 'react';

import type { ButtonProps } from '@mantine/core';
import { Avatar, Button, Modal, Text, TextInput, UnstyledButton } from '@mantine/core';

import { useUnit } from 'effector-react';

import { Link, useLocation } from 'react-router-dom';
import { styled } from 'styled-components';

import { $isPraysEnabled } from '~/store/search/commands';
import {
    $isSearchHasInitialStatus,
    $isSearchModalOpened,
    $isSearchPending,
    $projectsSearchResults,
    $searchTerm,
    $tasksSearchResults,
    $usersSearchResults,
    searchInitiated,
    searchModalClosed,
    searchTermChanged,
} from '~/store/search/model';

import { enter } from '~/utils/keyboard';
import { getUserRouteFromLocation } from '~/utils/taskUtils';

import { media } from '~/styles/media';

import { SearchTaskItem } from './SearchTaskItem';

import styles from './SearchModal.module.scss';

import EnterIcon from '~/assets/icons/enter.svg?react';
import ListIcon from '~/assets/icons/list.svg?react';

import { SkeletonTask, SkeletonTaskList } from '../Project/List/TaskGroupSkeleton';

const prays = Array(20)
    .fill('🙏')
    .map((item: string, index) => ({
        key: index,
        item,
    }));

export const SearchModal: FC = () => {
    const {
        isOpen,
        onClose,
        searchTerm,
        onSearchTermChange,
        onSearch,
        tasks,
        projects,
        users,
        isSearchPending,
        isSearchHasInitialStatus,
        showPrays,
    } = useUnit({
        isOpen: $isSearchModalOpened,
        onClose: searchModalClosed,
        searchTerm: $searchTerm,
        onSearchTermChange: searchTermChanged,
        onSearch: searchInitiated,
        tasks: $tasksSearchResults,
        projects: $projectsSearchResults,
        users: $usersSearchResults,
        isSearchPending: $isSearchPending,
        isSearchHasInitialStatus: $isSearchHasInitialStatus,
        showPrays: $isPraysEnabled,
    });

    const location = useLocation();

    const handleKeyDown = enter(onSearch);

    const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { value } = event.target;
        onSearchTermChange(value);
    };

    const hasProjects = projects.length > 0;
    const hasUsers = users.length > 0;
    const hasTasks = tasks !== null && tasks.length > 0;
    const hasResults = hasProjects || hasTasks || hasUsers;
    const hasResultsLabel = isSearchPending || hasResults || showPrays;
    const showResults = !isSearchHasInitialStatus || showPrays;

    return (
        <Modal opened={isOpen} onClose={onClose} size="lg" trapFocus={false}>
            <ModalContent>
                <SearchInputWrapper>
                    <SearchForm>
                        <StyledTextInput
                            autoFocus
                            placeholder="Название проекта или задачи"
                            value={searchTerm}
                            onChange={handleInputChange}
                            onKeyDown={handleKeyDown}
                        />
                        <SearchButton rightSection={<EnterIcon />} onClick={onSearch}>
                            Найти
                        </SearchButton>
                    </SearchForm>
                </SearchInputWrapper>
                {showResults ? (
                    <ResultsContainer>
                        <Separator />
                        {hasResultsLabel ? (
                            <ResultsTitle>Результаты поиска</ResultsTitle>
                        ) : (
                            <NoResultsWrapper>
                                <NoResultsTitle>Ничего не найдено</NoResultsTitle>
                                <NoResultsHint>
                                    Проверьте правильность введенного запроса и повторите попытку
                                </NoResultsHint>
                            </NoResultsWrapper>
                        )}
                        {showPrays ? (
                            <div className={styles.praysContainer}>
                                {prays.map(({ key, item }) => (
                                    <span key={key} className={styles.prayEmoji}>
                                        {item}
                                    </span>
                                ))}
                            </div>
                        ) : null}
                        {!showPrays && (
                            <Results>
                                {isSearchPending ? (
                                    <SkeletonTaskList>
                                        <SkeletonTask />
                                        <SkeletonTask />
                                        <SkeletonTask />
                                    </SkeletonTaskList>
                                ) : (
                                    <>
                                        {hasUsers ? (
                                            <section>
                                                <SearchResultTitle>Пользователи</SearchResultTitle>
                                                <ul className={styles.users}>
                                                    {users.map(user => (
                                                        <li key={user.id} className={styles.user}>
                                                            <UnstyledButton
                                                                component={Link}
                                                                onClick={onClose}
                                                                className={styles.userLink}
                                                                to={getUserRouteFromLocation({
                                                                    location,
                                                                    userId: user.id,
                                                                })}
                                                            >
                                                                <Avatar
                                                                    color="initials"
                                                                    variant="filled"
                                                                    name={user.name}
                                                                    size={24}
                                                                    src={user.avatarUrl}
                                                                />
                                                                <Text>{user.name}</Text>
                                                            </UnstyledButton>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </section>
                                        ) : null}
                                        {hasProjects ? (
                                            <section>
                                                <SearchResultTitle>
                                                    Листы проектов
                                                </SearchResultTitle>
                                                <ProjectsList>
                                                    {projects.map(project => (
                                                        <ProjectItem key={project.id}>
                                                            <ProjectItemLink
                                                                onClick={onClose}
                                                                to={`/projects/${project.id}`}
                                                            >
                                                                <ListIcon />
                                                                <span>{project.name}</span>
                                                            </ProjectItemLink>
                                                            {project.space ? (
                                                                <SpaceName>
                                                                    в {project.space.name}
                                                                </SpaceName>
                                                            ) : null}
                                                        </ProjectItem>
                                                    ))}
                                                </ProjectsList>
                                            </section>
                                        ) : null}
                                        {hasTasks ? (
                                            <section>
                                                <SearchResultTitle>Задачи</SearchResultTitle>
                                                <TasksList>
                                                    {tasks.map(task => (
                                                        <TaskItem key={task.id}>
                                                            <SearchTaskItem task={task} />
                                                        </TaskItem>
                                                    ))}
                                                </TasksList>
                                            </section>
                                        ) : null}
                                    </>
                                )}
                            </Results>
                        )}
                    </ResultsContainer>
                ) : null}
            </ModalContent>
        </Modal>
    );
};

const ModalContent = styled.div`
    display: flex;
    flex-direction: column;
    border-radius: 8px;
    padding: 8px;
`;

export const SearchForm = styled.div`
    display: flex;
    flex-direction: row;
    align-items: center;
    padding: 0;
    gap: 8px;
    width: 100%;
`;

export const StyledTextInput = styled(TextInput)`
    width: 100%;

    .mantine-TextInput-input {
        padding: 10px 12px;
        height: 36px;
        font-family: Inter, sans-serif;
        ${media.noTouchFontSize('14px')}
        line-height: 16px;
        border: 1px solid #dee2e6;
        border-radius: 4px;
        background: #ffffff;

        &::placeholder {
            color: #adb5bd;
        }
    }

    .mantine-TextInput-rightSection {
        display: none; /* Скрываем правую секцию, так как кнопка теперь отдельно */
    }
`;

type SearchButtonProps = {
    onClick?: () => void;
} & ButtonProps;

export const SearchButton = styled(Button)<SearchButtonProps>`
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    padding: 4px 20px 4px 24px;
    gap: 8px;
    height: 36px;
    min-width: 117px;
    background: #4c6ef5;
    border: 1px solid #4c6ef5;
    border-radius: 4px;
    font-family: Roboto, sans-serif;
    font-weight: 600;
    font-size: 14px;
    line-height: 16px;
    color: #ffffff;

    svg {
        width: 24px;
        height: 24px;
    }
`;

const SearchResultTitle = styled.p`
    font-family: Inter, sans-serif;
    font-size: 12px;
    line-height: 14px;
    color: #adb5bd;
    margin: 0 0 8px;
`;

export const SearchInputWrapper = styled.div`
    margin-bottom: 8px;
`;

const ResultsContainer = styled.div`
    display: flex;
    flex-direction: column;
`;

export const Separator = styled.div`
    height: 1px;
    background-color: #e9ecef;
    margin: 24px 0 0;
`;

const ResultsTitle = styled.p`
    font-size: 16px;
    padding: 8px 0;
    font-weight: 600;
    line-height: 16px;
    color: #000000;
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
    font-weight: 400;
    line-height: 14px;
    color: #000000;
`;

const Results = styled.div`
    display: flex;
    flex-direction: column;
    width: 100%;
    gap: 24px;
`;

const ProjectsList = styled.ul`
    list-style-type: none;
    padding: 0;
`;

const ProjectItem = styled.li`
    font-size: 14px;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
    gap: 8px;

    svg {
        width: 16px;
        height: 16px;
        color: #666666;
    }
`;

const ProjectItemLink = styled(Link)`
    cursor: pointer;
    display: flex;
    align-items: center;
    gap: 8px;
    text-decoration: none;
    color: #000000;

    &:hover {
        text-decoration: underline;
    }
`;

const TasksList = styled.ul`
    list-style-type: none;
    padding: 0;
    margin: 0;
`;

const TaskItem = styled.li`
    font-size: 14px;
    gap: 8px;
`;

const SpaceName = styled.span`
    margin-left: 6px;
    font-size: 14px;
    color: gray;
`;
