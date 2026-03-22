import {
    Button,
    Combobox,
    createTheme,
    HoverCard,
    Menu,
    Modal,
    Popover,
    rem,
    TextInput,
    Tooltip,
    TypographyStylesProvider,
} from '@mantine/core';
import { DateInput } from '@mantine/dates';
import { RichTextEditor } from '@mantine/tiptap';

import styles from './mantine-theme.module.scss';

const noMount = {
    keepMounted: false,
};

export const mantineTheme = createTheme({
    components: {
        /* Layout */
        /* Inputs */
        TextInput: TextInput.extend({
            classNames: {
                root: styles.inputRoot,
            },
        }),
        /* Combobox */
        Combobox: Combobox.extend({
            defaultProps: noMount,
        }),
        /* Buttons */
        Button: Button.extend({
            classNames: {
                root: styles.buttonRoot,
            },
        }),
        /* Navigation */
        /* Feedback */
        /* Overlays */
        // Dialog
        // Drawer
        HoverCard: HoverCard.extend({
            defaultProps: noMount,
        }),
        Menu: Menu.extend({
            defaultProps: noMount,
        }),
        Modal: Modal.extend({
            defaultProps: noMount,
        }),
        Popover: Popover.extend({
            defaultProps: noMount,
        }),
        Tooltip: Tooltip.extend({
            defaultProps: noMount,
        }),
        /* Data display */
        /* Typography */
        TypographyStylesProvider: TypographyStylesProvider.extend({
            defaultProps: {
                classNames: {
                    root: styles.typographyStylesProviderRoot,
                },
            },
        }),
        /* Misc */
        /* Dates */
        DateInput: DateInput.extend({
            defaultProps: {
                valueFormat: 'D MMM YYYY',
            },
        }),
        /* Rich Text Editor */
        RichTextEditorControlsGroup: RichTextEditor.ControlsGroup.extend({
            defaultProps: {
                styles: {
                    controlsGroup: {
                        borderRadius: 'var(--mantine-radius-default)',
                    },
                },
            },
        }),
    },
    primaryColor: 'indigo',
    headings: {
        fontWeight: '600',
        sizes: {
            h3: {
                fontSize: rem(24),
            },
        },
    },
});
