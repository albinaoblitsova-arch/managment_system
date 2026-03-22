import { forwardRef } from 'react';

import type { TextInputProps } from '@mantine/core';
import { TextInput } from '@mantine/core';
import { mergeRefs } from '@mantine/hooks';

import type { MaskitoOptions } from '@maskito/core';
import { maskitoDateOptionsGenerator, maskitoWithPlaceholder } from '@maskito/kit';
import { useMaskito } from '@maskito/react';

const dateOptions = maskitoDateOptionsGenerator({ mode: 'dd/mm/yyyy', separator: '.' });
const { plugins, ...placeholderOptions } = maskitoWithPlaceholder('дд.мм.гггг', true);

const options = {
    ...dateOptions,
    plugins: plugins.concat(dateOptions.plugins),
    preprocessors: [...placeholderOptions.preprocessors, ...dateOptions.preprocessors],
    postprocessors: [...dateOptions.postprocessors, ...placeholderOptions.postprocessors],
} satisfies Required<MaskitoOptions>;

export const DateInput = forwardRef<HTMLInputElement, TextInputProps>((props, ref) => {
    const inputRef = useMaskito({ options });

    return (
        <TextInput
            ref={mergeRefs(ref, inputRef)}
            {...props}
            spellCheck={false}
            rightSectionPointerEvents="auto"
        />
    );
});
