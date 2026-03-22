import type { RawConfiguration } from 'knip/dist/types/config';

export default {
    ignoreDependencies: [
        'eslint-import-resolver-typescript',
        '@feip-internal/eslint',
        '@feip-internal/stylelint',
        'jiti',
        'postcss-styled-syntax',
    ],
    ignoreBinaries: ['eslint', 'stylelint'],
    ignore: ['.prettierrc.js', 'eslint.config.ts', 'stylelint.config.js'],
    rules: {
        files: 'warn',
    },
} satisfies RawConfiguration;
