import { Combobox } from '@mantine/core';

import { styled } from 'styled-components';

import { media } from '~/styles/media';

export const StyledComboboxSearch = styled(Combobox.Search)`
    ${media.touch('--input-fz: 1rem')}
`;
