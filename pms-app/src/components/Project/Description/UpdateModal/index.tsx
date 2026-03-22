import type { FC, FormEventHandler } from 'react';

import { Button, Divider, Modal } from '@mantine/core';

import { useUnit } from 'effector-react';

import { Link } from 'react-router-dom';

import { projectDescription } from '~/store/project';

import { multiPlatformSpecialEnter } from '~/utils/keyboard';

import { getProjectRoute } from '~/router/lib';

import { UpdateModalResetButton } from '~/components/Project/Description/UpdateModal/UpdateModalResetButton';
import { TextEditor } from '~/components/shared/TextEditor/TextEditor';

import styles from './update-project-description-modal.module.scss';

const viewModel = {
    isOpen: projectDescription.modal.$isOpen,
    isUpdating: projectDescription.$isUpdating,
    payload: projectDescription.modal.$payload,
    onCloseDelay: projectDescription.modal.delayClose,
    onClose: projectDescription.modal.close,
    onChange: projectDescription.changed,
    onSubmit: projectDescription.updateSubmitted,
    onClear: projectDescription.cleared,
};

const title = 'Описание списка задач';

const submitLabel = 'Сохранить (⌘ ↵)';

export const UpdateProjectDescriptionModal: FC = () => {
    const { isOpen, isUpdating, payload, onCloseDelay, onClose, onChange, onSubmit, onClear } =
        useUnit(viewModel);

    const handleChange = (value: string, isEmpty: boolean) => {
        if (isEmpty) {
            onChange('');
        } else {
            onChange(value);
        }
    };

    const handleSubmit: FormEventHandler = event => {
        event.preventDefault();
        onSubmit();
    };

    const handleReset: FormEventHandler = event => {
        event.preventDefault();
        onClear();
    };

    const handleTextEditorKeyDown = multiPlatformSpecialEnter(handleSubmit, false);

    const sharedButtonProps = {
        size: 'sm',
        disabled: isUpdating,
    };

    return (
        <Modal
            opened={isOpen}
            onClose={onCloseDelay}
            onExitTransitionEnd={onClose}
            title={title}
            classNames={{
                close: styles.close,
                header: styles.header,
                title: styles.title,
                body: styles.body,
            }}
            size="lg"
            centered
        >
            {payload !== null && (
                <>
                    <nav className={styles.navigation}>
                        для&nbsp;
                        <Link
                            className={styles.link}
                            to={getProjectRoute(payload.id)}
                            onClick={onCloseDelay}
                        >
                            {payload.name}
                        </Link>
                    </nav>
                    <form className={styles.form} onSubmit={handleSubmit} onReset={handleReset}>
                        <TextEditor
                            className={styles.editor}
                            value={payload.description ?? ''}
                            onChange={handleChange}
                            handleKeyDown={handleTextEditorKeyDown}
                        />
                        <Divider className={styles.divider} />
                        <UpdateModalResetButton className={styles.reset} {...sharedButtonProps} />
                        <Button className={styles.submit} type="submit" {...sharedButtonProps}>
                            {submitLabel}
                        </Button>
                    </form>
                </>
            )}
        </Modal>
    );
};
