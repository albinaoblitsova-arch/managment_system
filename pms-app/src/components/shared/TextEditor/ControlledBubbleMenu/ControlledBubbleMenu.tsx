import type { FC, PropsWithChildren } from 'react';
import { useLayoutEffect } from 'react';

import { Portal } from '@mantine/core';

import { autoUpdate, offset, size, useFloating } from '@floating-ui/react-dom';
import type { Editor } from '@tiptap/core';
import { getMarkRange, isNodeSelection, posToDOMRect } from '@tiptap/core';

import styles from './ControlledBubbleMenu.module.scss';

export const ControlledBubbleMenu: FC<
    PropsWithChildren<{
        editor: Editor;
    }>
> = ({ editor, editor: { view }, children }) => {
    // TODO update on editor view scroll and viewport scroll
    const { floatingStyles, refs } = useFloating({
        strategy: 'fixed',
        whileElementsMounted: autoUpdate,
        placement: 'top',
        middleware: [
            size({
                apply({ availableWidth, availableHeight, elements: { floating } }) {
                    floating.style.setProperty('--available-width', availableWidth.toFixed(0));
                    floating.style.setProperty('--available-height', availableHeight.toFixed(0));
                },
            }),
            offset({ mainAxis: 8 }),
        ],
    });

    useLayoutEffect(() => {
        refs.setReference({
            getBoundingClientRect() {
                const { ranges } = editor.state.selection;
                const from = Math.min(...ranges.map(range => range.$from.pos));
                const to = Math.max(...ranges.map(range => range.$to.pos));
                // If the selection is a node selection, return the node's bounding rect
                if (isNodeSelection(editor.state.selection)) {
                    const node = view.nodeDOM(from) as HTMLElement | null;
                    if (node !== null) return node.getBoundingClientRect();
                }
                // If the clicked position a mark, create a selection from the mark range
                // When the selection is not empty, the bubble menu will be shown
                const { link } = view.state.schema.marks;
                if (link !== undefined) {
                    const markRange = getMarkRange(view.state.doc.resolve(from), link);
                    if (markRange) return posToDOMRect(view, markRange.from, markRange.to);
                }
                // Otherwise,
                return posToDOMRect(view, from, to);
            },
        });
    }, [editor.state.selection, view, refs]);

    if (view.state.selection.empty) return null;

    return (
        <Portal>
            <div ref={refs.setFloating} style={floatingStyles} className={styles.root}>
                <div className={styles.inner}>{children}</div>
            </div>
        </Portal>
    );
};
