import type { ComboboxFactory, FactoryPayload, ModalProps, Styles } from '@mantine/core';

// eslint-disable-next-line @typescript-eslint/no-unsafe-function-type
type Callable = Function;

type StylesCallable<P extends FactoryPayload> = Extract<Styles<P>, Callable>;

export const taskModalStyles: ModalProps['styles'] = {
    body: {
        minHeight: '200px',
        paddingTop: '0px',
        marginTop: '0px',
    },
    header: {
        marginBottom: '0px',
        paddingBottom: '0px',
    },
    title: {
        fontWeight: 600,
        fontSize: '20px',
        lineHeight: '24px',
        marginTop: '32px',
        marginLeft: '16px',
    },
};

export const comboboxStyles: StylesCallable<ComboboxFactory> = theme => ({
    dropdown: {
        width: 'max-content',
        boxShadow: theme.shadows.sm,
    },
    option: {
        'padding': '4px 12px',
        'color': theme.colors.gray[9],
        '&[dataSelected]': {
            backgroundColor: theme.colors.gray[0],
        },
    },
});
