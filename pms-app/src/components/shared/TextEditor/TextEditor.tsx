import type { KeyboardEvent, RefObject } from 'react';
import { forwardRef, useEffect, useImperativeHandle } from 'react';

import { Tooltip } from '@mantine/core';
import { getTaskListExtension, RichTextEditor, type RichTextEditorLabels } from '@mantine/tiptap';

import { constVoid } from 'fp-ts/function';

import { IconSourceCode } from '@tabler/icons-react';
import TipTapPlaceholder from '@tiptap/extension-placeholder';
import TipTapTaskItem from '@tiptap/extension-task-item';
import TipTapTaskList from '@tiptap/extension-task-list';
import { useEditor } from '@tiptap/react';
import { clsx } from 'clsx';

import { getDefaultExtensions } from '~/utils/@tiptap';
import { composeHotKeys, shiftEnter } from '~/utils/keyboard';

import { ControlledBubbleMenu } from './ControlledBubbleMenu/ControlledBubbleMenu';

import styles from './TextEditor.module.scss';

const labels = {
    boldControlLabel: 'Жирный',
    hrControlLabel: 'Разделитель',
    italicControlLabel: 'Курсив',
    underlineControlLabel: 'Подчеркнуть',
    strikeControlLabel: 'Зачеркнуть',
    clearFormattingControlLabel: 'Очистить',
    linkControlLabel: 'Ссылка',
    unlinkControlLabel: 'Убрать ссылку',
    bulletListControlLabel: 'Список',
    orderedListControlLabel: 'Нумерованный',
    h1ControlLabel: 'Заголовок 1',
    h2ControlLabel: 'Заголовок 2',
    h3ControlLabel: 'Заголовок 3',
    h4ControlLabel: 'Заголовок 4',
    h5ControlLabel: 'Заголовок 5',
    h6ControlLabel: 'Заголовок 6',
    blockquoteControlLabel: 'Цитата',
    alignLeftControlLabel: 'Влево',
    alignCenterControlLabel: 'По центру',
    alignRightControlLabel: 'Вправо',
    alignJustifyControlLabel: 'Разрядить',
    codeControlLabel: 'Код',
    codeBlockControlLabel: 'Блок кода',
    subscriptControlLabel: 'Подстрочный',
    superscriptControlLabel: 'Надстрочный',
    colorPickerControlLabel: 'Цвет',
    unsetColorControlLabel: 'Убрать цвет',
    highlightControlLabel: 'Выделить',
    undoControlLabel: 'Отменить',
    redoControlLabel: 'Повторить',
    colorControlLabel: color => `Цвет: ${color}`,
    linkEditorInputLabel: 'Ссылка',
    linkEditorInputPlaceholder: 'https://…',
    linkEditorExternalLink: 'Внешняя',
    linkEditorInternalLink: 'Обычная',
    linkEditorSave: 'Сохранить',
    colorPickerCancel: 'Отмена',
    colorPickerClear: 'Очистить',
    colorPickerColorPicker: 'Цвет',
    colorPickerPalette: 'Палитра',
    colorPickerSave: 'Сохранить',
    colorPickerColorLabel: color => `Цвет: ${color}`,
    tasksControlLabel: 'Задачи',
    tasksSinkLabel: 'Уровень +',
    tasksLiftLabel: 'Уровень -',
} as const satisfies RichTextEditorLabels;

export type TextEditorRef = {
    clearContent: () => void;
};

type TextEditorProps = {
    value: string;
    placeholder?: string;
    onBlur?: (value: string) => void;
    onFocus?: () => void;
    onChange?: (value: string, isEmpty: boolean) => void;
    onBeforeCreate?: () => void;
    handleKeyDown?: (event: KeyboardEvent<HTMLDivElement>) => void;
    autoFocus?: boolean;
    className?: string;
    textEditorRef?: RefObject<TextEditorRef>;
};

