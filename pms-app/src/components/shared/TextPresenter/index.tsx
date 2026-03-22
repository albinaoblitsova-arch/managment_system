import { forwardRef, useEffect } from 'react';

import { RichTextEditor } from '@mantine/tiptap';

import { useEditor } from '@tiptap/react';
import { clsx } from 'clsx';

import { getDefaultExtensions } from '~/utils/@tiptap';

import styles from './text-presenter.module.scss';

type TextPresenterProps = {
    value: string;
    className?: string;
};

export const TextPresenter = forwardRef<HTMLDivElement, TextPresenterProps>(
    ({ value, className }, ref) => {
        const editor = useEditor(
            {
                extensions: getDefaultExtensions(),
                content: value,
                editable: false,
            },
            [value],
        );

        useEffect(() => {
            if (editor !== null && value !== editor.getHTML()) {
                editor.commands.setContent(value);
            }
        }, [value, editor]);

        return (
            <RichTextEditor
                editor={editor}
                ref={ref}
                classNames={{ root: clsx(styles.root, className), content: styles.content }}
            >
                <RichTextEditor.Content />
            </RichTextEditor>
        );
    },
);
