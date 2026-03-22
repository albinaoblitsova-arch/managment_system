import { camelCaseRule } from '@feip-internal/stylelint';

/** @type import('stylelint').Config */
const config = {
    extends: ['@feip-internal/stylelint'],
    rules: {
        'color-hex-length': 'long',
        'color-format/format': null,
        'selector-class-pattern': camelCaseRule(['mantine', 'ql', 'ProseMirror', 'fade']),
    },
    overrides: [
        {
            files: ['**/*.ts', '**/*.tsx'],
            customSyntax: 'postcss-styled-syntax',
        },
    ],
};

// ts-unused-exports:disable-next-line
export default config;
