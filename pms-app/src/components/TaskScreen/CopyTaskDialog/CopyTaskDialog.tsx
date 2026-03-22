import type { FC } from 'react';

import { Button, Modal, Switch, TextInput } from '@mantine/core';

import { useUnit } from 'effector-react';

import { Controller, useForm } from 'react-hook-form';

import type { CopyTaskPayload, TaskCopyModel } from '~/store/task-actions/task-copy';

import styles from './CopyTaskDialog.module.scss';

type CopyTaskDialogProps = Readonly<{
    copyTaskModel: TaskCopyModel;
}>;

export const CopyTaskDialog: FC<CopyTaskDialogProps> = props => {
    const { copyTaskModel } = props;

    const { isLoading, copyTask, isOpen, close } = useUnit({
        isLoading: copyTaskModel.$pending,
        copyTask: copyTaskModel.taskCopyConfirmed,
        isOpen: copyTaskModel.$isTaskCopyingInProgress,
        close: copyTaskModel.copyingProcessFinished,
    });

    const { control, handleSubmit } = useForm<CopyTaskPayload>({
        defaultValues: {
            new_name: '',
            copy_assignees: false,
            copy_comments: false,
            copy_dates: false,
            copy_estimate: false,
            copy_subtasks: false,
            copy_custom_fields: false,
        },
    });

    const onSubmit = (data: CopyTaskPayload) => {
        copyTask({ ...data, new_name: data.new_name === '' ? undefined : data.new_name });
    };

    return (
        <Modal opened={isOpen} onClose={close} title="Копирование задачи" size="lg">
            <Modal.Body>
                <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
                    <Controller
                        name="new_name"
                        control={control}
                        render={({ field }) => (
                            <TextInput
                                {...field}
                                label="Новое название задачи"
                                placeholder="Название"
                                size="md"
                                disabled={isLoading}
                                className={styles.input}
                            />
                        )}
                    />
                    <Controller
                        name="copy_assignees"
                        control={control}
                        render={({ field }) => (
                            <Switch
                                checked={field.value}
                                onChange={event => {
                                    field.onChange(event.target.checked);
                                }}
                                name={field.name}
                                ref={field.ref}
                                label="Копировать исполнителей?"
                                disabled={isLoading}
                                size="md"
                            />
                        )}
                    />
                    <Controller
                        name="copy_comments"
                        control={control}
                        render={({ field }) => (
                            <Switch
                                checked={field.value}
                                onChange={event => {
                                    field.onChange(event.target.checked);
                                }}
                                name={field.name}
                                ref={field.ref}
                                label="Копировать комментарии?"
                                disabled={isLoading}
                                size="md"
                            />
                        )}
                    />
                    <Controller
                        name="copy_dates"
                        control={control}
                        render={({ field }) => (
                            <Switch
                                checked={field.value}
                                onChange={event => {
                                    field.onChange(event.target.checked);
                                }}
                                name={field.name}
                                ref={field.ref}
                                label="Копировать даты?"
                                disabled={isLoading}
                                size="md"
                            />
                        )}
                    />
                    <Controller
                        name="copy_estimate"
                        control={control}
                        render={({ field }) => (
                            <Switch
                                checked={field.value}
                                onChange={event => {
                                    field.onChange(event.target.checked);
                                }}
                                name={field.name}
                                ref={field.ref}
                                label="Копировать эстимейт?"
                                disabled={isLoading}
                                size="md"
                            />
                        )}
                    />
                    <Controller
                        name="copy_subtasks"
                        control={control}
                        render={({ field }) => (
                            <Switch
                                checked={field.value}
                                onChange={event => {
                                    field.onChange(event.target.checked);
                                }}
                                name={field.name}
                                ref={field.ref}
                                label="Копировать подзадачи?"
                                disabled={isLoading}
                                size="md"
                            />
                        )}
                    />
                    <Controller
                        name="copy_custom_fields"
                        control={control}
                        render={({ field }) => (
                            <Switch
                                checked={field.value}
                                onChange={event => {
                                    field.onChange(event.target.checked);
                                }}
                                name={field.name}
                                ref={field.ref}
                                label="Копировать дополнительные поля?"
                                disabled={isLoading}
                                size="md"
                            />
                        )}
                    />
                    <Button type="submit" disabled={isLoading} className={styles.button}>
                        Скопировать
                    </Button>
                </form>
            </Modal.Body>
        </Modal>
    );
};
