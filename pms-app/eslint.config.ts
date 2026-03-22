import { defineConfig, reactPackViteCompiler } from '@feip-internal/eslint';

export default defineConfig(reactPackViteCompiler, [
    {
        files: ['**/*.ts', '**/*.tsx'],
        rules: {
            '@typescript-eslint/consistent-type-imports': [
                'error',
                {
                    disallowTypeAnnotations: false,
                    fixStyle: 'separate-type-imports',
                    prefer: 'type-imports',
                },
            ],
            // intentionally turned off:
            'import-x/no-cycle': 'off', // too slow
            '@typescript-eslint/no-deprecated': 'off', // too slow
            'jsx-a11y/no-autofocus': 'off',
        },
    },
]);
