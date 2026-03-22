import Highlight from '@tiptap/extension-highlight';
import Link from '@tiptap/extension-link';
import SubScript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import type { UseEditorOptions } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';

type Extensions = Exclude<UseEditorOptions['extensions'], undefined>;

const handleLinkClick = (event: MouseEvent) => {
    try {
        const target = event.target as HTMLElement;
        if (target.nodeName !== 'A') return true;
        const isEditable = target.closest('.tiptap[contenteditable=true]');
        if (isEditable !== null) event.preventDefault();
        const link = target.closest('a');

        if (link?.href !== undefined) {
            event.stopPropagation();
            return true;
        }

        return false;
    } catch {
        return false;
    }
};

const CustomLink = Link.extend({
    inclusive: false,

    onCreate() {
        this.editor.view.dom.addEventListener('click', handleLinkClick);
    },

    onDestroy() {
        this.editor.view.dom.removeEventListener('click', () => handleLinkClick);
    },
});

export const getDefaultExtensions = (): Extensions => [
    StarterKit.configure({
        hardBreak: false,
    }),
    Underline,
    Superscript,
    SubScript,
    Highlight,
    TextAlign.configure({ types: ['heading', 'paragraph'] }),
    CustomLink.configure({
        autolink: true,
        HTMLAttributes: {
            style: 'cursor: pointer',
        },
    }),
];
