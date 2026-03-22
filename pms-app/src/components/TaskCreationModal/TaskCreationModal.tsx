import type { FC } from 'react';
import { useState } from 'react';

import { Modal, Select } from '@mantine/core';

import { useUnit } from 'effector-react';

import { styled } from 'styled-components';

import { $projectListType } from '~/store/project/info';
import { $isModalOpen, modalClosed, projectSearchModel } from '~/store/shared/task-creation-modal';

import { ListType } from '~/types/project/ListType';

import { SharedControlStyles } from '~/components/shared/SharedControlStyles';
import { CommonTaskCreationForm } from '~/components/TaskCreationModal/CommonTaskCreationForm';
import { ProjectSelect } from '~/components/TaskCreationModal/ProjectSelect';
import { VacationTaskCreationForm } from '~/components/TaskCreationModal/VacationTaskCreationForm';

enum VacationVariants {
    Vacation = 'Vacation',
    DayOff = 'Day off',
}

export const TaskCreationModal: FC = () => {
    const {
        isModalOpen,
        onClose,

        projectListType,
    } = useUnit({
        isModalOpen: $isModalOpen,
        onClose: modalClosed,

        projectListType: $projectListType,
    });

    const [vacationVariant, setVacationVariant] = useState(VacationVariants.Vacation);

    if (!isModalOpen) return null;

    const isVacationForm =
        projectListType === ListType.Vacation && vacationVariant === VacationVariants.Vacation;

    return (
        <Modal
            opened={isModalOpen}
            onClose={onClose}
            size="lg"
            styles={{
                header: {
                    paddingLeft: '24px',
                    paddingRight: '24px',
                    paddingTop: '12px',
                },
                body: {
                    paddingTop: '0px',
                    paddingLeft: '24px',
                    paddingRight: '24px',
                },
            }}
        >
            <ModalContent>
                <Header>
                    {projectListType === ListType.Vacation && (
                        <Select
                            required
                            allowDeselect={false}
                            data={Object.values(VacationVariants)}
                            value={vacationVariant}
                            defaultValue={VacationVariants.Vacation}
                            onChange={value => {
                                if (
                                    Object.values(VacationVariants).includes(
                                        value as VacationVariants,
                                    )
                                ) {
                                    setVacationVariant(value as VacationVariants);
                                }
                            }}
                            styles={{
                                input: {
                                    ...SharedControlStyles,
                                },
                            }}
                        />
                    )}
                    {projectListType === ListType.Project && (
                        <ProjectSelect model={projectSearchModel} />
                    )}
                </Header>
                {isVacationForm ? <VacationTaskCreationForm /> : <CommonTaskCreationForm />}
            </ModalContent>
        </Modal>
    );
};

const ModalContent = styled.div`
    display: flex;
    flex-direction: column;
    gap: 16px;
`;

const Header = styled.header`
    display: flex;
    align-items: center;
    gap: 12px;
`;

export const ActionRow = styled.div`
    display: flex;
    align-items: center;
    gap: 12px;
    flex-wrap: wrap;
`;

export const BottomActions = styled.div`
    border-top: 1px solid #dee2e6;
    padding-top: 28px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 16px;
`;

export const TextEditorContainer = styled.div`
    border-radius: 0.25rem;
    border: 1px solid #dee2e6;
    font-size: 14px;
    font-family: var(--input-font-family, var(--mantine-font-family)), serif;

    .ProseMirror {
        padding: 10px 12px;
    }
`;
