import type { FC } from 'react';

import { styled } from 'styled-components';

export const Loader: FC = () => <LoaderWrapper />;

const LoaderWrapper = styled.div`
    width: 40px;
    height: 40px;
    border: 3px solid #f3f3f3;
    border-top: 3px solid #3498db;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin: 20px 0;

    @keyframes spin {
        from {
            transform: rotate(0deg);
        }

        to {
            transform: rotate(360deg);
        }
    }
`;
