import type { FC } from 'react';
import { useEffect } from 'react';

import { Button, Switch, Textarea, TextInput } from '@mantine/core';

import { useUnit } from 'effector-react';

import { Controller, useForm } from 'react-hook-form';

import { $careTaskSubmitPending, careTaskSubmit } from '~/store/care-task';

import { careTaskMutation } from '~/api/care-task';

import { colors } from '~/styles/palette';

import styles from './CareTaskForm.module.scss';

type CareTaskFormFields = Readonly<{
    title: string;
    description?: string;
    isAnonymous: boolean;
}>;

export const CareTaskForm: FC = () => {
    const {
        control,
        handleSubmit,
        formState: { errors },
        reset,
    } = useForm<CareTaskFormFields>({
        defaultValues: {
            title: '',
            description: '',
            isAnonymous: false,
        },
        mode: 'onChange',
    });

    const [isLoading, submit] = useUnit([$careTaskSubmitPending, careTaskSubmit]);

    const onSubmit = (data: CareTaskFormFields) => {
        submit(data);
    };

    useEffect(() => {
        const unsubscribeReset = careTaskMutation.finished.success.watch(() => {
            reset();
        });

        return () => {
            unsubscribeReset();
        };
    }, [reset]);

    return (
        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
            <Controller
                render={({ field }) => (
                    <TextInput
                        {...field}
                        label="Название запроса (если&nbsp;нужно,&nbsp;укажите&nbsp;ваш&nbsp;тег)"
                        placeholder="Ваш запрос"
                        size="md"
                        error={errors.title?.message}
                        withAsterisk
                        disabled={isLoading}
                        classNames={{
                            label: styles.label,
                            root: styles.textInput,
                            input: styles.input,
                        }}
                    />
                )}
                name="title"
                control={control}
                rules={{
                    required: 'Обязательное поле',
                    maxLength: { value: 250, message: 'Не больше 250 символов' },
                }}
            />

            <Controller
                render={({ field }) => (
                    <Textarea
                        {...field}
                        label="Опишите запрос подробнее"
                        placeholder="Описание"
                        size="md"
                        disabled={isLoading}
                        classNames={{
                            label: styles.label,
                            root: styles.textArea,
                            input: styles.textAreaInput,
                        }}
                    />
                )}
                name="description"
                control={control}
            />

            <Controller
                render={({ field }) => (
                    <Switch
                        checked={field.value}
                        onChange={event => {
                            field.onChange(event.target.checked);
                        }}
                        name={field.name}
                        ref={field.ref}
                        label="Отправить анонимно"
                        color="#4C6EF5"
                        disabled={isLoading}
                        classNames={{
                            label: styles.switchLabel,
                            root: styles.textInput,
                        }}
                    />
                )}
                name="isAnonymous"
                control={control}
            />

            <Button
                type="submit"
                color={colors.indigo}
                loading={isLoading}
                classNames={{ label: styles.submit }}
            >
                Отправить
            </Button>
        </form>
    );
};
