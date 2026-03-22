import stylelintPrettierConfig from '@feip-internal/stylelint/.prettierrc.js';

export default {
    ...stylelintPrettierConfig,
    arrowParens: 'avoid',
    semi: true,
};