export const TextEditor = forwardRef<HTMLDivElement, TextEditorProps>(
    (
        {
            value,
            onChange,
            onBlur,
            onFocus,
            className,
            placeholder,
            onBeforeCreate,
            handleKeyDown = constVoid,
            textEditorRef,
            autoFocus = false,
        },
        ref,
    ) => {
        const editor = useEditor({
            extensions: [
                ...getDefaultExtensions(),
                TipTapPlaceholder.configure({ placeholder }),
                getTaskListExtension(TipTapTaskList),
                TipTapTaskItem.configure({
                    nested: true,
                }),
            ],
            content: value,
            onBeforeCreate,
            onUpdate: ({ editor: e }) => {
                onChange?.(e.getHTML(), e.state.doc.textContent.trim() === '');
            },
            onBlur: ({ editor: e }) => {
                onBlur?.(e.getHTML());
            },
            autofocus: autoFocus,
        });

        const onKeyDown = composeHotKeys(
            handleKeyDown,
            shiftEnter(() => editor?.commands.enter()),
        );

        useImperativeHandle(textEditorRef, () => ({
            clearContent: () => {
                editor?.commands.setContent('');
            },
        }));

        useEffect(() => {
            if (editor !== null && editor.getHTML() !== value) {
                editor.commands.setContent(value, false);
            }
        }, [editor, value]);

        return (
            <RichTextEditor
                editor={editor}
                onKeyDown={onKeyDown}
                onFocus={onFocus}
                ref={ref}
                classNames={{
                    root: clsx(styles.root, className),
                    typographyStylesProvider: styles.typographyStylesProvider,
                    content: styles.content,
                }}
                labels={labels}
            >
                {editor ? (
                    <ControlledBubbleMenu editor={editor}>
                        <RichTextEditor.ControlsGroup>
                            <Tooltip label={labels.boldControlLabel}>
                                <RichTextEditor.Bold />
                            </Tooltip>
                            <Tooltip label={labels.italicControlLabel}>
                                <RichTextEditor.Italic />
                            </Tooltip>
                            <Tooltip label={labels.underlineControlLabel}>
                                <RichTextEditor.Underline />
                            </Tooltip>
                            <Tooltip label={labels.strikeControlLabel}>
                                <RichTextEditor.Strikethrough />
                            </Tooltip>
                            {/*
                            <Tooltip label={labels.clearFormattingControlLabel}'>
                                <RichTextEditor.ClearFormatting />
                            </Tooltip>
                            */}
                            {/*
                            <Tooltip label={labels.h1ControlLabel}'>
                                <RichTextEditor.H1 />
                            </Tooltip>
                            */}
                            {/*
                            <Tooltip label={labels.h2ControlLabel}'>
                                <RichTextEditor.H2 />
                            </Tooltip>
                            */}
                            {/*
                            <Tooltip label={labels.h3ControlLabel}'>
                                <RichTextEditor.H3 />
                            </Tooltip>
                            */}
                            {/*
                            <Tooltip label={labels.h4ControlLabel}'>
                                <RichTextEditor.H4 />
                            </Tooltip>
                            */}
                            {/*
                            <Tooltip label={labels.h5ControlLabel}'>
                                <RichTextEditor.H5 />
                            </Tooltip>
                            */}
                            {/*
                            <Tooltip label={labels.h6ControlLabel}'>
                                <RichTextEditor.H6 />
                            </Tooltip>
                            */}
                            <Tooltip label={labels.bulletListControlLabel}>
                                <RichTextEditor.BulletList />
                            </Tooltip>
                            <Tooltip label={labels.orderedListControlLabel}>
                                <RichTextEditor.OrderedList />
                            </Tooltip>
                            <Tooltip label={labels.linkControlLabel}>
                                <RichTextEditor.Link />
                            </Tooltip>
                            <Tooltip label={labels.unlinkControlLabel}>
                                <RichTextEditor.Unlink />
                            </Tooltip>
                            <Tooltip label={labels.blockquoteControlLabel}>
                                <RichTextEditor.Blockquote />
                            </Tooltip>
                            {/*
                            <Tooltip label={labels.alignLeftControlLabel}'>
                                <RichTextEditor.AlignLeft />
                            </Tooltip>
                            */}
                            {/*
                            <Tooltip label={labels.alignRightControlLabel}'>
                                <RichTextEditor.AlignRight />
                            </Tooltip>
                            */}
                            {/*
                            <Tooltip label={labels.alignCenterControlLabel}'>
                                <RichTextEditor.AlignCenter />
                            </Tooltip>
                            */}
                            {/*
                            <Tooltip label={labels.alignJustifyControlLabel}'>
                                DON'T ENABLE THIS!!!
                                <RichTextEditor.AlignJustify />
                            </Tooltip>
                            */}
                            {/*
                            <Tooltip label={labels.superscriptControlLabel}'>
                                <RichTextEditor.Superscript />
                            </Tooltip>
                            */}
                            {/*
                            <Tooltip label={labels.subscriptControlLabel}'>
                                <RichTextEditor.Subscript />
                            </Tooltip>
                            */}
                            <Tooltip label={labels.codeControlLabel}>
                                <RichTextEditor.Code />
                            </Tooltip>
                            <Tooltip label={labels.codeBlockControlLabel}>
                                <RichTextEditor.CodeBlock
                                    icon={() => <IconSourceCode size={16} />}
                                />
                            </Tooltip>
                            {/*
                            <Tooltip label={labels.colorPickerControlLabel}>
                                <RichTextEditor.ColorPicker colors={['red', 'blue']} />
                            </Tooltip>
                            */}
                            {/*
                            <Tooltip label={labels.colorPickerControlLabel}>
                                <RichTextEditor.Color color="red" />
                            </Tooltip>
                            */}
                            {/*
                            <Tooltip label={labels.unsetColorControlLabel}>
                                <RichTextEditor.UnsetColor />
                            </Tooltip>
                            */}
                            <Tooltip label={labels.highlightControlLabel}>
                                <RichTextEditor.Highlight />
                            </Tooltip>
                            {/*
                            <Tooltip label={labels.hrControlLabel}>
                                <RichTextEditor.Hr />
                            </Tooltip>
                            */}
                            {/*
                            <Tooltip label={labels.undoControlLabel}>
                                <RichTextEditor.Undo />
                            </Tooltip>
                            */}
                            {/*
                            <Tooltip label={labels.redoControlLabel}>
                                <RichTextEditor.Redo />
                            </Tooltip>
                            */}
                            <Tooltip label={labels.tasksControlLabel}>
                                <RichTextEditor.TaskList />
                            </Tooltip>
                            <Tooltip label={labels.tasksSinkLabel}>
                                <RichTextEditor.TaskListSink />
                            </Tooltip>
                            <Tooltip label={labels.tasksLiftLabel}>
                                <RichTextEditor.TaskListLift />
                            </Tooltip>
                        </RichTextEditor.ControlsGroup>
                    </ControlledBubbleMenu>
                ) : null}
                <RichTextEditor.Content />
            </RichTextEditor>
        );
    },
);
